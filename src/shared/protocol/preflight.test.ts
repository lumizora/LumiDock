import { describe, expect, it } from "vitest";
import type { HmsAlarmRecord } from "./hms";
import { evaluatePreFlightCheck } from "./preflight";
import { createDefaultMonitoredAircraft, createDefaultMonitoredDock } from "./types";

function makeHealthyDock3() {
  const dock = createDefaultMonitoredDock("8UUXNBS00A0UA0");
  dock.generation = "dock3";
  dock.mode_code = 0;
  dock.emergency_stop_state = 0;
  dock.cover_state = 0;
  dock.putter_state = 0;
  dock.wind_speed = 2.4;
  dock.rainfall = 0;
  dock.environment_temperature = 18.5;
  dock.drone_in_dock = 1;
  dock.storage = { total: 100_000, used: 20_000 };
  dock.sub_device = {
    device_sn: "1581F8HGX264600A1JN9",
    device_model_key: "0-100-1",
    device_online_status: 1,
    device_paired: 1,
  };
  const ac = createDefaultMonitoredAircraft("1581F8HGX264600A1JN9");
  ac.battery.capacity_percent = 92;
  dock.aircraft = ac;
  return dock;
}

describe("evaluatePreFlightCheck", () => {
  it("returns go verdict for a healthy Dock 3 with no HMS alarms", () => {
    const report = evaluatePreFlightCheck(makeHealthyDock3(), []);
    expect(report.verdict).toBe("go");
    expect(report.failCount).toBe(0);
    expect(report.warnCount).toBe(0);
  });

  it("blocks takeoff (no-go) when emergency stop is pressed, wind >= 12 m/s, battery < 30%, or critical HMS exists", () => {
    const dock = makeHealthyDock3();
    dock.emergency_stop_state = 1;
    dock.wind_speed = 14.2;
    dock.aircraft!.battery.capacity_percent = 22;

    const criticalAlarm: HmsAlarmRecord = {
      id: "8UUXNBS00A0UA0:0x19110000:0:0",
      deviceSn: "8UUXNBS00A0UA0",
      gatewaySn: "8UUXNBS00A0UA0",
      deviceType: "3-3-0",
      deviceDomainLabel: "机场 (3-3-0)",
      code: "0x19110000",
      level: 2,
      levelLabel: "警告",
      module: 3,
      moduleLabel: "HMS 健康",
      inTheSky: false,
      imminent: true,
      componentIndex: 0,
      sensorIndex: 0,
      message: "左舱盖电机堵转",
      firstSeen: 1000,
      lastSeen: 1000,
      active: true,
    };

    const report = evaluatePreFlightCheck(dock, [criticalAlarm]);
    expect(report.verdict).toBe("no-go");
    expect(report.failCount).toBe(4);
  });

  it("evaluates Dock 4 exclusive battery_system and O4 gateway checks", () => {
    const dock4 = createDefaultMonitoredDock("CHPDNC10010117");
    dock4.generation = "dock4";
    dock4.gatewaySn = "O4GW001";
    dock4.mode_code = 0;
    dock4.emergency_stop_state = 0;
    dock4.cover_state = 0;
    dock4.wind_speed = 3.0;
    dock4.rainfall = 0;
    dock4.environment_temperature = 20;
    dock4.drone_in_dock = 1;
    dock4.battery_system = { total_slots: 4, present_count: 0 };
    const ac = createDefaultMonitoredAircraft("M5TD001");
    ac.battery.capacity_percent = 85;
    dock4.aircraft = ac;

    const report = evaluatePreFlightCheck(dock4, []);
    expect(report.verdict).toBe("no-go");
    expect(report.items.find((i) => i.id === "dock4_battery_system")?.status).toBe("fail");
    expect(report.items.find((i) => i.id === "dock4_o4_gateway")?.status).toBe("pass");
  });
});
