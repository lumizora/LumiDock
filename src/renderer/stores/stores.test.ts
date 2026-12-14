import { beforeEach, describe, expect, it } from "vitest";
import { useDeviceStore } from "./deviceStore";
import { MAX_PACKETS_PER_CLOUD, usePacketStore } from "./packetStore";

describe("Zustand deviceStore & packetStore batch ingestion", () => {
  beforeEach(() => {
    useDeviceStore.setState({
      gatewaysByCloud: {},
      docksByCloud: {},
      aircraftByCloud: {},
      dockNames: {},
      dockGenerations: {},
    });
    usePacketStore.setState({
      packetsByCloud: {},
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
    usePacketStore.getState().ingestBatch(batch);

    const gw = useDeviceStore.getState().gatewaysByCloud.c1?.O4GW01;
    const dock = useDeviceStore.getState().docksByCloud.c1?.DOCK4SN01;
    expect(gw?.isExternalGroundStation).toBe(true);
    expect(dock?.generation).toBe("dock4");
    expect(dock?.gatewaySn).toBe("O4GW01");
    expect(dock?.relaySn).toBe("RELAY01");
    expect(dock?.mode_code).toBe(8);
    expect(dock?.battery_swap_times).toBe(42);
    expect(dock?.sub_device?.device_sn).toBe("M5TDSN01");

    const packets = usePacketStore.getState().packetsByCloud.c1 ?? [];
    expect(packets).toHaveLength(2);
    expect(packets[0]?.parsedTopic.channel).toBe("osd");
    expect(packets[1]?.parsedTopic.channel).toBe("status");
  });

  it("enforces fixed ring-buffer capacity in packetStore", () => {
    const overflowBatch = Array.from({ length: MAX_PACKETS_PER_CLOUD + 250 }, (_, idx) => ({
      cloudId: "c1",
      topic: "thing/product/8UUX01/osd",
      timestamp: idx,
      payload: `{"data":{"wind_speed":${idx}}}`,
    }));

    usePacketStore.getState().ingestBatch(overflowBatch);
    expect(usePacketStore.getState().packetsByCloud.c1).toHaveLength(MAX_PACKETS_PER_CLOUD);
  });
});
