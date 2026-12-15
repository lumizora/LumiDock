import { beforeEach, describe, expect, it } from "vitest";
import { useDeviceStore } from "./deviceStore";
import { usePacketStore } from "./packetStore";

describe("Zustand deviceStore & lightweight packetStore", () => {
  beforeEach(() => {
    useDeviceStore.setState({
      gatewaysByCloud: {},
      docksByCloud: {},
      aircraftByCloud: {},
      dockNames: {},
      dockGenerations: {},
    });
    usePacketStore.setState({
      statsByCloud: {},
      isPaused: false,
    });
  });

  it("ingests Dock 4 O4 ground station topology and telemetry in a single batch", () => {
    const batch = [
      {
        cloudId: "c1",
        topic: "sys/product/O4GW01/status",
        timestamp: 1000,
        payload: JSON.stringify({
          method: "update_topo",
          data: {
            domain: "8",
            type: 135,
            sub_type: 0,
            sub_devices: [
              { sn: "DOCK4SN01", domain: "9", type: 131, sub_type: 0 },
              { sn: "M5TDSN01", domain: "0", type: 130, sub_type: 0, index: "P2P" },
              { sn: "RELAY01", domain: "6", type: 1, sub_type: 0 },
            ],
          },
        }),
      },
      {
        cloudId: "c1",
        topic: "thing/product/DOCK4SN01/osd",
        timestamp: 2000,
        payload: JSON.stringify({
          gateway: "O4GW01",
          data: {
            mode_code: 8,
            putter_state: 1,
            battery_swap_times: 42,
            wind_speed: 2.1,
          },
        }),
      },
    ];

    useDeviceStore.getState().ingestBatch(batch);
    usePacketStore.getState().updateStats({
      cloudId: "c1",
      totalCount: 2,
      rpcCount: 1,
      latestId: 2,
    });

    const gw = useDeviceStore.getState().gatewaysByCloud.c1?.O4GW01;
    const dock = useDeviceStore.getState().docksByCloud.c1?.DOCK4SN01;
    expect(gw?.isExternalGroundStation).toBe(true);
    expect(dock?.generation).toBe("dock4");
    expect(dock?.gatewaySn).toBe("O4GW01");
    expect(dock?.relaySn).toBe("RELAY01");
    expect(dock?.mode_code).toBe(8);
    expect(dock?.battery_swap_times).toBe(42);
    expect(dock?.sub_device?.device_sn).toBe("M5TDSN01");

    expect(usePacketStore.getState().statsByCloud.c1?.totalCount).toBe(2);
  });
});
