import { describe, expect, it } from "vitest";
import {
  cloudConfigSchema,
  dockGenerationSchema,
  mqttPublishArgsSchema,
  openDrcStationArgsSchema,
  workModeSchema,
} from "./ipc-schemas";

describe("ipc-schemas", () => {
  it("accepts valid MQTT / WebSocket broker URLs and rejects invalid schemes", () => {
    expect(
      cloudConfigSchema.safeParse({
        id: "cloud-1",
        name: "Prod",
        brokerUrl: "mqtt://192.168.1.10:1883",
        username: "admin",
      }).success,
    ).toBe(true);

    expect(
      cloudConfigSchema.safeParse({
        id: "cloud-2",
        name: "TLS",
        brokerUrl: "wss://broker.example.com:8084/mqtt",
      }).success,
    ).toBe(true);

    expect(
      cloudConfigSchema.safeParse({
        id: "cloud-3",
        name: "Bad",
        brokerUrl: "http://192.168.1.10:1883",
      }).success,
    ).toBe(false);
  });

  it("enforces strict dock generation (dock2 / dock3 / dock4 only)", () => {
    expect(dockGenerationSchema.safeParse("dock2").success).toBe(true);
    expect(dockGenerationSchema.safeParse("dock3").success).toBe(true);
    expect(dockGenerationSchema.safeParse("dock4").success).toBe(true);
    expect(dockGenerationSchema.safeParse("dock1").success).toBe(false);
    expect(dockGenerationSchema.safeParse("generic").success).toBe(false);
  });

  it("enforces three-state work modes", () => {
    expect(workModeSchema.parse("observer")).toBe("observer");
    expect(workModeSchema.parse("active")).toBe("active");
    expect(workModeSchema.parse("auto-responder")).toBe("auto-responder");
    expect(workModeSchema.safeParse("readonly").success).toBe(false);
  });

  it("validates mqtt publish and DRC station args", () => {
    expect(
      mqttPublishArgsSchema.safeParse({
        topic: "thing/product/8UUX001/services",
        payload: '{"method":"cover_open"}',
      }).success,
    ).toBe(true);

    expect(mqttPublishArgsSchema.safeParse({ topic: "", payload: "{}" }).success).toBe(false);

    expect(
      openDrcStationArgsSchema.safeParse({
        dockSn: "8UUX001",
        dockName: "Dock 3",
      }).success,
    ).toBe(true);
  });
});
