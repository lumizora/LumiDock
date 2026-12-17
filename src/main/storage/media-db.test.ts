import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { MediaDatabase } from "./media-db";

describe("MediaDatabase", () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  function createTempDb(): MediaDatabase {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lumidock-media-db-"));
    tempDirs.push(dir);
    return new MediaDatabase(path.join(dir, "media.db"));
  }

  it("records file_upload_callback, backfills MinIO endpoint from storage_config_get, and deduplicates", () => {
    const db = createTempDb();
    try {
      // 1. 先收到 file_upload_callback（此时尚未收到过 storage_config_get）
      const uploadEvent = {
        cloudId: "cloud-1",
        topic: "thing/product/8UUXNBS00A0UA0/events",
        timestamp: 1700000001000,
        payload: JSON.stringify({
          method: "file_upload_callback",
          gateway: "8UUXNBS00A0UA0",
          data: {
            file: {
              object_key: "wayline/test/DJI_0001.JPG",
              path: "wayline/test",
              name: "DJI_0001.JPG",
              ext: {
                flight_id: "flight-a",
                drone_model_key: "0-100-1",
                is_original: true,
              },
              metadata: {
                create_time: "2026-12-17 12:30:00",
                gimbal_yaw_degree: "84.7",
                absolute_altitude: 180.2,
                relative_altitude: 80.5,
                shoot_position: { lat: 35.12, lng: 118.65 },
              },
            },
          },
        }),
      };

      const first = db.ingestMqttEvent(uploadEvent);
      expect(first).toEqual({ cloudId: "cloud-1", total: 1 });

      // 重复回调不应新增重复记录
      db.ingestMqttEvent({ ...uploadEvent, timestamp: 1700000002000 });
      expect(db.list({ cloudId: "cloud-1" }).total).toBe(1);

      // 2. 稍后收到 storage_config_get 回执，应自动回填既有记录的 MinIO endpoint 与 bucket
      db.ingestMqttEvent({
        cloudId: "cloud-1",
        topic: "thing/product/8UUXNBS00A0UA0/requests_reply",
        timestamp: 1700000003000,
        payload: JSON.stringify({
          method: "storage_config_get",
          gateway: "8UUXNBS00A0UA0",
          data: {
            result: 0,
            output: {
              provider: "minio",
              endpoint: "https://minio.example.com:9000",
              bucket: "dji-bucket",
              region: "cn",
              object_key_prefix: "wayline",
            },
          },
        }),
      });

      const listed = db.list({ cloudId: "cloud-1" });
      expect(listed.total).toBe(1);
      expect(listed.items[0]?.endpoint).toBe("https://minio.example.com:9000");
      expect(listed.items[0]?.bucket).toBe("dji-bucket");
      expect(listed.items[0]?.kind).toBe("photo");
      expect(listed.storageConfigs).toHaveLength(1);
    } finally {
      db.close();
    }
  });

  it("filters by kind, gatewaySn, search query and supports delete & clear", () => {
    const db = createTempDb();
    try {
      db.ingestMqttEvent({
        cloudId: "cloud-1",
        topic: "thing/product/DOCK_A/events",
        timestamp: 1000,
        payload: JSON.stringify({
          method: "file_upload_callback",
          data: { file: { object_key: "a/photo1.JPG", name: "photo1.JPG" } },
        }),
      });
      db.ingestMqttEvent({
        cloudId: "cloud-1",
        topic: "thing/product/DOCK_B/events",
        timestamp: 2000,
        payload: JSON.stringify({
          method: "file_upload_callback",
          data: { file: { object_key: "b/clip1.MP4", name: "clip1.MP4" } },
        }),
      });

      expect(db.list({ cloudId: "cloud-1", kind: "video" }).items.map((x) => x.name)).toEqual([
        "clip1.MP4",
      ]);
      expect(db.list({ cloudId: "cloud-1", gatewaySn: "DOCK_A" }).items.map((x) => x.name)).toEqual(
        ["photo1.JPG"],
      );
      expect(db.list({ cloudId: "cloud-1", search: "clip1" }).total).toBe(1);

      const videoId = db.list({ cloudId: "cloud-1", kind: "video" }).items[0]!.id;
      expect(db.deleteById(videoId)).toBe(true);
      expect(db.list({ cloudId: "cloud-1" }).total).toBe(1);

      db.clearCloud("cloud-1");
      expect(db.list({ cloudId: "cloud-1" }).total).toBe(0);
    } finally {
      db.close();
    }
  });
});
