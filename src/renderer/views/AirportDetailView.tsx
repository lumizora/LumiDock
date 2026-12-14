import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Selector } from "@astryxdesign/core/Selector";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import {
  DOCK_GENERATION_OPTIONS,
  DOCK_PROFILES,
  type DockGeneration,
  MODE_DETAIL_MAP,
  modeBadge,
} from "@shared/protocol";
import { ArrowLeft, Pencil, RadioTower, Warehouse } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CommandWorkbenchCard } from "@/features/dock-detail/CommandWorkbenchCard";
import { DockTelemetryCards } from "@/features/dock-detail/DockTelemetryCards";
import { PayloadInspectorCard } from "@/features/dock-detail/PayloadInspectorCard";
import { useCloudStore } from "@/stores/cloudStore";
import { useDeviceStore } from "@/stores/deviceStore";
import { usePacketStore } from "@/stores/packetStore";

const EMPTY_PACKETS: never[] = [];

function formatTime(ts: number): string {
  if (!ts) return "--";
  const d = new Date(ts);
  return `${d.toTimeString().split(" ")[0]}.${String(d.getMilliseconds()).padStart(3, "0")}`;
}

export const AirportDetailView = () => {
  const { sn = "" } = useParams<{ sn: string }>();
  const navigate = useNavigate();

  const activeCloudId = useCloudStore((s) => s.activeCloudId);
  const status = useCloudStore((s) => s.mqttStatus);
  const workMode = useCloudStore((s) => s.workMode);
  const setWorkMode = useCloudStore((s) => s.setWorkMode);
  const publishCommand = useCloudStore((s) => s.publishCommand);

  const dock = useDeviceStore((s) =>
    activeCloudId ? (s.docksByCloud[activeCloudId]?.[sn] ?? null) : null,
  );
  const renameDock = useDeviceStore((s) => s.renameDock);
  const setDockGeneration = useDeviceStore((s) => s.setDockGeneration);

  const packets = usePacketStore((s) =>
    activeCloudId ? (s.packetsByCloud[activeCloudId] ?? EMPTY_PACKETS) : EMPTY_PACKETS,
  );

  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(dock?.name ?? sn);
  const [activeCommandPayload, setActiveCommandPayload] = useState("");

  useEffect(() => {
    if (dock) setNameInput(dock.name);
  }, [dock?.name, dock]);

  if (!dock) {
    return (
      <Card padding={8} elevation="none">
        <EmptyState
          isCompact
          icon={<Icon icon={Warehouse} size="lg" color="secondary" />}
          title="未找到该机场设备"
          description={`序列号 ${sn || "--"} 暂未在当前 Cloud 中上报，可能已切换服务或尚未上线。`}
          actions={
            <Button
              label="返回机场列表"
              variant="primary"
              size="sm"
              icon={<Icon icon={ArrowLeft} size="xsm" />}
              onClick={() => navigate("/")}
            />
          }
        />
      </Card>
    );
  }

  const profile = dock.generation ? DOCK_PROFILES[dock.generation] : null;
  const profileMode = profile?.modeMap[dock.mode_code];
  const fallbackMode = modeBadge(dock.mode_code);
  const modeVariant = profileMode?.variant ?? fallbackMode.variant;
  const modeDetailText =
    profileMode?.detail ?? MODE_DETAIL_MAP[dock.mode_code] ?? `UNKNOWN (${dock.mode_code})`;

  const commitName = () => {
    const trimmed = nameInput.trim();
    if (trimmed.length > 0 && trimmed !== dock.name) {
      renameDock(dock.sn, trimmed);
    } else {
      setNameInput(dock.name);
    }
    setEditingName(false);
  };

  const openDrcStation = () => {
    void window.commands.openDrcStation({
      dockSn: dock.sn,
      dockName: dock.name,
      aircraftSn: dock.sub_device?.device_sn ?? dock.aircraft?.sn ?? undefined,
    });
  };

  return (
    <VStack gap={4}>
      {/* 顶部信息栏 */}
      <Card padding={3} elevation="none">
        <HStack justify="between" align="center" wrap="wrap" gap={3}>
          <HStack align="center" gap={2} wrap="wrap">
            <Button
              label="返回"
              variant="ghost"
              size="sm"
              icon={<Icon icon={ArrowLeft} size="xsm" />}
              onClick={() => navigate("/")}
            />
            <Icon icon={Warehouse} size="sm" color="accent" />
            {editingName ? (
              <TextInput
                label="机场名称"
                isLabelHidden
                size="sm"
                width={200}
                value={nameInput}
                onChange={setNameInput}
                onBlur={commitName}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commitName();
                  if (e.key === "Escape") {
                    setNameInput(dock.name);
                    setEditingName(false);
                  }
                }}
              />
            ) : (
              <HStack align="center" gap={1}>
                <Heading level={4}>{dock.name}</Heading>
                <IconButton
                  label="重命名机场"
                  tooltip="重命名机场"
                  variant="ghost"
                  size="sm"
                  icon={<Icon icon={Pencil} size="xsm" />}
                  onClick={() => setEditingName(true)}
                />
              </HStack>
            )}
            <Text type="code" color="secondary">
              {dock.sn}
            </Text>
            {profile ? (
              <Badge variant="info" label={`${profile.shortName} · ${profile.modelKey}`} />
            ) : (
              <Badge variant="warning" label="未识别机型" />
            )}
            <Badge variant={modeVariant} label={modeDetailText} />
            {dock.gatewaySn !== dock.sn && (
              <Text type="supporting" color="secondary">
                O4 网关: <Text type="code">{dock.gatewaySn}</Text>
              </Text>
            )}
          </HStack>

          <HStack align="center" gap={2} wrap="wrap">
            <Selector
              label="机型协议"
              isLabelHidden
              size="sm"
              variant="secondary"
              width={185}
              placeholder="指定机场 2 / 3 / 4"
              options={DOCK_GENERATION_OPTIONS}
              value={dock.generation ?? undefined}
              onChange={(val) => {
                if (val === "dock2" || val === "dock3" || val === "dock4") {
                  setDockGeneration(dock.sn, val as DockGeneration);
                }
              }}
            />
            <Button
              label="指令飞行"
              variant="secondary"
              size="sm"
              icon={<Icon icon={RadioTower} size="xsm" />}
              onClick={openDrcStation}
            />
            <Text type="supporting" color="secondary" hasTabularNumbers>
              刷新 <Text type="code">{formatTime(dock.lastReport)}</Text>
            </Text>
          </HStack>
        </HStack>
      </Card>

      {/* 上排 3 卡：机场硬件 / 搭载无人机 / 现场气象 */}
      <DockTelemetryCards dock={dock} />

      {/* 下排 2 卡：指令下发工作台 + 实时 Payload Inspector */}
      <Grid columns={{ minWidth: 380, max: 2 }} gap={3} align="stretch">
        <CommandWorkbenchCard
          dock={dock}
          status={status}
          workMode={workMode}
          onPublish={publishCommand}
          onPayloadChange={setActiveCommandPayload}
          onUnlockActiveMode={() => {
            void setWorkMode("active");
          }}
        />
        <PayloadInspectorCard
          dock={dock}
          packets={packets}
          activeCommandPayload={activeCommandPayload}
        />
      </Grid>
    </VStack>
  );
};
