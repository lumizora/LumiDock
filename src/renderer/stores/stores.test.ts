import { beforeEach, describe, expect, it } from "vitest";
import { useDeviceStore } from "./deviceStore";
import { usePacketStore } from "./packetStore";

describe("Zustand deviceStore & lightweight packetStore", () => {
  beforeEach(() => {
    useDeviceStore.setState({
      gatewaysByCloud: {},
      docksByCloud: {},
      aircraftByCloud: {},
      hmsByCloud: {},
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

  it("tracks active HMS alarms per device and marks cleared alarms inactive on empty list", () => {
    useDeviceStore.getState().ingestBatch([
      {
        cloudId: "c1",
        topic: "thing/product/8UUXNBS00A0UA0/events",
        timestamp: 3000,
        payload: JSON.stringify({
          method: "hms",
          gateway: "8UUXNBS00A0UA0",
          data: {
            list: [
              {
                code: "0x19110000",
                level: 2,
                module: 3,
                in_the_sky: 0,
                imminent: 1,
                device_type: "3-3-0",
                args: { component_index: 0, sensor_index: 0 },
              },
            ],
          },
        }),
      },
    ]);

    const first = useDeviceStore.getState().hmsByCloud.c1?.["8UUXNBS00A0UA0:0x19110000:0:0"];
    expect(first?.active).toBe(true);
    expect(first?.message).toContain("舱盖电机堵转");

    // 设备上报空列表后自动标为已消除
    useDeviceStore.getState().ingestBatch([
      {
        cloudId: "c1",
        topic: "thing/product/8UUXNBS00A0UA0/events",
        timestamp: 4000,
        payload: JSON.stringify({
          method: "hms",
          gateway: "8UUXNBS00A0UA0",
          data: { list: [] },
        }),
      },
    ]);

    const after = useDeviceStore.getState().hmsByCloud.c1?.["8UUXNBS00A0UA0:0x19110000:0:0"];
    expect(after?.active).toBe(false);
  });

  it("applies single-field state updates (e.g. mode_code only) to an already known dock", () => {
    useDeviceStore.getState().ingestBatch([
      {
        cloudId: "c1",
        topic: "thing/product/8UUXP4N00A173F/osd",
        timestamp: 1000,
        payload: JSON.stringify({
          data: {
            mode_code: 0,
            drone_in_dock: 1,
            cover_state: 0,
          },
        }),
      },
      {
        cloudId: "c1",
        topic: "thing/product/8UUXP4N00A173F/state",
        timestamp: 2000,
        payload: JSON.stringify({
          data: {
            mode_code: 2,
          },
        }),
      },
    ]);

    const dock = useDeviceStore.getState().docksByCloud.c1?.["8UUXP4N00A173F"];
    expect(dock?.mode_code).toBe(2);
    expect(dock?.drone_in_dock).toBe(1);
  });
});
