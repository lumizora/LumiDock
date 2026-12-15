import { describe, expect, it } from "vitest";
import {
  buildRpcTransactions,
  computeJsonDiff,
  findPreviousComparablePacket,
  lookupErrorCode,
  lookupErrorSolution,
  parseJsonlSession,
  serializeJsonlLine,
} from "./inspector";
import { extractPacketMeta, parseTopic } from "./parser";
import type { PacketEntry } from "./types";

function makePacket(
  id: number,
  topic: string,
  payloadObj: Record<string, unknown>,
  timestamp: number,
): PacketEntry {
  const payload = JSON.stringify(payloadObj);
  const meta = extractPacketMeta(payloadObj);
  return {
    id,
    cloudId: "c1",
    topic,
    parsedTopic: parseTopic(topic),
    payload,
    timestamp,
    searchMeta: `${topic} ${meta.method ?? ""} ${meta.tid ?? ""} ${meta.bid ?? ""}`.toLowerCase(),
    ...meta,
  };
}

describe("lookupErrorCode", () => {
  it("translates official and supplementary DJI Cloud API error codes & troubleshooting hints", () => {
    expect(lookupErrorCode(0)).toBe("成功");
    expect(lookupErrorCode(316009)).toContain("电量低于30%");
    // 补充错误码（单码 + 区间展开码 + 排查建议）
    expect(lookupErrorCode(314023)).toContain("gps");
    expect(lookupErrorCode(322538)).toContain("起桨");
    expect(lookupErrorCode(321532)).toContain("进离场航线");
    expect(lookupErrorCode(324043)).toContain("证书");
    expect(lookupErrorCode(316107)).toContain("4k");
    expect(lookupErrorSolution(0)).toBeNull();
    expect(lookupErrorSolution(312502)).toContain("防回滚");
    expect(lookupErrorSolution(514301)).toContain("心跳");
    expect(lookupErrorCode(399999)).toContain("设备端错误码");
    expect(lookupErrorCode(499999)).toContain("DJI Pilot 2");
  });
});

describe("buildRpcTransactions", () => {
  it("groups cloud-to-device services, services_reply, and async events with RTT and progress", () => {
    const packets: PacketEntry[] = [
      makePacket(
        3,
        "thing/product/O4GW01/events",
        {
          tid: "t1",
          bid: "b1",
          method: "manual_battery_swap_progress",
          data: { result: 0, output: { progress: { percent: 80 } } },
        },
        1500,
      ),
      makePacket(
        2,
        "thing/product/O4GW01/services_reply",
        { tid: "t1", bid: "b1", method: "manual_battery_swap", data: { result: 0 } },
        1185,
      ),
      makePacket(
        1,
        "thing/product/O4GW01/services",
        { tid: "t1", bid: "b1", method: "manual_battery_swap", data: { device_sn: "DOCK4" } },
        1000,
      ),
    ];

    const txs = buildRpcTransactions(packets);
    expect(txs).toHaveLength(1);
    const tx = txs[0]!;
    expect(tx.direction).toBe("cloud-to-device");
    expect(tx.status).toBe("ok");
    expect(tx.rttMs).toBe(185);
    expect(tx.progressPercent).toBe(80);
    expect(tx.packets.map((p) => p.id)).toEqual([1, 2, 3]);
  });

  it("groups device-to-cloud requests and translates non-zero error codes", () => {
    const packets: PacketEntry[] = [
      makePacket(
        2,
        "thing/product/O4GW01/requests_reply",
        { tid: "dev-1", method: "storage_config_get", data: { result: 316009 } },
        2120,
      ),
      makePacket(
        1,
        "thing/product/O4GW01/requests",
        { tid: "dev-1", method: "storage_config_get", data: { module: 0 } },
        2000,
      ),
    ];

    const txs = buildRpcTransactions(packets);
    expect(txs).toHaveLength(1);
    expect(txs[0]?.direction).toBe("device-to-cloud");
    expect(txs[0]?.status).toBe("error");
    expect(txs[0]?.rttMs).toBe(120);
    expect(txs[0]?.errorText).toContain("电量低于30%");
  });
});

describe("computeJsonDiff & findPreviousComparablePacket", () => {
  it("computes added, removed, and changed nested fields accurately", () => {
    const diff = computeJsonDiff(
      { mode_code: 0, battery_system: { present_count: 4 }, legacy: true },
      { mode_code: 8, battery_system: { present_count: 3 }, putter_state: 1 },
    );

    expect(diff).toEqual(
      expect.arrayContaining([
        { path: "mode_code", kind: "changed", before: "0", after: "8" },
        { path: "battery_system.present_count", kind: "changed", before: "4", after: "3" },
        { path: "legacy", kind: "removed", before: "true" },
        { path: "putter_state", kind: "added", after: "1" },
      ]),
    );
  });

  it("locates immediately preceding packet on same SN and channel", () => {
    const p3 = makePacket(3, "thing/product/DOCK4/osd", { data: { mode_code: 8 } }, 3000);
    const p2 = makePacket(2, "thing/product/OTHER/osd", { data: { mode_code: 0 } }, 2000);
    const p1 = makePacket(1, "thing/product/DOCK4/osd", { data: { mode_code: 0 } }, 1000);
    // newest-first order
    expect(findPreviousComparablePacket([p3, p2, p1], p3)?.id).toBe(1);
  });
});

describe("JSONL serialization & parsing", () => {
  it("round-trips JSONL sessions sorted by timestamp and counts malformed lines", () => {
    const raw = [
      serializeJsonlLine({ timestamp: 2000, topic: "thing/product/A/osd", payload: '{"b":2}' }),
      "not-json-line",
      serializeJsonlLine({ timestamp: 1000, topic: "thing/product/A/osd", payload: '{"a":1}' }),
    ].join("\n");

    const parsed = parseJsonlSession(raw);
    expect(parsed.records).toHaveLength(2);
    expect(parsed.skippedLines).toBe(1);
    expect(parsed.durationMs).toBe(1000);
    expect(parsed.records[0]?.timestamp).toBe(1000);
  });
});
