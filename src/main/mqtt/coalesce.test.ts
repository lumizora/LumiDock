import { describe, expect, it } from "vitest";
import { mergePartialTelemetryEvent } from "./coalesce";

describe("mergePartialTelemetryEvent", () => {
  it("preserves Dock 3 split-frame OSD fields when multiple sub-frames arrive on the same topic", () => {
    const frameA = {
      cloudId: "c1",
      topic: "thing/product/8UUXP4N00A173F/osd",
      timestamp: 1000,
      payload: JSON.stringify({
        gateway: "8UUXP4N00A173F",
        data: {
          mode_code: 4,
          drone_in_dock: 0,
          cover_state: 1,
          wind_speed: 1.2,
          rainfall: 0,
        },
      }),
    };
    const frameB = {
      cloudId: "c1",
      topic: "thing/product/8UUXP4N00A173F/osd",
      timestamp: 1005,
      payload: JSON.stringify({
        gateway: "8UUXP4N00A173F",
        data: {
          job_number: 18,
          electric_supply_voltage: 220,
        },
      }),
    };
    const frameC = {
      cloudId: "c1",
      topic: "thing/product/8UUXP4N00A173F/osd",
      timestamp: 1012,
      payload: JSON.stringify({
        gateway: "8UUXP4N00A173F",
        data: {
          drc_state: 2,
          flighttask_step_code: 5,
        },
      }),
    };

    const merged = mergePartialTelemetryEvent(mergePartialTelemetryEvent(frameA, frameB), frameC);
    const parsed = JSON.parse(merged.payload) as { data: Record<string, unknown> };

    expect(merged.timestamp).toBe(1012);
    expect(parsed.data.mode_code).toBe(4);
    expect(parsed.data.drone_in_dock).toBe(0);
    expect(parsed.data.cover_state).toBe(1);
    expect(parsed.data.wind_speed).toBe(1.2);
    expect(parsed.data.job_number).toBe(18);
    expect(parsed.data.electric_supply_voltage).toBe(220);
    expect(parsed.data.drc_state).toBe(2);
  });
});
