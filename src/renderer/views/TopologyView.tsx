import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Text } from "@astryxdesign/core/Text";
import {
  DOCK_PROFILES,
  type GatewayNode,
  type MonitoredDock,
  type SubDeviceNode,
} from "@shared/protocol";
import {
  ArrowRight,
  BatteryCharging,
  Cloud,
  Cpu,
  Network,
  Plane,
  Radio,
  Warehouse,
} from "lucide-react";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useCloudStore } from "@/stores/cloudStore";
import { useDeviceStore } from "@/stores/deviceStore";
import { OFFLINE_REPLAY_CLOUD_ID, useReplayStore } from "@/stores/replayStore";

const EMPTY_GATEWAYS: Record<string, GatewayNode> = {};
const EMPTY_DOCKS: Record<string, MonitoredDock> = {};

const RELATION_LABEL: Record<number, string> = {
  1: "代理上云",
  2: "仅关联",
  3: "仅上报",
};

function domainMeta(domain: string) {
  switch (domain) {
    case "9":
      return { label: "机场 (Dock 4)", icon: Warehouse, color: "accent" as const };
    case "3":
      return { label: "机场网关", icon: Warehouse, color: "accent" as const };
    case "0":
      return { label: "飞行器", icon: Plane, color: "success" as const };
    case "6":
      return { label: "中继模块", icon: Radio, color: "warning" as const };
    case "7":
      return { label: "DJI Power 电源", icon: BatteryCharging, color: "accent" as const };
    case "8":
      return { label: "O4 地面站网关", icon: Cpu, color: "accent" as const };
    default:
      return {
        label: `子设备 (domain=${domain || "?"})`,
        icon: Network,
        color: "secondary" as const,
      };
  }
}

function formatClock(ts: number): string {
  if (!ts) return "--";
  return new Date(ts).toTimeString().split(" ")[0] ?? "--";
}

export const TopologyView = () => {
  const navigate = useNavigate();
  const clouds = useCloudStore((s) => s.clouds);
  const activeCloudId = useCloudStore((s) => s.activeCloudId);
  const mqttStatus = useCloudStore((s) => s.mqttStatus);
  const hasReplaySession = useReplayStore((s) => s.records.length > 0);
  const effectiveCloudId = hasReplaySession
    ? OFFLINE_REPLAY_CLOUD_ID
    : (activeCloudId ?? OFFLINE_REPLAY_CLOUD_ID);

  const gatewaysMap = useDeviceStore((s) => s.gatewaysByCloud[effectiveCloudId] ?? EMPTY_GATEWAYS);
  const docksMap = useDeviceStore((s) => s.docksByCloud[effectiveCloudId] ?? EMPTY_DOCKS);

  const activeCloud = useMemo(
    () => clouds.find((c) => c.id === activeCloudId) ?? null,
    [activeCloudId, clouds],
  );

  // 合并来自 update_topo 的显式网关节点，以及仅通过 osd/state 发现的机场节点
  const treeNodes = useMemo(() => {
    const result: GatewayNode[] = Object.values(gatewaysMap);
    const coveredDockSns = new Set<string>();

    for (const gw of result) {
      coveredDockSns.add(gw.sn);
      for (const sub of Object.values(gw.subDevices)) {
        coveredDockSns.add(sub.sn);
      }
    }

    for (const dock of Object.values(docksMap)) {
      if (coveredDockSns.has(dock.sn)) continue;
      const isExternal = dock.gatewaySn !== dock.sn;
      const subs: Record<string, SubDeviceNode> = {};
      if (isExternal) {
        subs[dock.sn] = {
          sn: dock.sn,
          domain: "9",
          type: 131,
          subType: 0,
          modelKey: "9-131-0",
          index: null,
          relation: 1,
          thingVersion: null,
          online: true,
          lastSeen: dock.lastReport,
        };
      }
      if (dock.sub_device?.device_sn) {
        subs[dock.sub_device.device_sn] = {
          sn: dock.sub_device.device_sn,
          domain: "0",
          type: null,
          subType: null,
          modelKey: dock.sub_device.device_model_key ?? null,
          index: null,
          relation: 1,
          thingVersion: null,
          online: dock.sub_device.device_online_status !== 0,
          lastSeen: dock.lastReport,
        };
      }
      result.push({
        sn: dock.gatewaySn,
        domain: isExternal ? "8" : "3",
        type: isExternal ? 135 : null,
        subType: 0,
        modelKey: isExternal
          ? "8-135-0"
          : dock.generation
            ? DOCK_PROFILES[dock.generation].modelKey
            : null,
        generation: dock.generation,
        isExternalGroundStation: isExternal,
        thingVersion: null,
        subDevices: subs,
        lastSeen: dock.lastReport,
      });
    }

    return result.sort((a, b) => a.sn.localeCompare(b.sn));
  }, [docksMap, gatewaysMap]);

  const totalSubDevices = useMemo(
    () => treeNodes.reduce((acc, gw) => acc + Object.keys(gw.subDevices).length, 0),
    [treeNodes],
  );

  return (
    <VStack gap={4}>
      {/* 根节点：Cloud Broker */}
      <Card padding={4} elevation="none">
        <HStack justify="between" align="center" wrap="wrap" gap={3}>
          <HStack align="center" gap={3}>
            <Card variant="blue" padding={2} elevation="none">
              <Icon icon={Cloud} size="md" color="blue" />
            </Card>
            <VStack gap={0.5}>
              <HStack align="center" gap={2}>
                <Heading level={4}>
                  {hasReplaySession
                    ? "离线回放拓扑视图"
                    : activeCloud
                      ? activeCloud.name
                      : "设备拓扑视图"}
                </Heading>
                <Badge variant="info" label={`${treeNodes.length} 个网关`} />
                <Badge variant="neutral" label={`${totalSubDevices} 个子设备`} />
              </HStack>
              <Text type="supporting" color="secondary">
                {hasReplaySession
                  ? "正在展示离线 .jsonl 回放解析出的设备拓扑树"
                  : activeCloud
                    ? `Broker: ${activeCloud.brokerUrl} · 状态: ${mqttStatus.state}`
                    : "请先连接 DJI Cloud 或在协议实验室导入 .jsonl 回放文件"}
              </Text>
            </VStack>
          </HStack>
        </HStack>
      </Card>

      {/* 网关 → 子设备拓扑树 */}
      {treeNodes.length === 0 ? (
        <Card padding={8} elevation="none">
          <EmptyState
            isCompact
            icon={<Icon icon={Network} size="lg" color="secondary" />}
            title="暂未发现设备拓扑"
            description="等待设备上报 sys/product/{gateway_sn}/status (update_topo) 或遥测报文，或在协议实验室导入 .jsonl 抓包文件进行离线回放。"
          />
        </Card>
      ) : (
        <VStack gap={4}>
          {treeNodes.map((gw) => {
            const profile = gw.generation ? DOCK_PROFILES[gw.generation] : null;
            const subs = Object.values(gw.subDevices);
            const gwDirectDock = docksMap[gw.sn];

            return (
              <Card key={gw.sn} padding={4} elevation="none">
                <VStack gap={3}>
                  {/* 网关行 */}
                  <HStack justify="between" align="center" wrap="wrap" gap={2}>
                    <HStack align="center" gap={2} wrap="wrap">
                      <StatusDot variant="success" label="在线" isPulsing />
                      <Icon
                        icon={gw.isExternalGroundStation ? Cpu : Warehouse}
                        size="sm"
                        color="accent"
                      />
                      <VStack gap={0}>
                        <HStack align="center" gap={2}>
                          <Heading level={5}>
                            {gw.isExternalGroundStation
                              ? "O4 地面站网关"
                              : (gwDirectDock?.name ?? "直连机场网关")}
                          </Heading>
                          <Text type="code" color="secondary">
                            {gw.sn}
                          </Text>
                        </HStack>
                        <Text type="supporting" color="secondary">
                          Topic 网关：{`thing/product/${gw.sn}/services`}
                          {gw.thingVersion ? ` · 物模型 v${gw.thingVersion}` : ""}
                        </Text>
                      </VStack>
                    </HStack>

                    <HStack align="center" gap={2}>
                      {gw.modelKey && <Badge variant="neutral" label={gw.modelKey} />}
                      {profile && <Badge variant="info" label={profile.name} />}
                      {gw.isExternalGroundStation && (
                        <Badge variant="purple" label="主从代理拓扑" />
                      )}
                      {gwDirectDock && (
                        <Button
                          label="进入机场工作台"
                          variant="ghost"
                          size="sm"
                          icon={<Icon icon={ArrowRight} size="xsm" />}
                          onClick={() =>
                            void navigate(`/dock/${encodeURIComponent(gwDirectDock.sn)}`)
                          }
                        />
                      )}
                      <Text type="supporting" color="secondary" hasTabularNumbers>
                        {formatClock(gw.lastSeen)}
                      </Text>
                    </HStack>
                  </HStack>

                  <Divider />

                  {/* 子设备分支 */}
                  {subs.length === 0 ? (
                    <Text type="supporting" color="secondary">
                      当前网关下暂无挂载子设备（sub_devices 为空）。
                    </Text>
                  ) : (
                    <Grid columns={{ minWidth: 260, max: 3 }} gap={3}>
                      {subs.map((sub) => {
                        const meta = domainMeta(sub.domain);
                        const linkedDock = docksMap[sub.sn];
                        return (
                          <Card key={sub.sn} variant="muted" padding={3} elevation="none">
                            <VStack gap={2} height="100%" justify="between">
                              <VStack gap={1.5}>
                                <HStack justify="between" align="center" gap={2}>
                                  <HStack align="center" gap={1.5}>
                                    <Icon icon={meta.icon} size="xsm" color={meta.color} />
                                    <Text weight="semibold">{meta.label}</Text>
                                  </HStack>
                                  <Badge
                                    variant={sub.online ? "success" : "neutral"}
                                    label={sub.online ? "在线" : "离线"}
                                  />
                                </HStack>

                                <Text type="code" color="primary">
                                  {sub.sn}
                                </Text>

                                <HStack align="center" gap={1.5} wrap="wrap">
                                  {sub.modelKey && <Badge variant="neutral" label={sub.modelKey} />}
                                  {sub.index && (
                                    <Badge variant="info" label={`通道 ${sub.index}`} />
                                  )}
                                  {sub.relation != null && RELATION_LABEL[sub.relation] && (
                                    <Badge variant="purple" label={RELATION_LABEL[sub.relation]!} />
                                  )}
                                </HStack>
                              </VStack>

                              {linkedDock && (
                                <HStack justify="end">
                                  <Button
                                    label="打开机场详情"
                                    variant="secondary"
                                    size="sm"
                                    icon={<Icon icon={ArrowRight} size="xsm" />}
                                    onClick={() =>
                                      void navigate(`/dock/${encodeURIComponent(linkedDock.sn)}`)
                                    }
                                  />
                                </HStack>
                              )}
                            </VStack>
                          </Card>
                        );
                      })}
                    </Grid>
                  )}
                </VStack>
              </Card>
            );
          })}
        </VStack>
      )}
    </VStack>
  );
};
