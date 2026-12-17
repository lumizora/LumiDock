import { describe, expect, it } from "vitest";
import {
  bestLinkGatewayFromMessage,
  djiDeviceKindFromMessage,
  extractPacketMeta,
  isDrcOsdInfoPush,
  mergeAircraftDrcOsdFromMessage,
  mergeAircraftFromMessage,
  mergeDockFromMessage,
  parseTopic,
  parseTopoUpdate,
} from "./parser";
import { createDefaultMonitoredAircraft, createDefaultMonitoredDock } from "./types";

describe("parseTopic", () => {
  it("parses bidirectional thing and sys topics accurately", () => {
    expect(parseTopic("thing/product/7CT001/osd")).toEqual({
      raw: "thing/product/7CT001/osd",
      namespace: "thing",
      sn: "7CT001",
      channel: "osd",
      direction: "up",
    });

    expect(parseTopic("thing/product/O4GW01/services")).toMatchObject({
      sn: "O4GW01",
      channel: "services",
      direction: "down",
    });

    expect(parseTopic("thing/product/O4GW01/requests")).toMatchObject({
      sn: "O4GW01",
      channel: "requests",
      direction: "up",
    });

    expect(parseTopic("thing/product/O4GW01/drc/up")).toMatchObject({
      sn: "O4GW01",
      channel: "drc_up",
      direction: "up",
    });

    expect(parseTopic("sys/product/O4GW01/status_reply")).toMatchObject({
      namespace: "sys",
      sn: "O4GW01",
      channel: "status_reply",
      direction: "down",
    });
  });
});

describe("parseTopoUpdate", () => {
  it("parses Dock 4 + O4 Ground Station multi-subdevice topology (dock4, M5TD, relay, power)", () => {
    const gw = parseTopoUpdate(
      "O4GW001",
      {
        method: "update_topo",
        data: {
          domain: "8",
          type: 135,
          sub_type: 0,
          thing_version: "1.3.0",
          sub_devices: [
            { sn: "CHPDNC10010117", domain: "9", type: 131, sub_type: 0, thing_version: "1.3.0" },
            {
              sn: "1581FBHUX266200501NA",
              domain: "0",
              type: 130,
              sub_type: 0,
              index: "P2P",
              relation: 3,
            },
            { sn: "RELAY001", domain: "6", type: 1, sub_type: 0 },
            { sn: "POWER001", domain: "7", type: 262, sub_type: 1 },
          ],
        },
      },
      1700000000000,
    );

    expect(gw).not.toBeNull();
    expect(gw?.isExternalGroundStation).toBe(true);
    expect(gw?.generation).toBe("dock4");
    expect(gw?.modelKey).toBe("8-135-0");
    expect(Object.keys(gw?.subDevices ?? {})).toHaveLength(4);
    expect(gw?.subDevices.CHPDNC10010117?.modelKey).toBe("9-131-0");
    expect(gw?.subDevices["1581FBHUX266200501NA"]?.index).toBe("P2P");
    expect(gw?.subDevices.POWER001?.domain).toBe("7");
  });

  it("parses Dock 3 direct gateway topology", () => {
    const gw = parseTopoUpdate("8UUXNBS00A0UA0", {
      method: "update_topo",
      data: {
        domain: "3",
        type: 3,
        sub_type: 0,
        sub_devices: [{ sn: "1581F8HGX001", domain: "0", type: 100, sub_type: 1 }],
      },
    });

    expect(gw?.isExternalGroundStation).toBe(false);
    expect(gw?.generation).toBe("dock3");
    expect(gw?.subDevices["1581F8HGX001"]?.modelKey).toBe("0-100-1");
  });

  it("normalizes numeric domains without deriving model keys from malformed domains", () => {
    const gw = parseTopoUpdate("O4GW001", {
      method: "update_topo",
      data: {
        domain: 8,
        type: 135,
        sub_type: 0,
        sub_devices: [{ sn: "DOCK4SN", domain: {}, type: 131, sub_type: 0 }],
      },
    });

    expect(gw?.modelKey).toBe("8-135-0");
    expect(gw?.subDevices.DOCK4SN?.modelKey).toBeNull();
  });
});

describe("telemetry merging & packet meta", () => {
  it("merges Dock 4 telemetry and ignores 32767 invalid sentinel values", () => {
    const base = createDefaultMonitoredDock("CHPDNC10010117");
    const merged = mergeDockFromMessage(
      base,
      {
        gateway: "O4GW001",
        data: {
          mode_code: 8,
          cover_state: 1,
          environment_temperature: 32767,
          wind_speed: 3.4,
          putter_state: 0,
          battery_swap_times: 25,
          battery_system: { total_slots: 4, present_count: 3 },
          electric_supply_voltage: 221.5,
        },
      },
      123456,
    );

    expect(merged.gatewaySn).toBe("O4GW001");
    expect(merged.generation).toBe("dock4");
    expect(merged.mode_code).toBe(8);
    expect(merged.environment_temperature).toBe(0); // sentinel 32767 ignored
    expect(merged.wind_speed).toBe(3.4);
    expect(merged.battery_swap_times).toBe(25);
    expect(merged.battery_system).toEqual({ total_slots: 4, present_count: 3 });
  });

  it("detects device kind and merges aircraft OSD + DRC high-frequency OSD", () => {
    const osdMsg = {
      data: {
        mode_code: 5,
        battery: { capacity_percent: 87, remain_flight_time: 1200 },
        horizontal_speed: 6.2,
        best_link_gateway: "8UUX001",
      },
    };
    expect(djiDeviceKindFromMessage(osdMsg)).toBe("aircraft");
    expect(bestLinkGatewayFromMessage(osdMsg)).toBe("8UUX001");

    const ac = mergeAircraftFromMessage(createDefaultMonitoredAircraft("AC01"), osdMsg, 100);
    expect(ac.battery.capacity_percent).toBe(87);
    expect(ac.horizontal_speed).toBe(6.2);

    const drcMsg = {
      method: "osd_info_push",
      data: { attitude_head: 125.5, gimbal_pitch: -45, speed_x: 1.5, height: 120 },
    };
    expect(isDrcOsdInfoPush("thing/product/8UUX001/drc/up", drcMsg)).toBe(true);
    const acDrc = mergeAircraftDrcOsdFromMessage(ac, drcMsg, 200);
    expect(acDrc.attitude_head).toBe(125.5);
    expect(acDrc.gimbal_pitch).toBe(-45);
  });

  it("extracts packet metadata including tid, bid, result, need_reply", () => {
    const meta = extractPacketMeta({
      method: "file_upload_callback",
      tid: "tid-1",
      bid: "bid-1",
      gateway: "O4GW001",
      need_reply: 1,
      data: { result: 0 },
    });
    expect(meta).toEqual({
      method: "file_upload_callback",
      tid: "tid-1",
      bid: "bid-1",
      gateway: "O4GW001",
      result: 0,
      needReply: true,
      progressPercent: null,
    });
  });

  it("accepts valid NORMAL laser target and clears stale coordinates on error_state != 0", () => {
    const initial = createDefaultMonitoredAircraft("AC_M4TD");
    const validHit = mergeAircraftFromMessage(
      initial,
      {
        data: {
          "99-0-0": {
            measure_target_error_state: 0,
            measure_target_latitude: 35.123456,
            measure_target_longitude: 118.456789,
            measure_target_altitude: 42.5,
            measure_target_distance: 215.3,
          },
        },
      },
      1000,
    );
    expect(validHit.measure_target_error_state).toBe(0);
    expect(validHit.measure_target_latitude).toBeCloseTo(35.123456);
    expect(validHit.measure_target_distance).toBeCloseTo(215.3);

    // 激光指向天空或过近时，设备常回传 error_state=1/2/3 与 distance=0 但坐标回落为机身空中位置
    const failedHit = mergeAircraftFromMessage(
      validHit,
      {
        data: {
          "99-0-0": {
            measure_target_error_state: 2,
            measure_target_latitude: 35.1235,
            measure_target_longitude: 118.4568,
            measure_target_altitude: 168.0,
            measure_target_distance: 0,
          },
        },
      },
      2000,
    );
    expect(failedHit.measure_target_error_state).toBe(2);
    expect(failedHit.measure_target_latitude).toBeNull();
    expect(failedHit.measure_target_longitude).toBeNull();
    expect(failedHit.measure_target_altitude).toBeNull();
    expect(failedHit.measure_target_distance).toBeNull();
  });
});
