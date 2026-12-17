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
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Selector } from "@astryxdesign/core/Selector";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Switch } from "@astryxdesign/core/Switch";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import type { DockGeneration, MqttStatusEvent, OperationResult, WorkMode } from "@shared/ipc";
import {
  buildCommandPayload,
  COMMAND_DESCRIPTIONS,
  DOCK_PROFILES,
  type DockCommandDef,
  getCommandDangerLevel,
  getModuleCommandsForGeneration,
  isAsyncCommand,
} from "@shared/protocol";
import { Lock, RefreshCw, Send, ShieldAlert } from "lucide-react";
import { lazy, memo, Suspense, useMemo, useState } from "react";

const JsonCodeEditor = lazy(() => import("@/components/JsonCodeEditor"));

export interface SentCommandRecord {
  tid: string;
  bid: string;
  method: string;
  label: string;
  isAsync: boolean;
  topic: string;
  sentAt: number;
  requestPayload: string;
}

interface CommandWorkbenchCardProps {
  dockSn: string;
  dockGeneration: DockGeneration | null;
  gatewaySn: string;
  relaySn: string | null;
  status: MqttStatusEvent;
  workMode: WorkMode;
  onPublish: (topic: string, payload: string) => Promise<OperationResult>;
  onCommandSent: (record: SentCommandRecord) => void;
  onUnlockActiveMode: () => void;
}

function initialFieldValues(
  cmd: DockCommandDef,
  ctx: { dockSn: string; relaySn: string | null },
): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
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

export const CommandWorkbenchCard = memo(
  ({
    dockSn,
    dockGeneration,
    gatewaySn,
    relaySn,
    status,
    workMode,
    onPublish,
    onCommandSent,
    onUnlockActiveMode,
  }: CommandWorkbenchCardProps) => {
    const profile = dockGeneration ? DOCK_PROFILES[dockGeneration] : null;
    const moduleGroups = useMemo(
      () => (dockGeneration ? getModuleCommandsForGeneration(dockGeneration) : []),
      [dockGeneration],
    );
    const [selectedModule, setSelectedModule] = useState<string>("cmd");

    const commands = useMemo(() => {
      if (selectedModule === "all") {
        return moduleGroups.flatMap((g) => g.commands);
      }
      return (
        moduleGroups.find((g) => g.id === selectedModule)?.commands ??
        moduleGroups[0]?.commands ??
        []
      );
    }, [moduleGroups, selectedModule]);

    const [selectedMethod, setSelectedMethod] = useState<string>(
      commands[0]?.method ?? "cover_open",
    );

    const [customJsonMode, setCustomJsonMode] = useState(false);

    const [errorText, setErrorText] = useState<string | null>(null);
    const [dangerDialogOpen, setDangerDialogOpen] = useState(false);
    const [confirmSnInput, setConfirmSnInput] = useState("");

    const moduleOptions = useMemo(() => {
      const total = moduleGroups.reduce((acc, g) => acc + g.commands.length, 0);
      return [
        ...moduleGroups.map((g) => ({
          value: g.id,
          label: `${g.label} (${g.commands.length})`,
        })),
        { value: "all", label: `全部模块 (${total})` },
      ];
    }, [moduleGroups]);

    const activeCommand = useMemo(
      () => commands.find((c) => c.method === selectedMethod) ?? commands[0] ?? null,
      [commands, selectedMethod],
    );

    const draftKey = JSON.stringify([
      dockGeneration,
      dockSn,
      gatewaySn,
      relaySn,
      activeCommand?.method,
    ]);
    const [draft, setDraft] = useState(() => makeDraft());
    function makeDraft() {
      const context = { dockSn, gatewaySn, relaySn };
      const fields = activeCommand ? initialFieldValues(activeCommand, context) : {};
      return {
        key: draftKey,
        fields,
        payload: activeCommand ? buildCommandPayload(activeCommand, fields, context) : "",
      };
    }
    if (draft.key !== draftKey) {
      setDraft(makeDraft());
      setDangerDialogOpen(false);
      setConfirmSnInput("");
    }
    const { fields: fieldValues, payload } = draft;
    const setPayload = (value: string) => setDraft((prev) => ({ ...prev, payload: value }));

    const updateFieldValue = (key: string, value: string | number | boolean) => {
      if (!activeCommand) return;
      const nextVals = { ...fieldValues, [key]: value };
      setDraft({
        key: draftKey,
        fields: nextVals,
        payload: buildCommandPayload(activeCommand, nextVals, { dockSn, gatewaySn, relaySn }),
      });
    };

    const regeneratePayloadTid = () => {
      if (!activeCommand) return;
      setPayload(
        buildCommandPayload(activeCommand, fieldValues, {
          dockSn,
          gatewaySn,
          relaySn,
        }),
      );
    };

    const topic = `thing/product/${gatewaySn}/services`;
    const connected = status.state === "connected";
    const isObserver = workMode === "observer";
    const dangerLevel = activeCommand ? getCommandDangerLevel(activeCommand.method) : "safe";
    const isAsync = activeCommand ? isAsyncCommand(activeCommand.method) : false;
    const snSuffix = dockSn.slice(-4).toUpperCase();
    const commandDesc = activeCommand
      ? (COMMAND_DESCRIPTIONS[activeCommand.method] ??
        `向目标设备下发 ${activeCommand.label}（${activeCommand.method}）控制指令。`)
      : "";

    const commandOptions = useMemo(
      () =>
        commands.map((cmd) => {
          const asyncTag = isAsyncCommand(cmd.method) ? "异步过程" : "即时指令";
          const paramTag = cmd.fields.length > 0 ? `${cmd.fields.length} 个参数` : "无参数";
          return {
            value: cmd.method,
            label: `${cmd.label} (${cmd.method})`,
            description: `${cmd.category} · ${asyncTag} · ${paramTag}`,
          };
        }),
      [commands],
    );

    const executePublish = async () => {
      setErrorText(null);
      let parsed: Record<string, unknown>;
      try {
        const val = JSON.parse(payload);
        if (!val || typeof val !== "object" || Array.isArray(val)) {
          throw new Error("Payload 必须为 JSON 对象");
        }
        parsed = val as Record<string, unknown>;
      } catch (err) {
        setErrorText(`JSON 格式错误：${err instanceof Error ? err.message : String(err)}`);
        return;
      }

      const res = await onPublish(topic, payload);
      if (!res.ok) {
        setErrorText(res.error ?? "发送失败");
        return;
      }

      const sentTid =
        typeof parsed.tid === "string" ? parsed.tid : `tid_${Date.now().toString(36)}`;
      const sentBid =
        typeof parsed.bid === "string" ? parsed.bid : `bid_${Date.now().toString(36)}`;
      const sentMethod =
        typeof parsed.method === "string" ? parsed.method : (activeCommand?.method ?? "unknown");

      onCommandSent({
        tid: sentTid,
        bid: sentBid,
        method: sentMethod,
        label: activeCommand?.label ?? sentMethod,
        isAsync: isAsyncCommand(sentMethod),
        topic,
        sentAt: Date.now(),
        requestPayload: payload,
      });

      // 发送成功后自动生成新 tid，避免连续发送同指令导致 tid 冲突
      regeneratePayloadTid();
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
                  <Heading level={5}>指令下发</Heading>
                  {profile && <Badge variant="info" label={profile.shortName} />}
                  {dangerLevel === "danger" && <Badge variant="error" label="高危" />}
                </HStack>

                <HStack align="center" gap={2}>
                  <Switch
                    label="自定义 JSON"
                    size="sm"
                    isDisabled={!profile}
                    value={customJsonMode}
                    onChange={setCustomJsonMode}
                  />
                  {customJsonMode && (
                    <IconButton
                      label="刷新 tid"
                      variant="ghost"
                      size="sm"
                      isDisabled={!profile}
                      icon={<Icon icon={RefreshCw} size="xsm" />}
                      onClick={regeneratePayloadTid}
                    />
                  )}
                </HStack>
              </HStack>
              <Divider />

              {isObserver && (
                <Banner
                  status="info"
                  title="当前处于只读观测模式"
                  description="顶部安全锁已开启，当前禁止发送任何下行指令，防止误影响真机或线上业务。"
                  endContent={
                    <Button
                      label="解锁调试"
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
                  description="请在顶部指定当前机场机型后再下发指令。"
                />
              ) : (
                <>
                  <HStack gap={2} align="end" width="100%">
                    <VStack width={156}>
                      <Selector
                        label="协议模块"
                        size="sm"
                        variant="secondary"
                        width="100%"
                        options={moduleOptions}
                        value={selectedModule}
                        onChange={(val) => {
                          if (val) {
                            setSelectedModule(val);
                            setErrorText(null);
                          }
                        }}
                      />
                    </VStack>
                    <VStack width="100%">
                      <Selector
                        label={`选择指令（${commands.length} 项）`}
                        size="sm"
                        variant="secondary"
                        width="100%"
                        options={commandOptions}
                        value={activeCommand?.method}
                        onChange={(val) => {
                          if (val) {
                            setSelectedMethod(val);
                            setErrorText(null);
                          }
                        }}
                      />
                    </VStack>
                  </HStack>

                  {customJsonMode ? (
                    <Suspense
                      fallback={
                        <Text type="supporting" color="secondary">
                          正在加载 JSON 编辑器…
                        </Text>
                      }
                    >
                      <JsonCodeEditor
                        value={payload}
                        onChange={setPayload}
                        height={isObserver ? "104px" : "136px"}
                      />
                    </Suspense>
                  ) : (
                    <VStack gap={2}>
                      {/* 官方功能说明与路由摘要 */}
                      <Card variant="muted" padding={3} elevation="none">
                        <VStack gap={1.5}>
                          <HStack justify="between" align="center" gap={2}>
                            <Text weight="semibold">{activeCommand?.label}</Text>
                            <HStack align="center" gap={1.5}>
                              <Badge
                                variant={isAsync ? "info" : "neutral"}
                                label={isAsync ? "异步过程" : "即时指令"}
                              />
                              <Badge
                                variant={activeCommand?.fields.length ? "info" : "neutral"}
                                label={
                                  activeCommand?.fields.length
                                    ? `${activeCommand.fields.length} 个参数`
                                    : "无额外参数"
                                }
                              />
                            </HStack>
                          </HStack>
                          <Text type="supporting" color="secondary">
                            {commandDesc}
                          </Text>
                          {profile.usesExternalGateway && (
                            <Text type="supporting" color="secondary">
                              路由：经 O4 地面站 <Text type="code">{gatewaySn}</Text> 转发至机场{" "}
                              <Text type="code">{dockSn}</Text>
                            </Text>
                          )}
                        </VStack>
                      </Card>

                      {/* 仅当指令包含参数时才渲染参数表单，多参数表单自动内部滚动 */}
                      {activeCommand && activeCommand.fields.length > 0 && (
                        <VStack
                          height={activeCommand.fields.length > 2 ? 124 : undefined}
                          isScrollable={activeCommand.fields.length > 2}
                        >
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
                                        const coerced =
                                          typeof field.defaultValue === "boolean"
                                            ? val === "true"
                                            : typeof field.defaultValue === "number"
                                              ? Number(val)
                                              : val;
                                        updateFieldValue(field.key, coerced);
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
                        </VStack>
                      )}
                    </VStack>
                  )}
                </>
              )}

              {errorText && (
                <Banner
                  status="error"
                  title="指令发送失败"
                  description={errorText}
                  isDismissable
                  onDismiss={() => setErrorText(null)}
                />
              )}
            </VStack>

            <HStack justify="between" align="center" wrap="wrap" gap={2}>
              <Text type="code" color="secondary">
                {topic}
              </Text>
              <Button
                label={dangerLevel === "danger" ? "高危下发（需核对）" : "发送指令"}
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
          <Layout
            header={
              <DialogHeader
                title={`高危指令确认：${activeCommand?.label ?? ""}`}
                subtitle={`方法 ${activeCommand?.method ?? ""} 可能直接影响真机安全或中断任务`}
                onOpenChange={setDangerDialogOpen}
              />
            }
            content={
              <LayoutContent>
                <VStack gap={3}>
                  <Banner
                    status="error"
                    title="二次核对机场 SN"
                    description={`请输入目标机场 SN 后四位（${snSuffix}）以确认发送此指令。`}
                  />
                  <TextInput
                    label={`输入 SN 后四位（${snSuffix}）`}
                    value={confirmSnInput}
                    onChange={setConfirmSnInput}
                    placeholder={snSuffix}
                    width="100%"
                  />
                </VStack>
              </LayoutContent>
            }
            footer={
              <LayoutFooter hasDivider>
                <HStack justify="end" gap={2}>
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
              </LayoutFooter>
            }
          />
        </Dialog>
      </>
    );
  },
);
