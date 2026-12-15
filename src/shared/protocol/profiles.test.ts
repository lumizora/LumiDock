import { describe, expect, it } from "vitest";
import { PROTOCOL_CATALOG } from "./generated-catalog";
import {
  buildCommandPayload,
  DOCK_PROFILES,
  detectDockGeneration,
  getCommandDangerLevel,
  getModuleCommandsForGeneration,
  isAsyncCommand,
  parsePayloadForProfile,
} from "./profiles";

describe("detectDockGeneration", () => {
  it("identifies Dock 2, Dock 3, and Dock 4 strictly by official modelKey", () => {
    expect(detectDockGeneration({ sn: "ANY", modelKey: "3-2-0" })).toBe("dock2");
    expect(detectDockGeneration({ sn: "ANY", modelKey: "3-3-0" })).toBe("dock3");
    expect(detectDockGeneration({ sn: "ANY", modelKey: "9-131-0" })).toBe("dock4");
  });

  it("identifies Dock generation by paired aircraft subDeviceModelKey", () => {
    expect(detectDockGeneration({ sn: "UNKNOWN", subDeviceModelKey: "0-91-0" })).toBe("dock2");
    expect(detectDockGeneration({ sn: "UNKNOWN", subDeviceModelKey: "0-100-1" })).toBe("dock3");
    expect(detectDockGeneration({ sn: "UNKNOWN", subDeviceModelKey: "0-130-0" })).toBe("dock4");
  });

  it("identifies Dock 4 by O4 gateway proxy or exclusive swap fields without oscillating on Dock 3 state packets", () => {
    expect(detectDockGeneration({ sn: "CHPDNC10010117", gateway: "O4GW001", data: {} })).toBe(
      "dock4",
    );
    expect(detectDockGeneration({ sn: "CHPDNC10010117", data: { battery_swap_times: 12 } })).toBe(
      "dock4",
    );
    expect(
      detectDockGeneration({
        sn: "CHPDNC10010117",
        data: { battery_system: { total_slots: 4, present_count: 3 } },
      }),
    ).toBe("dock4");
    // 回归校验：Dock 3 新固件在 state/osd 中上报的通用字段绝不可导致机型在 Dock 3 / Dock 4 间抖动
    expect(
      detectDockGeneration({
        sn: "8UUXP4N00A173F",
        gateway: "8UUXP4N00A173F",
        subDeviceModelKey: "0-100-1",
        data: {
          putter_state: 0,
          electric_supply_voltage: 231,
          acdc_power_input: 28,
          temp_mode_state: false,
          basestation_work_mode: 1,
        },
      }),
    ).toBe("dock3");
    expect(
      detectDockGeneration({
        sn: "8UUXP4N00A1736",
        gateway: "8UUXP4N00A1736",
        data: { putter_state: 0, temp_mode_state: false, gimbal_holder_state: 0 },
      }),
    ).toBe("dock3");
  });

  it("returns null instead of falling back when unknown", () => {
    expect(detectDockGeneration({ sn: "UNKNOWN_DEVICE", modelKey: "3-1-0" })).toBeNull();
  });
});

describe("DOCK_PROFILES & danger classification", () => {
  it("distinguishes Dock 2 / Dock 3 / Dock 4 command sets accurately", () => {
    const dock2Methods = new Set(DOCK_PROFILES.dock2.commands.map((c) => c.method));
    const dock3Methods = new Set(DOCK_PROFILES.dock3.commands.map((c) => c.method));
    const dock4Methods = new Set(DOCK_PROFILES.dock4.commands.map((c) => c.method));

    expect(dock2Methods.has("rtk_calibration")).toBe(false);
    expect(dock3Methods.has("rtk_calibration")).toBe(true);

    expect(dock2Methods.has("battery_store_mode_switch")).toBe(true);
    expect(dock4Methods.has("battery_store_mode_switch")).toBe(false);
    expect(dock4Methods.has("manual_battery_swap")).toBe(true);
    expect(dock4Methods.has("low_power_switch")).toBe(true);
    expect(dock4Methods.has("relay_reboot")).toBe(true);
  });

  it("classifies high-risk commands for safety guardrails", () => {
    expect(getCommandDangerLevel("cover_force_close")).toBe("danger");
    expect(getCommandDangerLevel("device_reboot")).toBe("danger");
    expect(getCommandDangerLevel("fts_trigger")).toBe("danger");
    expect(getCommandDangerLevel("cover_open")).toBe("caution");
    expect(getCommandDangerLevel("supplement_light_open")).toBe("safe");
  });

  it("builds Dock 4 cover_open payload with device_sn for O4 gateway routing", () => {
    const cmd = DOCK_PROFILES.dock4.commands.find((c) => c.method === "cover_open");
    expect(cmd).toBeDefined();

    const raw = buildCommandPayload(
      cmd!,
      { device_sn: "CHPDNC10010117" },
      { dockSn: "CHPDNC10010117", gatewaySn: "O4GW001", relaySn: null },
      "req_test01",
    );
    const parsed = JSON.parse(raw) as {
      tid: string;
      method: string;
      data?: Record<string, unknown>;
    };

    expect(parsed.tid).toBe("req_test01");
    expect(parsed.method).toBe("cover_open");
    expect(parsed.data).toEqual({ device_sn: "CHPDNC10010117" });
  });

  it("parses Dock 4 exclusive mode_code, battery_system, and invalid sentinel 32767", () => {
    const rows = parsePayloadForProfile(DOCK_PROFILES.dock4, {
      gateway: "O4GW001",
      data: {
        mode_code: 8,
        putter_state: 0,
        battery_system: { total_slots: 4, present_count: 3 },
        environment_temperature: 32767,
      },
    });

    const byKey = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    expect(byKey.gateway).toBe("O4GW001");
    expect(byKey.mode_code).toBe("8 (换电中)");
    expect(byKey.battery_system).toBe("在位 3 / 总仓位 4");
    expect(byKey.environment_temperature).toBe("-- (无效值 32767)");
  });

  it("includes generated docs catalog for dock2, dock3, dock4, and o4", () => {
    expect(PROTOCOL_CATALOG.dock2.length).toBeGreaterThan(100);
    expect(PROTOCOL_CATALOG.dock3.length).toBeGreaterThan(100);
    expect(PROTOCOL_CATALOG.dock4.length).toBeGreaterThan(100);
    expect(PROTOCOL_CATALOG.o4.length).toBeGreaterThan(100);
  });

  it("distinguishes procedural async commands and generates unique bid per invocation", () => {
    expect(isAsyncCommand("drone_open")).toBe(true);
    expect(isAsyncCommand("cover_open")).toBe(true);
    expect(isAsyncCommand("manual_battery_swap")).toBe(true);
    expect(isAsyncCommand("debug_mode_open")).toBe(false);
    expect(isAsyncCommand("supplement_light_open")).toBe(false);

    const cmd = DOCK_PROFILES.dock3.commands.find((c) => c.method === "drone_open")!;
    const p1 = JSON.parse(
      buildCommandPayload(cmd, {}, { dockSn: "DOCK3", gatewaySn: "DOCK3", relaySn: null }),
    ) as { tid: string; bid: string; data?: Record<string, unknown> };
    const p2 = JSON.parse(
      buildCommandPayload(cmd, {}, { dockSn: "DOCK3", gatewaySn: "DOCK3", relaySn: null }),
    ) as { tid: string; bid: string; data?: Record<string, unknown> };

    expect(p1.tid).toMatch(/^tid_/);
    expect(p1.bid).toMatch(/^bid_/);
    expect(p1.tid).not.toBe(p2.tid);
    expect(p1.bid).not.toBe(p2.bid);
    expect(p1.data).toEqual({});
    expect(p2.data).toEqual({});
  });

  it("merges handcrafted remote-debug commands with generated all-module downlink services", () => {
    const dock3Modules = getModuleCommandsForGeneration("dock3");
    const dock4Modules = getModuleCommandsForGeneration("dock4");

    expect(dock3Modules[0]?.id).toBe("cmd");
    expect(dock3Modules.some((m) => m.id === "wayline")).toBe(true);
    expect(dock3Modules.some((m) => m.id === "live")).toBe(true);
    expect(dock4Modules.some((m) => m.id === "fts")).toBe(true);
    expect(getCommandDangerLevel("flighttask_execute")).toBe("danger");
    expect(getCommandDangerLevel("fts_trigger")).toBe("danger");

    // 校验自动抽取的 enum_int / enum_string / bool 参数均渲染为 select 下拉项并按真实类型序列化
    const drcGroup = dock3Modules.find((m) => m.id === "drc");
    const takeoff = drcGroup?.commands.find((c) => c.method === "takeoff_to_point");
    const rthModeField = takeoff?.fields.find((f) => f.key === "rth_mode");
    expect(rthModeField?.type).toBe("select");
    expect(rthModeField?.options?.length).toBeGreaterThanOrEqual(2);

    const cameraAim = drcGroup?.commands.find((c) => c.method === "camera_aim");
    const camTypeField = cameraAim?.fields.find((f) => f.key === "camera_type");
    const lockedField = cameraAim?.fields.find((f) => f.key === "locked");
    expect(camTypeField?.type).toBe("select");
    expect(camTypeField?.options?.some((o) => o.value === "wide")).toBe(true);
    expect(lockedField?.type).toBe("select");

    const rawAim = buildCommandPayload(
      cameraAim!,
      { camera_type: "zoom", locked: true },
      { dockSn: "DOCK3", gatewaySn: "DOCK3", relaySn: null },
    );
    const parsedAim = JSON.parse(rawAim) as { data: Record<string, unknown> };
    expect(parsedAim.data.camera_type).toBe("zoom");
    expect(
      typeof parsedAim.data.locked === "boolean" || typeof parsedAim.data.locked === "number",
    ).toBe(true);
  });
});
