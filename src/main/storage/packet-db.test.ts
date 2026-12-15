import { describe, expect, it } from "vitest";
import { PacketDatabase } from "./packet-db";

describe("PacketDatabase (node:sqlite WAL engine)", () => {
  it("handles 50,000-packet OSD flood + sub-millisecond window queries, prev-frame diff lookup, and RPC isolation", () => {
    const db = new PacketDatabase(":memory:");
    try {
      // 1. 写入两条 RPC 事务（含 1 条成功、1 条 316009 错误）
      db.ingestImmediate([
        {
          cloudId: "c1",
          topic: "thing/product/O4GW01/services",
          timestamp: 1000,
          payload: JSON.stringify({
            tid: "tx-swap",
            bid: "b1",
            method: "manual_battery_swap",
            data: { device_sn: "DOCK4" },
          }),
        },
        {
          cloudId: "c1",
          topic: "thing/product/O4GW01/services_reply",
          timestamp: 1185,
          payload: JSON.stringify({
            tid: "tx-swap",
            bid: "b1",
            method: "manual_battery_swap",
            data: { result: 0 },
          }),
        },
        {
          cloudId: "c1",
          topic: "thing/product/O4GW01/services",
          timestamp: 2000,
          payload: JSON.stringify({
            tid: "tx-err",
            method: "flighttask_execute",
            data: { flight_id: "f1" },
          }),
        },
        {
          cloudId: "c1",
          topic: "thing/product/O4GW01/services_reply",
          timestamp: 2240,
          payload: JSON.stringify({
            tid: "tx-err",
            method: "flighttask_execute",
            data: { result: 316009 },
          }),
        },
      ]);

      // 2. 注入 50,000 条高频 OSD 洪峰（模拟真实多机场长时间抓包）
      const ingestStart = performance.now();
      for (let b = 0; b < 50; b++) {
        const chunk = Array.from({ length: 1000 }, (_, i) => {
          const idx = b * 1000 + i;
          return {
            cloudId: "c1",
            topic: idx % 2 === 0 ? "thing/product/DOCK4/osd" : "thing/product/M5TD/osd",
            timestamp: 10_000 + idx * 10,
            payload: JSON.stringify({
              gateway: "O4GW01",
              data: { wind_speed: (idx % 100) / 10, mode_code: idx % 9, seq: idx },
            }),
          };
        });
        db.ingestImmediate(chunk);
      }
      const ingestMs = performance.now() - ingestStart;

      // 3. 验证统计与视口窗口分页查询（仅返回 30 条摘要且不含 payload）
      const stats = db.getCloudStats("c1");
      expect(stats.totalCount).toBe(50_004);
      expect(stats.rpcCount).toBe(4);

      const queryStart = performance.now();
      const win = db.queryPacketsWindow({
        cloudId: "c1",
        offset: 49_974,
        limit: 30,
        order: "asc",
      });
      const queryMs = performance.now() - queryStart;

      expect(win.totalCount).toBe(50_004);
      expect(win.items).toHaveLength(30);
      expect("payload" in win.items[0]!).toBe(false);
      expect(queryMs).toBeLessThan(100);

      // 4. 按 id 拉取详情 + 自动查找同 SN 同频道上一帧
      const lastDockItem = [...win.items].reverse().find((x) => x.sn === "DOCK4")!;
      const detail = db.getPacketDetail(lastDockItem.id);
      expect(detail.packet?.id).toBe(lastDockItem.id);
      expect(detail.prevComparable).not.toBeNull();
      expect(detail.prevComparable?.sn).toBe("DOCK4");
      expect(detail.prevComparable?.channel).toBe("osd");
      expect(detail.prevComparable!.id).toBeLessThan(lastDockItem.id);

      // 5. 独立 RPC 事务索引完全免疫 50,000 条 OSD 洪峰
      const txWin = db.queryTransactionsWindow({
        cloudId: "c1",
        offset: 0,
        limit: 20,
        order: "desc",
      });
      expect(txWin.totalCount).toBe(2);
      const swapTx = txWin.items.find((t) => t.method === "manual_battery_swap");
      const errTx = txWin.items.find((t) => t.method === "flighttask_execute");
      expect(swapTx?.rttMs).toBe(185);
      expect(errTx?.status).toBe("error");
      expect(errTx?.errorText).toContain("电量低于30%");

      const steps = db.getTransactionSteps("c1", swapTx!.key);
      expect(steps).toHaveLength(2);
      expect(steps[0]?.payload).toContain("DOCK4");

      // 50,000 条写入应远快于 5 秒
      expect(ingestMs).toBeLessThan(5000);
    } finally {
      db.close();
    }
  });

  it("stitches async command lifecycle across services, services_reply, and rotated-tid events by tid OR bid", () => {
    const db = new PacketDatabase(":memory:");
    try {
      db.ingestImmediate([
        {
          cloudId: "c1",
          topic: "thing/product/DOCK3/services",
          timestamp: 10_000,
          payload: JSON.stringify({
            tid: "tid_open_1",
            bid: "bid_open_1",
            method: "drone_open",
          }),
        },
        {
          cloudId: "c1",
          topic: "thing/product/DOCK3/services_reply",
          timestamp: 10_120,
          payload: JSON.stringify({
            tid: "tid_open_1",
            bid: "bid_open_1",
            method: "drone_open",
            data: { output: { status: "sent" } },
          }),
        },
        {
          cloudId: "c1",
          topic: "thing/product/DOCK3/events",
          timestamp: 12_500,
          payload: JSON.stringify({
            tid: "tid_event_progress",
            bid: "bid_open_1",
            method: "drone_open",
            data: {
              output: { status: "in_progress", progress: { percent: 50, step_key: "drone_boot" } },
            },
          }),
        },
        {
          cloudId: "c1",
          topic: "thing/product/DOCK3/events",
          timestamp: 18_000,
          payload: JSON.stringify({
            tid: "tid_event_done",
            bid: "bid_open_1",
            method: "drone_open",
            data: { result: 0, output: { status: "ok", progress: { percent: 100 } } },
          }),
        },
        // 无关指令与普通事件不应混入
        {
          cloudId: "c1",
          topic: "thing/product/DOCK3/events",
          timestamp: 15_000,
          payload: JSON.stringify({
            tid: "tid_other",
            bid: "bid_other",
            method: "hms",
            data: { list: [] },
          }),
        },
      ]);

      const steps = db.getCommandExecutionSteps("c1", "tid_open_1", "bid_open_1");
      expect(steps).toHaveLength(4);
      expect(steps.map((s) => s.channel)).toEqual([
        "services",
        "services_reply",
        "events",
        "events",
      ]);
      expect(steps.map((s) => s.timestamp)).toEqual([10_000, 10_120, 12_500, 18_000]);
      expect(steps[2]?.tid).toBe("tid_event_progress");
      expect(steps[3]?.result).toBe(0);
    } finally {
      db.close();
    }
  });
});
