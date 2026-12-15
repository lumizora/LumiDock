import { beforeEach, describe, expect, it } from "vitest";
import { useDrcStore } from "./drcStore";

describe("useDrcStore", () => {
  beforeEach(() => {
    useDrcStore.setState({ sessionsByGateway: {} });
  });

  it("tracks DRC lifecycle, heartbeat RTT, HSI/delay/OSD pushes and invalid joystick events", () => {
    const gw = "8UUXNBS00A0UA0";

    useDrcStore.getState().ingestBatch([
      {
        cloudId: "c1",
        topic: `thing/product/${gw}/services_reply`,
        payload: JSON.stringify({
          method: "flight_authority_grab",
          data: { result: 0 },
        }),
        timestamp: 10_000,
      },
      {
        cloudId: "c1",
        topic: `thing/product/${gw}/services_reply`,
        payload: JSON.stringify({
          method: "drc_mode_enter",
          data: { result: 0 },
        }),
        timestamp: 10_100,
      },
      {
        cloudId: "c1",
        topic: `thing/product/${gw}/drc/up`,
        payload: JSON.stringify({
          method: "heart_beat",
          seq: 5,
          data: { timestamp: 10_180 },
        }),
        timestamp: 10_205,
      },
      {
        cloudId: "c1",
        topic: `thing/product/${gw}/drc/up`,
        payload: JSON.stringify({
          method: "delay_info_push",
          data: { sdr_cmd_delay: 16, stick_delay: 21 },
        }),
        timestamp: 10_210,
      },
      {
        cloudId: "c1",
        topic: `thing/product/${gw}/drc/up`,
        payload: JSON.stringify({
          method: "osd_info_push",
          data: {
            attitude_head: 45,
            latitude: 35.14738,
            longitude: 118.25557,
            height: 112.4,
            speed_x: 3,
            speed_y: 4,
            speed_z: 0.5,
          },
        }),
        timestamp: 10_220,
      },
      {
        cloudId: "c1",
        topic: `thing/product/${gw}/events`,
        payload: JSON.stringify({
          method: "joystick_invalid_notify",
          data: { reason: 4 },
        }),
        timestamp: 10_250,
      },
    ]);

    const session = useDrcStore.getState().sessionsByGateway[gw];
    expect(session).toBeDefined();
    expect(session?.flightAuthority).toBe("granted");
    expect(session?.drcMode).toBe("active");
    expect(session?.heartbeat.lastEchoSeq).toBe(5);
    expect(session?.heartbeat.rttMs).toBe(25);
    expect(session?.delay?.sdrCmdDelayMs).toBe(16);
    expect(session?.osd?.horizontalSpeed).toBeCloseTo(5, 3);
    expect(session?.trail).toHaveLength(1);
    expect(session?.lastInvalidNotice?.reason).toBe(4);
    expect(session?.lastInvalidNotice?.label).toContain("夺权");
    expect(session?.logs.length).toBeGreaterThanOrEqual(3);
  });
});
