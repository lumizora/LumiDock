import { assert, describe, expect, it, vi } from "vitest";
import type { StorageResponderConfig } from "../../shared/dji";
import {
  maybeRespondStorageConfigRequest,
  requestMinioStsCredentials,
  testStorageResponderConfig,
} from "./storage-responder";

type Publish = Parameters<typeof maybeRespondStorageConfigRequest>[1]["publish"];

const BASE_CONFIG: StorageResponderConfig = {
  enabled: true,
  provider: "minio",
  endpoint: "http://192.168.111.230:9002",
  bucket: "cloud-bucket",
  region: "us-east-1",
  objectKeyPrefix: "cloud-product",
  accessKeyId: "minio-ak",
  accessKeySecret: "minio-sk",
  securityToken: "",
  expireSec: 3600,
  useMinioSts: false,
};

describe("storage_config_get auto-responder & MinIO STS", () => {
  it("auto-replies to module=0 storage_config_get only in auto-responder mode", async () => {
    const publish = vi.fn<Publish>().mockResolvedValue(undefined);
    const reqEvent = {
      cloudId: "c1",
      topic: "thing/product/8UUXNBS00A0UA0/requests",
      timestamp: 1700000000000,
      payload: JSON.stringify({
        tid: "tid-1",
        bid: "bid-1",
        method: "storage_config_get",
        data: { module: 0 },
      }),
    };

    // 非接管模式（observer / active）严格拦截
    expect(
      await maybeRespondStorageConfigRequest(reqEvent, {
        workMode: "observer",
        config: BASE_CONFIG,
        publish,
      }),
    ).toBe(false);
    expect(
      await maybeRespondStorageConfigRequest(reqEvent, {
        workMode: "active",
        config: BASE_CONFIG,
        publish,
      }),
    ).toBe(false);
    expect(publish).not.toHaveBeenCalled();

    // 接管模式自动回包，保留原 tid/bid 与规范字段
    const handled = await maybeRespondStorageConfigRequest(reqEvent, {
      workMode: "auto-responder",
      config: BASE_CONFIG,
      publish,
    });
    expect(handled).toBe(true);
    expect(publish).toHaveBeenCalledTimes(1);
    const reply = publish.mock.lastCall;
    assert(reply);
    const [replyTopic, replyPayload] = reply;
    expect(replyTopic).toBe("thing/product/8UUXNBS00A0UA0/requests_reply");

    const parsed = JSON.parse(replyPayload);
    expect(parsed.tid).toBe("tid-1");
    expect(parsed.bid).toBe("bid-1");
    expect(parsed.method).toBe("storage_config_get");
    expect(parsed.data.result).toBe(0);
    expect(parsed.data.output.bucket).toBe("cloud-bucket");
    expect(parsed.data.output.endpoint).toBe("http://192.168.111.230:9002");
    expect(parsed.data.output.object_key_prefix).toBe("cloud-product");
    expect(parsed.data.output.provider).toBe("minio");
    expect(parsed.data.output.credentials).toEqual({
      access_key_id: "minio-ak",
      access_key_secret: "minio-sk",
      expire: 3600,
      security_token: "",
    });
  });

  it("ignores Dock 4 module=2 flight record requests so sns_to_encrypted is not broken", async () => {
    const publish = vi.fn<Publish>().mockResolvedValue(undefined);
    const handled = await maybeRespondStorageConfigRequest(
      {
        cloudId: "c1",
        topic: "thing/product/DOCK4SN/requests",
        timestamp: 1700000000000,
        payload: JSON.stringify({
          tid: "tid-2",
          bid: "bid-2",
          method: "storage_config_get",
          data: { module: 2, sns_to_encrypted: ["sn_a"] },
        }),
      },
      { workMode: "auto-responder", config: BASE_CONFIG, publish },
    );
    expect(handled).toBe(false);
    expect(publish).not.toHaveBeenCalled();
  });

  it("signs MinIO STS AssumeRole request with SigV4 and parses temporary XML credentials", async () => {
    const stsXml = `<AssumeRoleResponse>
          <AssumeRoleResult>
            <Credentials>
              <AccessKeyId>TEMP_AK</AccessKeyId>
              <SecretAccessKey>TEMP_SK</SecretAccessKey>
              <SessionToken>TEMP_TOKEN</SessionToken>
            </Credentials>
          </AssumeRoleResult>
        </AssumeRoleResponse>`;
    const mockFetch = vi
      .fn<typeof fetch>()
      .mockImplementation(async () => new Response(stsXml, { status: 200 }));

    const creds = await requestMinioStsCredentials(
      { ...BASE_CONFIG, useMinioSts: true },
      mockFetch,
    );
    expect(creds).toEqual({
      accessKeyId: "TEMP_AK",
      accessKeySecret: "TEMP_SK",
      securityToken: "TEMP_TOKEN",
      expire: 3600,
      stsUsed: true,
    });

    const authHeader = new Headers(mockFetch.mock.lastCall?.[1]?.headers).get("authorization");
    expect(authHeader).toContain("AWS4-HMAC-SHA256 Credential=minio-ak/");
    expect(authHeader).toContain("/us-east-1/sts/aws4_request");

    const testRes = await testStorageResponderConfig(
      { ...BASE_CONFIG, useMinioSts: true },
      mockFetch,
    );
    expect(testRes.ok).toBe(true);
    expect(testRes.stsUsed).toBe(true);
  });
});
