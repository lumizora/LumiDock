import { Badge } from "@astryxdesign/core/Badge";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import type { MqttStatusEvent, OperationResult, WorkMode } from "@shared/ipc";
import {
  buildCommandPayload,
  DOCK_PROFILES,
  type DockCommandDef,
  getCommandDangerLevel,
  type MonitoredDock,
} from "@shared/protocol";
import { Lock, RefreshCw, Send, ShieldAlert } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface CommandWorkbenchCardProps {
  dock: MonitoredDock;
  status: MqttStatusEvent;
  workMode: WorkMode;
  onPublish: (topic: string, payload: string) => Promise<OperationResult>;
  onPayloadChange: (payload: string) => void;
  onUnlockActiveMode: () => void;
}

type CommandEditorMode = "form" | "json";

function initialFieldValues(
  cmd: DockCommandDef,
  ctx: { dockSn: string; relaySn: string | null },
): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  for (const field of cmd.fields) {
    if (field.autoFill === "dockSn") {
      out[field.key] = ctx.dockSn;
    } else if (field.autoFill === "relaySn") {
      out[field.key] = ctx.relaySn ?? "";
    } else {
      out[field.key] = field.defaultValue;
    }
  }
  return out;
}

export const CommandWorkbenchCard = ({
  dock,
  status,
  workMode,
  onPublish,
  onPayloadChange,
  onUnlockActiveMode,
}: CommandWorkbenchCardProps) => {
  const profile = dock.generation ? DOCK_PROFILES[dock.generation] : null;
  const commands = profile?.commands ?? [];

  const [selectedMethod, setSelectedMethod] = useState<string>(commands[0]?.method ?? "cover_open");
  const [fieldValues, setFieldValues] = useState<Record<string, string | number>>({});
  const [editorMode, setEditorMode] = useState<CommandEditorMode>("form");
  const [payload, setPayload] = useState<string>("");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [dangerDialogOpen, setDangerDialogOpen] = useState(false);
  const [confirmSnInput, setConfirmSnInput] = useState("");

  const activeCommand = useMemo(
    () => commands.find((c) => c.method === selectedMethod) ?? commands[0] ?? null,
    [commands, selectedMethod],
  );

  useEffect(() => {
    if (!activeCommand) {
      setFieldValues({});
      setPayload("");
      onPayloadChange("");
      return;
    }
    const nextVals = initialFieldValues(activeCommand, {
      dockSn: dock.sn,
      relaySn: dock.relaySn,
    });
    const nextPayload = buildCommandPayload(activeCommand, nextVals, {
      dockSn: dock.sn,
      gatewaySn: dock.gatewaySn,
      relaySn: dock.relaySn,
    });
    setFieldValues(nextVals);
    setPayload(nextPayload);
    onPayloadChange(nextPayload);
  }, [activeCommand, dock.gatewaySn, dock.relaySn, dock.sn, onPayloadChange]);

  const updateFieldValue = (key: string, value: string | number) => {
    if (!activeCommand) return;
    const nextVals = { ...fieldValues, [key]: value };
    const nextPayload = buildCommandPayload(activeCommand, nextVals, {
      dockSn: dock.sn,
      gatewaySn: dock.gatewaySn,
      relaySn: dock.relaySn,
    });
    setFieldValues(nextVals);
    setPayload(nextPayload);
    onPayloadChange(nextPayload);
  };

  const regeneratePayloadTid = () => {
    if (!activeCommand) return;
    const nextPayload = buildCommandPayload(activeCommand, fieldValues, {
      dockSn: dock.sn,
      gatewaySn: dock.gatewaySn,
      relaySn: dock.relaySn,
    });
    setPayload(nextPayload);
    onPayloadChange(nextPayload);
  };

  const topic = `thing/product/${dock.gatewaySn}/services`;
  const connected = status.state === "connected";
  const isObserver = workMode === "observer";
  const dangerLevel = activeCommand ? getCommandDangerLevel(activeCommand.method) : "safe";
  const snSuffix = dock.sn.slice(-4).toUpperCase();

  const commandOptions = useMemo(
    () =>
      commands.map((cmd) => ({
        value: cmd.method,
        label: `${cmd.label} (${cmd.method})`,
        description: `${cmd.category}${cmd.fields.length > 0 ? ` · ${cmd.fields.length} 个参数` : " · 无参数"}`,
      })),
    [commands],
  );

  const executePublish = async () => {
    try {
      JSON.parse(payload);
    } catch (err) {
      setFeedback({
        ok: false,
        text: `JSON 格式错误：${err instanceof Error ? err.message : String(err)}`,
      });
      return;
    }
    const res = await onPublish(topic, payload);
    if (res.ok) {
      setFeedback({
        ok: true,
        text: `已下发至 ${topic}（${profile?.shortName ?? ""}）`,
      });
    } else {
      setFeedback({ ok: false, text: res.error ?? "发送失败" });
    }
  };

  const handleSendClick = () => {
    if (dangerLevel === "danger") {
      setConfirmSnInput("");
      setDangerDialogOpen(true);
      return;
    }
    void executePublish();
  };

  return (
    <>
      <Card padding={4} elevation="none">
        <VStack gap={3} height="100%" justify="between">
          <VStack gap={3}>
            <HStack justify="between" align="center" wrap="wrap" gap={2}>
              <HStack align="center" gap={2}>
                <Icon icon={Send} size="sm" color="accent" />
                <Heading level={5}>DJI 指令下发</Heading>
                {profile && <Badge variant="info" label={`${profile.shortName} 协议`} />}
                {dangerLevel === "danger" && <Badge variant="error" label="高危指令" />}
              </HStack>
              <HStack align="center" gap={1.5}>
                <SegmentedControl
                  size="sm"
                  label="编辑视图"
                  value={editorMode}
                  onChange={(v) => setEditorMode(v as CommandEditorMode)}
                >
                  <SegmentedControlItem value="form" label="参数表单" />
                  <SegmentedControlItem value="json" label="JSON" />
                </SegmentedControl>
                <IconButton
                  label="刷新 tid"
                  tooltip="重新生成 tid 与 timestamp"
                  variant="ghost"
                  size="sm"
                  isDisabled={!profile}
                  icon={<Icon icon={RefreshCw} size="xsm" />}
                  onClick={regeneratePayloadTid}
                />
              </HStack>
            </HStack>
            <Divider />

            {isObserver && (
              <Banner
                status="info"
                title="当前处于只读观测模式（Safe Observer）"
                description="顶部安全锁已开启，主进程会拦截所有下行报文发布，防止误影响真机或线上业务。"
                endContent={
                  <Button
                    label="切换为主动调试"
                    variant="secondary"
                    size="sm"
                    icon={<Icon icon={Lock} size="xsm" />}
                    onClick={onUnlockActiveMode}
                  />
                }
              />
            )}

            {!profile ? (
              <Banner
                status="warning"
                title="尚未识别机场机型（仅支持 Dock 2 / Dock 3 / Dock 4）"
                description="不同代际机场的指令集、网关 Topic 与参数结构存在差异（如 Dock 4 需经 O4 地面站转发并携带 device_sn）。请在顶部手动选择当前机场机型后再下发指令。"
              />
            ) : (
              <>
                <Selector
                  label={`选择 ${profile.shortName} 服务指令 (${commands.length} 项)`}
                  size="sm"
                  variant="secondary"
                  width="100%"
                  options={commandOptions}
                  value={activeCommand?.method}
                  onChange={(val) => {
                    if (val) {
                      setSelectedMethod(val);
                      setFeedback(null);
                    }
                  }}
                />

                {editorMode === "form" ? (
                  <Card variant="muted" padding={3} elevation="none">
                    {activeCommand && activeCommand.fields.length > 0 ? (
                      <Grid columns={{ minWidth: 180, max: 2 }} gap={2}>
                        {activeCommand.fields.map((field) => {
                          const currentVal = fieldValues[field.key] ?? field.defaultValue;
                          if (field.type === "select" && field.options) {
                            return (
                              <Selector
                                key={field.key}
                                label={field.label}
                                size="sm"
                                variant="secondary"
                                width="100%"
                                options={field.options}
                                value={String(currentVal)}
                                onChange={(val) => {
                                  if (val != null) {
                                    updateFieldValue(
                                      field.key,
                                      typeof field.defaultValue === "number" ? Number(val) : val,
                                    );
                                  }
                                }}
                              />
                            );
                          }
                          if (field.type === "number") {
                            return (
                              <NumberInput
                                key={field.key}
                                label={field.label}
                                size="sm"
                                width="100%"
                                min={field.min}
                                max={field.max}
                                value={Number(currentVal)}
                                onChange={(val) => updateFieldValue(field.key, val)}
                              />
                            );
                          }
                          return (
                            <TextInput
                              key={field.key}
                              label={field.label}
                              size="sm"
                              width="100%"
                              placeholder={field.placeholder}
                              value={String(currentVal)}
                              onChange={(val) => updateFieldValue(field.key, val)}
                            />
                          );
                        })}
                      </Grid>
                    ) : (
                      <HStack justify="between" align="center">
                        <Text type="supporting" color="secondary">
                          该指令无需额外 data 参数，下发时将仅携带 tid / bid / timestamp / method。
                        </Text>
                        <Badge variant="neutral" label="无参指令" />
                      </HStack>
                    )}
                  </Card>
                ) : (
                  <TextArea
                    label="MQTT Payload Body (JSON)"
                    value={payload}
                    onChange={(next) => {
                      setPayload(next);
                      onPayloadChange(next);
                    }}
                    rows={8}
                    width="100%"
                  />
                )}

                {editorMode === "form" && (
                  <Text type="supporting" color="secondary">
                    即将发送：{activeCommand?.method}
                    {profile.usesExternalGateway
                      ? ` · 经 O4 地面站 (${dock.gatewaySn}) 转发至机场 (${dock.sn})`
                      : ` · 直发机场 (${dock.sn})`}
                  </Text>
                )}
              </>
            )}

            {feedback && (
              <Banner
                status={feedback.ok ? "success" : "error"}
                title={feedback.ok ? "指令已下发" : "下发失败"}
                description={feedback.text}
                isDismissable
                onDismiss={() => setFeedback(null)}
              />
            )}
          </VStack>

          <HStack justify="between" align="center" wrap="wrap" gap={2}>
            <Text type="supporting" color="secondary">
              Topic:{" "}
              <Text type="code" color="primary">
                {topic}
              </Text>
            </Text>
            <Button
              label={dangerLevel === "danger" ? "高危下发（需确认）" : "发送 MQTT 指令"}
              variant={dangerLevel === "danger" ? "destructive" : "primary"}
              size="sm"
              isDisabled={!connected || !profile || isObserver}
              icon={<Icon icon={dangerLevel === "danger" ? ShieldAlert : Send} size="xsm" />}
              onClick={handleSendClick}
            />
          </HStack>
        </VStack>
      </Card>

      <Dialog
        isOpen={dangerDialogOpen}
        onOpenChange={(open) => {
          setDangerDialogOpen(open);
          if (!open) setConfirmSnInput("");
        }}
        width={440}
        purpose="form"
      >
        <DialogHeader
          title={`高危指令确认：${activeCommand?.label ?? ""}`}
          subtitle={`方法 ${activeCommand?.method ?? ""} 可能直接影响真机安全或中断任务`}
          onOpenChange={setDangerDialogOpen}
        />
        <VStack gap={3} padding={4}>
          <Banner
            status="error"
            title="二次核对机场 SN"
            description={`请输入目标机场 SN 后四位（${snSuffix}）以确认向 ${topic} 发送此指令。`}
          />
          <TextInput
            label={`输入 SN 后四位（${snSuffix}）`}
            value={confirmSnInput}
            onChange={setConfirmSnInput}
            placeholder={snSuffix}
            width="100%"
          />
          <HStack justify="end" gap={2} paddingBlockStart={1}>
            <Button
              label="取消"
              variant="secondary"
              size="sm"
              onClick={() => setDangerDialogOpen(false)}
            />
            <Button
              label="确认发送高危指令"
              variant="destructive"
              size="sm"
              isDisabled={confirmSnInput.trim().toUpperCase() !== snSuffix}
              onClick={() => {
                setDangerDialogOpen(false);
                void executePublish();
              }}
            />
          </HStack>
        </VStack>
      </Dialog>
    </>
  );
};
