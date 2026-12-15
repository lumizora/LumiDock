import { describe, expect, it } from "vitest";
import { buildHmsTroubleshootingReport, parseHmsEventMessage, translateHmsAlarm } from "./hms";

describe("HMS dictionary & template interpolation", () => {
  it("translates dock_tip and fpv_tip codes with placeholder interpolation", () => {
    const coverMsg = translateHmsAlarm({
      code: "0x19110000",
      deviceType: "3-3-0",
      sensorIndex: 0,
    });
    expect(coverMsg).toContain("左");
    expect(coverMsg).toContain("舱盖电机堵转");

    const windMsg = translateHmsAlarm({
      code: "0x160900bf",
      deviceType: "3-3-0",
    });
    expect(windMsg).toContain("风速过大");

    const aircraftMsg = translateHmsAlarm({
      code: "0x16100083",
      deviceType: "0-100-1",
      inTheSky: false,
    });
    expect(aircraftMsg).not.toContain("未知 HMS");
  });

  it("parses hms events for Dock 3/4 and builds Markdown report", () => {
    const parsed = parseHmsEventMessage(
      "8UUXNBS00A0UA0",
      {
        method: "hms",
        gateway: "8UUXNBS00A0UA0",
        data: {
          list: [
            {
              code: "0x19110000",
              level: 2,
              module: 3,
              in_the_sky: 0,
              imminent: 1,
              device_type: "3-3-0",
              args: { component_index: 0, sensor_index: 1 },
            },
          ],
        },
      },
      1_797_000_000_000,
    );

    expect(parsed).not.toBeNull();
    expect(parsed?.items).toHaveLength(1);
    expect(parsed?.items[0]?.level).toBe(2);
    expect(parsed?.items[0]?.message).toContain("右");
    expect(parsed?.items[0]?.message).toContain("舱盖电机堵转");

    const report = buildHmsTroubleshootingReport(parsed!.items, "Company");
    expect(report).toContain("# LumiDock HMS 健康告警排障报告");
    expect(report).toContain("8UUXNBS00A0UA0");
    expect(report).toContain("0x19110000");
  });

  it("parses empty list as all-clear signal", () => {
    const cleared = parseHmsEventMessage("8UUXNBS00A0UA0", {
      method: "hms",
      data: { list: [] },
    });
    expect(cleared).not.toBeNull();
    expect(cleared?.items).toHaveLength(0);
  });

  it("resolves _index_1 official HMS variants by sensorIndex and isolates %index from %component_index", () => {
    const sdMsg = translateHmsAlarm({
      code: "0x1C200405",
      deviceType: "0-100-1",
      sensorIndex: 0,
    });
    expect(sdMsg).toBe("请确认存储卡读写属性");

    const emmcMsg = translateHmsAlarm({
      code: "0x1C200405",
      deviceType: "0-100-1",
      sensorIndex: 1,
    });
    expect(emmcMsg).toBe("请确认EMMC读写属性");

    // 0x16080020 模板包含 %index，应严格使用 sensorIndex + 1，不受 componentIndex 污染
    const motorMsg = translateHmsAlarm({
      code: "0x16080020",
      deviceType: "0-100-1",
      sensorIndex: 0,
      componentIndex: 2,
    });
    expect(motorMsg).toBe("1号电机堵转，请停止飞行。");
  });

  it("infers hardware subsystem for uncatalogued Dock 3 firmware HMS codes like 0x19114818", () => {
    const msg = translateHmsAlarm({
      code: "0x19114818",
      deviceType: "3-3-0",
    });
    expect(msg).toContain("机场气象传感 / 舱盖除冰与外设供电模块");
    expect(msg).toContain("官方字典暂未收录");
    expect(msg).toContain("0x19114818");
  });
});
