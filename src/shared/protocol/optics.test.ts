import { describe, expect, it } from "vitest";
import {
  AdaptivePoseStabilizer,
  AIRCRAFT_OPTICAL_PROFILES,
  computeCameraIntrinsics,
  interpolatePoseAt,
  lerpAngleDeg,
  resolveOpticalProfile,
  type TelemetryPoseSample,
} from "./optics";
import { createDefaultMonitoredAircraft, createDefaultMonitoredDock } from "./types";

describe("aircraft optical intrinsics & pose interpolation", () => {
  it("resolves exact optical profiles for Dock 2 / Dock 3 / Dock 4 payloads", () => {
    const dock3 = createDefaultMonitoredDock("8UUXNBS00A0UA0");
    dock3.generation = "dock3";
    const m4td = createDefaultMonitoredAircraft("1581F8HGX264600A1JK6");

    expect(resolveOpticalProfile(dock3, m4td, "99-0-0").id).toBe("m4td");
    expect(resolveOpticalProfile(dock3, m4td, "98-0-0").id).toBe("m4d");
    expect(resolveOpticalProfile(dock3, m4td, "80-0-0").id).toBe("m3d");
    expect(resolveOpticalProfile(dock3, m4td, "81-0-0").id).toBe("m3td");
    expect(resolveOpticalProfile(dock3, m4td, "102-0-0").id).toBe("m5td");
  });

  it("computes 4:3 and 16:9 FOV accurately for M4TD wide, med-tele, tele, and IR", () => {
    const m4td = AIRCRAFT_OPTICAL_PROFILES.m4td;

    // 4:3 wide (DFOV = 82°)
    const wide43 = computeCameraIntrinsics({
      profile: m4td,
      lens: "wide",
      videoWidth: 1440,
      videoHeight: 1080,
    });
    expect(wide43.dfovDeg).toBeCloseTo(82, 1);
    expect(wide43.hfovDeg).toBeGreaterThan(68);
    expect(wide43.hfovDeg).toBeLessThan(71);
    expect(wide43.vfovDeg).toBeGreaterThan(54);
    expect(wide43.vfovDeg).toBeLessThan(57);

    // 16:9 wide crops vertically, preserving HFOV
    const wide169 = computeCameraIntrinsics({
      profile: m4td,
      lens: "wide",
      videoWidth: 1920,
      videoHeight: 1080,
    });
    expect(wide169.hfovDeg).toBeCloseTo(wide43.hfovDeg, 2);
    expect(wide169.vfovDeg).toBeLessThan(wide43.vfovDeg);

    // 3x zoom switches to 70mm medium tele (DFOV 35°)
    const med3x = computeCameraIntrinsics({
      profile: m4td,
      lens: "zoom",
      zoomFactor: 3,
      videoWidth: 1440,
      videoHeight: 1080,
    });
    expect(med3x.activeLensLabel).toContain("70mm");
    expect(med3x.dfovDeg).toBeCloseTo(34.1, 0);

    // 7x zoom switches to 168mm tele (DFOV 15°)
    const tele7x = computeCameraIntrinsics({
      profile: m4td,
      lens: "zoom",
      zoomFactor: 7,
      videoWidth: 1440,
      videoHeight: 1080,
    });
    expect(tele7x.activeLensLabel).toContain("168mm");
    expect(tele7x.dfovDeg).toBeCloseTo(15, 0);

    // IR 1x (DFOV 45°, 5:4 sensor)
    const ir1x = computeCameraIntrinsics({
      profile: m4td,
      lens: "ir",
      irZoomFactor: 1,
      videoWidth: 640,
      videoHeight: 512,
    });
    expect(ir1x.dfovDeg).toBeCloseTo(45, 1);
  });

  it("interpolates pose smoothly across the ±180° yaw wrap-around boundary", () => {
    expect(lerpAngleDeg(175, -175, 0.5)).toBeCloseTo(-180, 4);
    expect(lerpAngleDeg(-175, 175, 0.5)).toBeCloseTo(-180, 4);

    const history: TelemetryPoseSample[] = [
      {
        timestamp: 1000,
        latitude: 35.0,
        longitude: 118.0,
        height: 100,
        headingDeg: 170,
        gimbalYawDeg: 175,
        gimbalPitchDeg: -40,
        gimbalRollDeg: 0,
        zoomFactor: 1,
      },
      {
        timestamp: 1200,
        latitude: 35.002,
        longitude: 118.004,
        height: 120,
        headingDeg: -170,
        gimbalYawDeg: -175,
        gimbalPitchDeg: -60,
        gimbalRollDeg: 2,
        zoomFactor: 3,
      },
    ];

    const mid = interpolatePoseAt(history, 1100);
    expect(mid).not.toBeNull();
    expect(mid?.latitude).toBeCloseTo(35.001, 6);
    expect(mid?.height).toBeCloseTo(110, 4);
    expect(Math.abs(mid?.gimbalYawDeg ?? 0)).toBeCloseTo(180, 3);
    expect(mid?.gimbalPitchDeg).toBeCloseTo(-50, 4);
    expect(mid?.zoomFactor).toBeCloseTo(2, 4);
  });

  it("attenuates hover gimbal P/R/Y jitter while tracking intentional pans and ±180° wrap", () => {
    const stabilizer = new AdaptivePoseStabilizer();
    const pitchOutputs: number[] = [];

    // 模拟悬停 2 秒（60Hz），云台俯仰存在 ±0.5° 高频抖动
    for (let i = 0; i < 120; i++) {
      const now = 10_000 + i * 16.67;
      const jitter = Math.sin(i * 1.7) * 0.5;
      const out = stabilizer.update(
        {
          timestamp: now,
          latitude: 35.123456,
          longitude: 118.654321,
          height: 100,
          headingDeg: 90,
          gimbalYawDeg: 179.5 + (i % 2 === 0 ? 0.4 : -0.4),
          gimbalPitchDeg: -45 + jitter,
          gimbalRollDeg: 0.35 * Math.cos(i),
          zoomFactor: 1,
        },
        now,
        { strength: 0.7, lockGimbalRoll: true },
      );
      expect(out.gimbalRollDeg).toBe(0);
      if (i >= 30) pitchOutputs.push(out.gimbalPitchDeg);
    }

    const maxDeviation = Math.max(...pitchOutputs.map((p) => Math.abs(p - -45)));
    expect(maxDeviation).toBeLessThan(0.18);

    // 紧接着模拟主动快速转动云台俯仰 -45° -> -15°（0.5s 内），应能快速跟上
    let lastPitch = -45;
    for (let i = 0; i < 30; i++) {
      const now = 12_000 + i * 16.67;
      const targetPitch = -45 + (i / 29) * 30;
      const out = stabilizer.update(
        {
          timestamp: now,
          latitude: 35.123456,
          longitude: 118.654321,
          height: 100,
          headingDeg: 90,
          gimbalYawDeg: -179,
          gimbalPitchDeg: targetPitch,
          gimbalRollDeg: 0,
          zoomFactor: 1,
        },
        now,
        { strength: 0.7, lockGimbalRoll: true },
      );
      lastPitch = out.gimbalPitchDeg;
    }
    expect(lastPitch).toBeGreaterThan(-18);
  });

  it("locks out 2Hz stepped ±0.2° gimbal quantization bounce at max stabilization strength", () => {
    const stabilizer = new AdaptivePoseStabilizer();
    const yawOutputs: number[] = [];

    // 先以中心角 109.6° 初始化，再复现真机悬停场景：2Hz 常规 OSD 云台偏航每 300ms 在 109.5° 与 109.7° 来回台阶跳变
    stabilizer.update(
      {
        timestamp: 19_983,
        latitude: 35.123456,
        longitude: 118.654321,
        height: 80,
        headingDeg: 109.6,
        gimbalYawDeg: 109.6,
        gimbalPitchDeg: 0,
        gimbalRollDeg: 0,
        zoomFactor: 1,
      },
      19_983,
      { strength: 1.0, lockGimbalRoll: true },
    );

    for (let i = 0; i < 180; i++) {
      const now = 20_000 + i * 16.67;
      const stepPhase = Math.floor((i * 16.67) / 300) % 2;
      const steppedYaw = stepPhase === 0 ? 109.5 : 109.7;
      const out = stabilizer.update(
        {
          timestamp: now,
          latitude: 35.123456 + (stepPhase === 0 ? 0 : 0.0000018),
          longitude: 118.654321,
          height: 80 + (stepPhase === 0 ? 0 : 0.15),
          headingDeg: 109.6,
          gimbalYawDeg: steppedYaw,
          gimbalPitchDeg: 0,
          gimbalRollDeg: 0,
          zoomFactor: 1,
        },
        now,
        { strength: 1.0, lockGimbalRoll: true },
      );
      if (i >= 30) yawOutputs.push(out.gimbalYawDeg);
    }

    const peakToPeak = Math.max(...yawOutputs) - Math.min(...yawOutputs);
    expect(peakToPeak).toBeLessThan(0.015);
  });
});
