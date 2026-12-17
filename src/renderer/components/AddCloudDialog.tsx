import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Grid } from "@astryxdesign/core/Grid";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import type { CloudConfig } from "@shared/dji";
import { useEffect, useState } from "react";

interface AddCloudDialogProps {
  isOpen: boolean;
  editingCloud?: CloudConfig | null;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (cloud: Omit<CloudConfig, "id">, editingId?: string) => void;
}

const DEFAULT_BROKER = "wss://broker.emqx.io:8084/mqtt";

export const AddCloudDialog = ({
  isOpen,
  editingCloud = null,
  onOpenChange,
  onSave,
}: AddCloudDialogProps) => {
  const [name, setName] = useState("");
  const [brokerUrl, setBrokerUrl] = useState(DEFAULT_BROKER);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [mediaBaseUrl, setMediaBaseUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isEditing = editingCloud != null;

  useEffect(() => {
    if (!isOpen) return;
    if (editingCloud) {
      setName(editingCloud.name);
      setBrokerUrl(editingCloud.brokerUrl);
      setUsername(editingCloud.username ?? "");
      setPassword(editingCloud.password ?? "");
      setMediaBaseUrl(editingCloud.mediaBaseUrl ?? "");
    } else {
      setName("");
      setBrokerUrl(DEFAULT_BROKER);
      setUsername("");
      setPassword("");
      setMediaBaseUrl("");
    }
    setError(null);
  }, [isOpen, editingCloud]);

  const handleOpenChange = (next: boolean) => {
    if (!next) setError(null);
    onOpenChange(next);
  };

  const handleSave = () => {
    const trimmedName = name.trim();
    const trimmedBroker = brokerUrl.trim();
    if (!trimmedName || !trimmedBroker) {
      setError("请填写云平台名称与 Broker 地址");
      return;
    }
    if (!/^(mqtts?|wss?):\/\//i.test(trimmedBroker)) {
      setError("Broker 地址需以 mqtt:// mqtts:// ws:// 或 wss:// 开头");
      return;
    }
    const trimmedMediaBase = mediaBaseUrl.trim();
    if (trimmedMediaBase && !/^https?:\/\//i.test(trimmedMediaBase)) {
      setError("MinIO 公网访问地址需以 http:// 或 https:// 开头");
      return;
    }
    onSave(
      {
        name: trimmedName,
        brokerUrl: trimmedBroker,
        username: username.trim() || undefined,
        password: password.trim() || undefined,
        mediaBaseUrl: trimmedMediaBase || undefined,
      },
      editingCloud?.id,
    );
  };

  return (
    <Dialog isOpen={isOpen} onOpenChange={handleOpenChange} width={480} purpose="form">
      <Layout
        header={
          <DialogHeader
            title={isEditing ? "编辑 DJI Cloud 配置" : "新增 DJI Cloud MQTT 服务"}
            subtitle={
              isEditing
                ? "修改后若为当前连接，将自动以新配置重新建立 MQTT 5.0 会话"
                : "以 MQTT 5.0 协议接入并自动订阅机场遥测与状态主题"
            }
            onOpenChange={handleOpenChange}
          />
        }
        content={
          <LayoutContent>
            <VStack gap={4}>
              <TextInput
                label="云平台名称"
                value={name}
                onChange={(val) => {
                  setName(val);
                  setError(null);
                }}
                placeholder="例如: 华南区无人机云平台"
                isRequired
                width="100%"
              />

              <TextInput
                label="MQTT Broker 地址"
                description="支持 mqtt://、mqtts://、ws:// 与 wss://"
                value={brokerUrl}
                onChange={(val) => {
                  setBrokerUrl(val);
                  setError(null);
                }}
                placeholder="mqtt://192.168.1.100:1883"
                isRequired
                width="100%"
              />

              <Grid columns={2} gap={3} width="100%">
                <TextInput
                  label="用户名"
                  value={username}
                  onChange={setUsername}
                  placeholder="可选"
                  isOptional
                  width="100%"
                />
                <TextInput
                  label="密码"
                  type="password"
                  value={password}
                  onChange={setPassword}
                  placeholder="可选"
                  isOptional
                  width="100%"
                />
              </Grid>

              <TextInput
                label="MinIO 媒体公网地址"
                description="留空时自动从机场上传回执识别；若上传走内网而查看需走公网域名，可在此填写覆盖前缀（如 https://minio.example.com/bucket）"
                value={mediaBaseUrl}
                onChange={(val) => {
                  setMediaBaseUrl(val);
                  setError(null);
                }}
                placeholder="可选，例如: https://minio.example.com:9000/dji-media"
                isOptional
                width="100%"
              />

              {error && <Banner status="error" title={error} />}

              <Text type="supporting" color="secondary">
                将自动订阅{" "}
                <Text type="code" color="primary">
                  thing/product/+/state
                </Text>
                、
                <Text type="code" color="primary">
                  osd
                </Text>{" "}
                与{" "}
                <Text type="code" color="primary">
                  sys/product/+/status
                </Text>
                。
              </Text>
            </VStack>
          </LayoutContent>
        }
        footer={
          <LayoutFooter hasDivider>
            <HStack justify="end" gap={2}>
              <Button label="取消" variant="secondary" onClick={() => handleOpenChange(false)} />
              <Button
                label={isEditing ? "保存更改" : "保存并连接"}
                variant="primary"
                onClick={handleSave}
              />
            </HStack>
          </LayoutFooter>
        }
      />
    </Dialog>
  );
};
