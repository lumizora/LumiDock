import { serializeJsonlLine } from "@shared/protocol";
import { beforeEach, describe, expect, it } from "vitest";
import { useDeviceStore } from "./deviceStore";
import { OFFLINE_REPLAY_CLOUD_ID, useReplayStore } from "./replayStore";

describe("replayStore offline .jsonl session playback", () => {
  beforeEach(() => {
    useDeviceStore.setState({
      gatewaysByCloud: {},
      docksByCloud: {},
      aircraftByCloud: {},
      dockNames: {},
      dockGenerations: {},
    });
    useReplayStore.getState().clearSession();
  });

  it("replays an imported .jsonl session into isolated OFFLINE_REPLAY_CLOUD_ID", () => {
    const base = 1_797_000_000_000;
    const sample = [
      {
        timestamp: base,
        topic: "sys/product/O4GW9900A001/status",
        payload: JSON.stringify({
          tid: "topo_001",
          bid: "sys_topo",
          method: "update_topo",
          timestamp: base,
          data: {
            domain: "8",
            type: 135,
            sub_type: 0,
            sub_devices: [
              { sn: "CHPDNC10010117", domain: "9", type: 131, sub_type: 0 },
              { sn: "1581FBHUX266200501NA", domain: "0", type: 130, sub_type: 0, relation: 3 },
            ],
          },
        }),
      },
      {
        timestamp: base + 500,
        topic: "thing/product/CHPDNC10010117/osd",
        payload: JSON.stringify({
          gateway: "O4GW9900A001",
          timestamp: base + 500,
          data: { mode_code: 8, battery_swap_times: 19 },
        }),
      },
      {
        timestamp: base + 1000,
        topic: "thing/product/1581FBHUX266200501NA/osd",
        payload: JSON.stringify({
          gateway: "O4GW9900A001",
          timestamp: base + 1000,
          data: { battery: { capacity_percent: 96 }, best_link_gateway: "O4GW9900A001" },
        }),
      },
    ]
      .map(serializeJsonlLine)
      .join("\n");

    useReplayStore.getState().loadSession("capture.jsonl", sample);
    expect(useReplayStore.getState().records).toHaveLength(3);

    useReplayStore.getState().replayAllInstant();

    const gw = useDeviceStore.getState().gatewaysByCloud[OFFLINE_REPLAY_CLOUD_ID]?.O4GW9900A001;
    const dock4 = useDeviceStore.getState().docksByCloud[OFFLINE_REPLAY_CLOUD_ID]?.CHPDNC10010117;
    expect(gw?.isExternalGroundStation).toBe(true);
    expect(Object.keys(gw?.subDevices ?? {})).toHaveLength(2);
    expect(dock4?.generation).toBe("dock4");
    expect(dock4?.mode_code).toBe(8);
    expect(dock4?.battery_swap_times).toBe(19);
    expect(dock4?.aircraft?.battery.capacity_percent).toBe(96);
  });
});
