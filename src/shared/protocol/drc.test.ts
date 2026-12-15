import { describe, expect, it } from "vitest";
import {
  axesToStickState,
  buildCameraAimPayload,
  buildCameraScreenDragPayload,
  buildDrcHeartbeatPayload,
  buildDrcModeEnterPayload,
  buildDrcModeExitPayload,
  buildDrcSetFlyingMaxSpeedPayload,
  buildDroneEmergencyStopPayload,
  buildFlightAuthorityGrabPayload,
  buildLiveStartPushPayload,
  buildStickControlPayload,
  buildTakeoffToPointPayload,
  computeRelativeRadarPosition,
  createNeutralStick,
  DRC_STICK_CENTER,
  DRC_STICK_MAX,
  DRC_STICK_MIN,
  deriveDrcBrokerFromCloud,
  deriveFlightPhase,
  extractCandidatePayloads,
  isStickNeutral,
  mergeNormalizedAxes,
  normalizeAxisToStick,
  parseDrcDelayPush,
  parseDrcHsiPush,
  parseDrcOsdPush,
} from "./drc";
import { createDefaultMonitoredAircraft, createDefaultMonitoredDock } from "./types";

describe("DRC protocol engine & safety math", () => {
  it("clamps stick values to DJI [364, 1684] with deadzone and sensitivity scaling", () => {
    expect(normalizeAxisToStick(0, "sport")).toBe(DRC_STICK_CENTER);
    expect(normalizeAxisToStick(0.03, "sport")).toBe(DRC_STICK_CENTER); // inside deadzone
    expect(normalizeAxisToStick(1, "sport")).toBe(DRC_STICK_MAX);
    expect(normalizeAxisToStick(-1, "sport")).toBe(DRC_STICK_MIN);
    expect(normalizeAxisToStick(2.5, "sport")).toBe(DRC_STICK_MAX);

    const precision = normalizeAxisToStick(1, "precision");
    const standard = normalizeAxisToStick(1, "standard");
    expect(precision).toBeGreaterThan(DRC_STICK_CENTER);
    expect(precision).toBeLessThan(standard);
    expect(standard).toBeLessThan(DRC_STICK_MAX);

    expect(isStickNeutral(createNeutralStick())).toBe(true);
    const merged = mergeNormalizedAxes({ roll: 0.2 }, { roll: -0.8, pitch: 0.5 });
    expect(merged.roll).toBe(-0.8);
    expect(merged.pitch).toBe(0.5);

    const stick = axesToStickState(merged, "sport");
    expect(isStickNeutral(stick)).toBe(false);
  });

  it("derives drc_mode_enter broker host:port and TLS flag from active CloudConfig", () => {
    const plain = deriveDrcBrokerFromCloud(
      {
        id: "c1",
        name: "Company",
        brokerUrl: "mqtt://192.168.111.230:1883",
        username: "admin",
        password: "secret",
      },
      "8UUXNBS00A0UA0",
      1_700_000_000_000,
    );
    expect(plain.address).toBe("192.168.111.230:1883");
    expect(plain.enable_tls).toBe(false);
    expect(plain.client_id).toBe("drc-8UUXNBS00A0UA0");
    expect(plain.expire_time).toBe(1_700_003_600);

    const tls = deriveDrcBrokerFromCloud(
      {
        id: "c2",
        name: "Prod",
        brokerUrl: "mqtts://broker.example.com",
        username: "u",
        password: "p",
      },
      "8UUXNBS00A0UA0",
      1_700_000_000_000,
    );
    expect(tls.address).toBe("broker.example.com:8883");
    expect(tls.enable_tls).toBe(true);
  });

  it("emits compliant DJI Dock 3 wire payloads with unique tid/bid and non-empty data objects", () => {
    const grab1 = buildFlightAuthorityGrabPayload();
    const grab2 = buildFlightAuthorityGrabPayload();
    expect(grab1.method).toBe("flight_authority_grab");
    expect(grab1.data).toEqual({});
    expect(grab1.tid).not.toBe(grab2.tid);
    expect(grab1.bid).not.toBe(grab2.bid);

    const exit = buildDrcModeExitPayload();
    expect(exit.method).toBe("drc_mode_exit");
    expect(exit.data).toEqual({});

    const enter = buildDrcModeEnterPayload({
      mqtt_broker: {
        address: "192.168.111.230:1883",
        client_id: "drc-test",
        username: "admin",
        password: "pwd",
        expire_time: 1_700_003_600,
        enable_tls: false,
      },
      osd_frequency: 10,
      hsi_frequency: 2,
    });
    expect(enter.method).toBe("drc_mode_enter");
    expect((enter.data as Record<string, unknown>).osd_frequency).toBe(10);

    const stickPayload = buildStickControlPayload(7, {
      roll: 9999,
      pitch: 1024,
      throttle: 100,
      yaw: 1024,
      gimbal_pitch: 1200,
    });
    expect(stickPayload.seq).toBe(7);
    expect(stickPayload.method).toBe("stick_control");
    expect(stickPayload.data).toEqual({
      roll: DRC_STICK_MAX,
      pitch: 1024,
      throttle: DRC_STICK_MIN,
      yaw: 1024,
      gimbal_pitch: 1200,
    });

    const beat = buildDrcHeartbeatPayload(3, 123456);
    expect(beat).toEqual({ seq: 3, method: "heart_beat", data: { timestamp: 123456 } });

    const brake = buildDroneEmergencyStopPayload();
    expect(brake).toEqual({ method: "drone_emergency_stop", data: {} });

    const takeoff = buildTakeoffToPointPayload({
      target_latitude: 35.14,
      target_longitude: 118.25,
      target_height: 100,
      security_takeoff_height: 50,
      rth_mode: 1,
      rth_altitude: 80,
      rc_lost_action: 2,
      commander_mode_lost_action: 1,
      commander_flight_mode: 1,
      commander_flight_height: 60,
      max_speed: 10,
      flight_safety_advance_check: true,
    });
    expect(takeoff.method).toBe("takeoff_to_point");
    expect(typeof (takeoff.data as Record<string, unknown>).flight_id).toBe("string");

    const live = buildLiveStartPushPayload({
      urlType: 1,
      url: "rtmp://192.168.1.10/live/dock3",
      videoId: "SN/99-0-0/normal-0",
      videoQuality: 3,
    });
    expect(live.method).toBe("live_start_push");
    expect((live.data as Record<string, unknown>).url_type).toBe(1);

    const aim = buildCameraAimPayload({
      payloadIndex: "99-0-0",
      cameraType: "zoom",
      locked: false,
      x: 1.4,
      y: -0.2,
    });
    expect((aim.data as Record<string, unknown>).x).toBe(1);
    expect((aim.data as Record<string, unknown>).y).toBe(0);

    const dragFree = buildCameraScreenDragPayload({
      payloadIndex: "99-0-0",
      locked: false,
      pitchSpeed: 12.34,
      yawSpeed: -80,
    });
    expect(dragFree.method).toBe("camera_screen_drag");
    expect(dragFree.data).toEqual({
      payload_index: "99-0-0",
      locked: false,
      pitch_speed: 12.3,
      yaw_speed: -60,
    });

    const dragLocked = buildCameraScreenDragPayload({
      payloadIndex: "99-0-0",
      locked: true,
      pitchSpeed: -10,
      yawSpeed: 25,
    });
    expect(dragLocked.data).toEqual({
      payload_index: "99-0-0",
      locked: true,
      pitch_speed: -10,
      yaw_speed: 25,
    });

    const maxSpd = buildDrcSetFlyingMaxSpeedPayload(15);
    expect(maxSpd).toEqual({ method: "drc_set_flying_max_speed", data: { speed: 15 } });
  });

  it("parses hsi_info_push (360-deg & 4-element TOF), delay_info_push and osd_info_push", () => {
    const tof = parseDrcHsiPush({
      up_distance: 4200,
      down_distance: 60000,
      around_distance: [2800, 60000, 5100, 1900],
      up_enable: true,
      horizontal_enable: true,
    });
    expect(tof.upDistanceMm).toBe(4200);
    expect(tof.downDistanceMm).toBeNull();
    expect(tof.frontMm).toBe(2800);
    expect(tof.rightMm).toBeNull();
    expect(tof.backMm).toBe(5100);
    expect(tof.leftMm).toBe(1900);

    const ring = new Array<number>(360).fill(60000);
    ring[5] = 3100; // front sector
    ring[95] = 4400; // right sector
    ring[185] = 5200; // back sector
    ring[275] = 2600; // left sector
    const hsi360 = parseDrcHsiPush({ around_distances: ring });
    expect(hsi360.frontMm).toBe(3100);
    expect(hsi360.rightMm).toBe(4400);
    expect(hsi360.backMm).toBe(5200);
    expect(hsi360.leftMm).toBe(2600);

    const delay = parseDrcDelayPush({
      sdr_cmd_delay: 18,
      stick_delay: 24,
      liveview_delay_list: [{ video_id: "SN/99-0-0/normal-0", liveview_delay_time: 75 }],
    });
    expect(delay.sdrCmdDelayMs).toBe(18);
    expect(delay.stickDelayMs).toBe(24);
    expect(delay.liveviewDelays).toEqual([{ videoId: "SN/99-0-0/normal-0", delayMs: 75 }]);

    const osd = parseDrcOsdPush({
      attitude_head: 90,
      latitude: 35.148,
      longitude: 118.256,
      height: 120.5,
      speed_x: 3,
      speed_y: 4,
      speed_z: -1.2,
      gimbal_pitch: -30,
    });
    expect(osd.horizontalSpeed).toBeCloseTo(5, 3);
    expect(osd.verticalSpeed).toBe(-1.2);
    expect(osd.gimbalPitch).toBe(-30);
  });

  it("computes local radar coordinates and auto-discovers payload indices", () => {
    const pos = computeRelativeRadarPosition(35.0, 118.0, 35.001, 118.0);
    expect(pos.northMeters).toBeGreaterThan(105);
    expect(pos.northMeters).toBeLessThan(118);
    expect(Math.abs(pos.eastMeters)).toBeLessThan(1);
    expect(pos.bearingDeg).toBeCloseTo(0, 1);

    const dock = createDefaultMonitoredDock("8UUXNBS00A0UA0");
    dock.generation = "dock3";
    const aircraft = createDefaultMonitoredAircraft("1581F8HGX001");
    (aircraft as unknown as Record<string, unknown>)["99-0-0"] = { gimbal_pitch: -15 };

    const payloads = extractCandidatePayloads(dock, aircraft);
    expect(payloads[0]?.value).toBe("99-0-0");
    expect(payloads.some((p) => p.value === "165-0-7")).toBe(true);

    // 在舱待机 → 未起飞
    dock.drone_in_dock = 1;
    aircraft.mode_code = 0;
    expect(deriveFlightPhase(dock, aircraft, 0)).toEqual({ isAirborne: false, isReturning: false });

    // 高度 23.8m 或指令飞行模式 17 → 已起飞
    expect(deriveFlightPhase(dock, aircraft, 23.8)).toEqual({
      isAirborne: true,
      isReturning: false,
    });
    aircraft.mode_code = 17;
    expect(deriveFlightPhase(dock, aircraft, 0)).toEqual({ isAirborne: true, isReturning: false });

    // 自动返航模式 9 → 已起飞且返航中
    aircraft.mode_code = 9;
    expect(deriveFlightPhase(dock, aircraft, 30)).toEqual({ isAirborne: true, isReturning: true });
  });
});
