import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { CodeBlock } from "@astryxdesign/core/CodeBlock";
import { Divider } from "@astryxdesign/core/Divider";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import {
  DOCK_PROFILES,
  type MonitoredDock,
  type PacketEntry,
  parsePayloadForProfile,
} from "@shared/protocol";
import { CircleCheck, Code as CodeIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface PayloadInspectorCardProps {
  dock: MonitoredDock;
  packets: PacketEntry[];
  activeCommandPayload: string;
}

type InspectorChannel = "command" | "telemetry" | "all";
type InspectorViewMode = "parsed" | "raw";

function formatTime(ts: number): string {
  if (!ts) return "--";
  const d = new Date(ts);
  return `${d.toTimeString().split(" ")[0]}.${String(d.getMilliseconds()).padStart(3, "0")}`;
}

function commandCorrelationFromPayload(input: string): { tid?: string; bid?: string } {
  try {
    const parsed = JSON.parse(input) as Record<string, unknown>;
    return {
      tid: typeof parsed.tid === "string" && parsed.tid.length > 0 ? parsed.tid : undefined,
      bid: typeof parsed.bid === "string" && parsed.bid.length > 0 ? parsed.bid : undefined,
    };
  } catch {
    return {};
  }
}

function shortTopicSuffix(topic: string): string {
  const parts = topic.split("/");
  return parts.slice(3).join("/") || topic;
}

export const PayloadInspectorCard = ({
  dock,
  packets,
  activeCommandPayload,
}: PayloadInspectorCardProps) => {
  const profile = dock.generation ? DOCK_PROFILES[dock.generation] : null;
  const [inspectorChannel, setInspectorChannel] = useState<InspectorChannel>("command");
  const [inspectorViewMode, setInspectorViewMode] = useState<InspectorViewMode>("parsed");
  const [selectedPacketId, setSelectedPacketId] = useState<string | null>(null);

  const aircraftSn = dock.sub_device?.device_sn ?? dock.aircraft?.sn ?? "--";

  const historySnSet = useMemo(() => {
    return new Set(
      [dock.sn, dock.gatewaySn, dock.sub_device?.device_sn, dock.aircraft?.sn]
        .filter((sn): sn is string => Boolean(sn))
        .map((sn) => sn.toLowerCase()),
    );
  }, [dock.aircraft?.sn, dock.gatewaySn, dock.sn, dock.sub_device?.device_sn]);

  const commandCorrelation = useMemo(
    () => commandCorrelationFromPayload(activeCommandPayload),
    [activeCommandPayload],
  );

  const devicePackets = useMemo(
    () =>
      packets.filter((entry) => {
        const sn = entry.parsedTopic.sn?.toLowerCase();
        return sn != null && historySnSet.has(sn);
      }),
    [historySnSet, packets],
  );

  const filteredPackets = useMemo(() => {
    if (inspectorChannel === "all") return devicePackets;
    if (inspectorChannel === "telemetry") {
      return devicePackets.filter((e) => {
        const ch = e.parsedTopic.channel;
        return ch === "osd" || ch === "state" || ch === "drc_up";
      });
    }
    const { tid, bid } = commandCorrelation;
    const replyOrEvent = devicePackets.filter((e) => {
      const ch = e.parsedTopic.channel;
      return (
        ch === "services_reply" ||
        ch === "events" ||
        ch === "requests" ||
        ch === "status" ||
        ch === "state_reply"
      );
    });
    if (!tid && !bid) return replyOrEvent;
    const matched = replyOrEvent.filter((e) => {
      if (tid && e.tid === tid) return true;
      if (bid && e.bid === bid) return true;
      return false;
    });
    return matched.length > 0 ? matched : replyOrEvent;
  }, [commandCorrelation, devicePackets, inspectorChannel]);

  useEffect(() => {
    if (filteredPackets.length === 0) {
      setSelectedPacketId(null);
      return;
    }
    const stillExists =
      selectedPacketId != null && filteredPackets.some((e) => String(e.id) === selectedPacketId);
    if (!stillExists) {
      setSelectedPacketId(String(filteredPackets[0]!.id));
    }
  }, [filteredPackets, selectedPacketId]);

  const inspectedPacket = useMemo(
    () =>
      filteredPackets.find((e) => String(e.id) === selectedPacketId) ?? filteredPackets[0] ?? null,
    [filteredPackets, selectedPacketId],
  );

  const inspectedJson = useMemo(() => {
    if (!inspectedPacket) return null;
    try {
      const parsed = JSON.parse(inspectedPacket.payload);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  }, [inspectedPacket]);

  const inspectedPrettyJson = useMemo(() => {
    if (!inspectedPacket) return "";
    return inspectedJson ? JSON.stringify(inspectedJson, null, 2) : inspectedPacket.payload;
  }, [inspectedJson, inspectedPacket]);

  const inspectedParsedRows = useMemo(() => {
    if (!inspectedJson || !profile) return [];
    return parsePayloadForProfile(profile, inspectedJson);
  }, [inspectedJson, profile]);

  const packetOptions = useMemo(
    () =>
      filteredPackets.slice(0, 25).map((entry) => {
        const suffix = shortTopicSuffix(entry.topic);
        const methodTag = entry.method ? ` · ${entry.method}` : "";
        return {
          value: String(entry.id),
          label: `${formatTime(entry.timestamp)} · ${suffix}${methodTag}`,
          description: entry.topic,
        };
      }),
    [filteredPackets],
  );

  return (
    <Card padding={4} elevation="none">
      <VStack gap={3} height="100%" justify="between">
        <VStack gap={3}>
          <HStack justify="between" align="center" wrap="wrap" gap={2}>
            <HStack align="center" gap={2}>
              <Icon icon={CodeIcon} size="sm" color="success" />
              <Heading level={5}>实时 Payload Inspector</Heading>
              <Badge variant="neutral" label={`${filteredPackets.length} 条`} />
            </HStack>

            <SegmentedControl
              size="sm"
              label="解析模式"
              value={inspectorViewMode}
              onChange={(v) => setInspectorViewMode(v as InspectorViewMode)}
            >
              <SegmentedControlItem value="parsed" label="机型解析" />
              <SegmentedControlItem value="raw" label="JSON" />
            </SegmentedControl>
          </HStack>
          <Divider />

          <HStack justify="between" align="center" wrap="wrap" gap={2}>
            <SegmentedControl
              size="sm"
              label="报文频道"
              value={inspectorChannel}
              onChange={(v) => setInspectorChannel(v as InspectorChannel)}
            >
              <SegmentedControlItem value="command" label="指令/事件" />
              <SegmentedControlItem value="telemetry" label="遥测流" />
              <SegmentedControlItem value="all" label="全部" />
            </SegmentedControl>

            {filteredPackets.length > 0 && (
              <Selector
                label="选择报文"
                isLabelHidden
                size="sm"
                variant="secondary"
                width={250}
                options={packetOptions}
                value={inspectedPacket ? String(inspectedPacket.id) : undefined}
                onChange={(val) => {
                  if (val) setSelectedPacketId(val);
                }}
              />
            )}
          </HStack>

          {inspectedPacket ? (
            <VStack gap={2}>
              <Card variant="muted" padding={2} elevation="none">
                <HStack justify="between" align="center" wrap="wrap" gap={2}>
                  <Text type="code" color="primary">
                    {inspectedPacket.topic}
                  </Text>
                  <HStack align="center" gap={1.5}>
                    {inspectedPacket.result != null && (
                      <Badge
                        variant={inspectedPacket.result === 0 ? "success" : "error"}
                        label={`result: ${inspectedPacket.result}`}
                      />
                    )}
                    <Text type="supporting" color="secondary" hasTabularNumbers>
                      {formatTime(inspectedPacket.timestamp)}
                    </Text>
                  </HStack>
                </HStack>
              </Card>

              {inspectorViewMode === "parsed" && profile && inspectedParsedRows.length > 0 ? (
                <Card padding={3} elevation="none">
                  <VStack gap={1.5} height={240} isScrollable>
                    {inspectedParsedRows.map((row) => (
                      <HStack key={row.key} justify="between" align="center" gap={3}>
                        <VStack gap={0}>
                          <Text type="supporting" weight="medium">
                            {row.label}
                          </Text>
                          <Text type="code" color="secondary">
                            {row.key}
                          </Text>
                        </VStack>
                        <Text type="code" weight="semibold" hasTabularNumbers>
                          {row.value}
                        </Text>
                      </HStack>
                    ))}
                  </VStack>
                </Card>
              ) : (
                <CodeBlock
                  code={inspectedPrettyJson}
                  language="json"
                  title={profile ? `${profile.shortName} 原始报文` : "原始 JSON 报文"}
                  width="100%"
                  maxHeight={260}
                  hasCopyButton
                />
              )}
            </VStack>
          ) : (
            <Card variant="muted" padding={6} elevation="none">
              <VStack align="center" justify="center" gap={1} minHeight={180}>
                <Text type="supporting" color="secondary">
                  {inspectorChannel === "command"
                    ? "等待指令响应或设备事件报文（可切换「遥测流」查看实时 OSD/State 解析）"
                    : "暂未收到该机场的 MQTT 报文..."}
                </Text>
                {commandCorrelation.tid && inspectorChannel === "command" && (
                  <Text type="code" color="secondary">
                    tid: {commandCorrelation.tid} / bid: {commandCorrelation.bid ?? "--"}
                  </Text>
                )}
              </VStack>
            </Card>
          )}
        </VStack>

        <HStack align="center" gap={1.5}>
          <Icon icon={CircleCheck} size="xsm" color="success" />
          <Text type="supporting" color="secondary">
            MQTT 5.0 · 缓冲 {packets.length} 条 / 本机 {devicePackets.length} 条（{dock.sn}
            {dock.gatewaySn !== dock.sn ? ` via ${dock.gatewaySn}` : ""}
            {aircraftSn !== "--" ? ` + ${aircraftSn}` : ""}）
          </Text>
        </HStack>
      </VStack>
    </Card>
  );
};
