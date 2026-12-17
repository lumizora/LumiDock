import { describe, expect, it } from "vitest";
import {
  inferMediaFileKind,
  parseFileUploadCallback,
  parseStorageConfigReply,
  resolveMediaFileUrl,
} from "./media";

describe("DJI Cloud API media upload parser & MinIO URL resolver", () => {
  it("parses storage_config_get reply without leaking temporary credentials", () => {
    const parsed = parseStorageConfigReply(
      {
        method: "storage_config_get",
        gateway: "8UUXNBS00A0UA0",
        data: {
          result: 0,
          output: {
            provider: "minio",
            endpoint: "https://minio.example.com:9000",
            bucket: "dji-media",
            region: "cn-east",
            object_key_prefix: "wayline/dock3",
            credentials: {
              access_key_id: "secret-ak",
              access_key_secret: "secret-sk",
              security_token: "secret-token",
              expire: 3600,
            },
          },
        },
      },
      "8UUXNBS00A0UA0",
      1700000000000,
    );

    expect(parsed).toEqual({
      gatewaySn: "8UUXNBS00A0UA0",
      provider: "minio",
      endpoint: "https://minio.example.com:9000",
      bucket: "dji-media",
      region: "cn-east",
      objectKeyPrefix: "wayline/dock3",
      updatedAt: 1700000000000,
    });
    expect("credentials" in (parsed ?? {})).toBe(false);
  });

  it("parses file_upload_callback including string gimbal_yaw_degree and numeric is_original", () => {
    const parsed = parseFileUploadCallback(
      {
        method: "file_upload_callback",
        gateway: "8UUXNBS00A0UA0",
        data: {
          file: {
            object_key: "wayline/临沂大学/DJI_20261217120000_0001_W.JPG",
            path: "wayline/临沂大学",
            name: "DJI_20261217120000_0001_W.JPG",
            ext: {
              flight_id: "flight-123",
              drone_model_key: "0-100-1",
              payload_model_key: "99-0-0",
              is_original: 1,
            },
            metadata: {
              create_time: "2026-12-17 12:00:00",
              gimbal_yaw_degree: "-91.40",
              absolute_altitude: 181.5,
              relative_altitude: 93.6,
              shoot_position: {
                lat: 35.123456,
                lng: 118.654321,
              },
            },
          },
        },
      },
      "fallback-sn",
      1700000005000,
    );

    expect(parsed).not.toBeNull();
    expect(parsed?.kind).toBe("photo");
    expect(parsed?.isOriginal).toBe(true);
    expect(parsed?.gimbalYawDeg).toBeCloseTo(-91.4, 4);
    expect(parsed?.shootLat).toBeCloseTo(35.123456, 6);
    expect(parsed?.shootLng).toBeCloseTo(118.654321, 6);
    expect(inferMediaFileKind("clip.MP4")).toBe("video");
  });

  it("builds MinIO public URLs with proper path encoding and optional base override", () => {
    const record = {
      objectKey: "wayline/临沂大学/DJI 001.JPG",
      endpoint: "https://minio.example.com:9000/",
      bucket: "dji-media",
      provider: "minio",
    };

    expect(resolveMediaFileUrl(record)).toBe(
      "https://minio.example.com:9000/dji-media/wayline/%E4%B8%B4%E6%B2%82%E5%A4%A7%E5%AD%A6/DJI%20001.JPG",
    );

    // 覆盖地址已包含 bucket 路径时不重复拼接 bucket
    expect(
      resolveMediaFileUrl(record, {
        overrideBaseUrl: "https://cdn.example.com/dji-media/",
      }),
    ).toBe(
      "https://cdn.example.com/dji-media/wayline/%E4%B8%B4%E6%B2%82%E5%A4%A7%E5%AD%A6/DJI%20001.JPG",
    );

    // 覆盖地址仅填写域名/端口时自动补全 bucket
    expect(
      resolveMediaFileUrl(record, {
        overrideBaseUrl: "http://120.1.2.3:9000",
      }),
    ).toBe(
      "http://120.1.2.3:9000/dji-media/wayline/%E4%B8%B4%E6%B2%82%E5%A4%A7%E5%AD%A6/DJI%20001.JPG",
    );
  });
});
