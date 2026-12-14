import { describe, expect, it } from "vitest";
import { PROTOCOL_CATALOG } from "./generated-catalog";
import {
  buildCommandPayload,
  DOCK_PROFILES,
  detectDockGeneration,
  getCommandDangerLevel,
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

  it("identifies Dock 4 by exclusive hardware telemetry fields", () => {
    expect(detectDockGeneration({ sn: "CHPDNC10010117", data: { putter_state: 0 } })).toBe("dock4");
    expect(detectDockGeneration({ sn: "CHPDNC10010117", data: { battery_swap_times: 12 } })).toBe(
      "dock4",
    );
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
});
