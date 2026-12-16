import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { Selector } from "@astryxdesign/core/Selector";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import {
  DOCK_GENERATION_OPTIONS,
  DOCK_PROFILES,
  type DockGeneration,
  evaluatePreFlightCheck,
  type HmsAlarmRecord,
  MODE_DETAIL_MAP,
  modeBadge,
} from "@shared/protocol";
import { ArrowLeft, ClipboardCheck, RadioTower, ShieldAlert, Warehouse } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CommandResponseCard } from "@/features/dock-detail/CommandResponseCard";
import {
  CommandWorkbenchCard,
  type SentCommandRecord,
} from "@/features/dock-detail/CommandWorkbenchCard";
import { DockTelemetryCards } from "@/features/dock-detail/DockTelemetryCards";
import { PreFlightCheckDialog } from "@/features/dock-detail/PreFlightCheckDialog";
import { useThrottledValue } from "@/hooks/useThrottledValue";
import { useCloudStore } from "@/stores/cloudStore";
import { useDeviceStore } from "@/stores/deviceStore";
import { EMPTY_PACKET_STATS, usePacketStore } from "@/stores/packetStore";
import { OFFLINE_REPLAY_CLOUD_ID } from "@/stores/replayStore";

const EMPTY_HMS: Record<string, HmsAlarmRecord> = {};

function formatTime(ts: number): string {
  if (!ts) return "--";
  const d = new Date(ts);
  return `${d.toTimeString().split(" ")[0]}.${String(d.getMilliseconds()).padStart(3, "0")}`;
}

export const AirportDetailView = () => {
  const { sn = "" } = useParams<{ sn: string }>();
  const navigate = useNavigate();

  const activeCloudId = useCloudStore((s) => s.activeCloudId);
  const effectiveCloudId = activeCloudId ?? OFFLINE_REPLAY_CLOUD_ID;
  const status = useCloudStore((s) => s.mqttStatus);
  const workMode = useCloudStore((s) => s.workMode);
  const setWorkMode = useCloudStore((s) => s.setWorkMode);
  const publishCommand = useCloudStore((s) => s.publishCommand);

  const dock = useDeviceStore((s) => s.docksByCloud[effectiveCloudId]?.[sn] ?? null);
  const hmsMap = useDeviceStore((s) => s.hmsByCloud[effectiveCloudId] ?? EMPTY_HMS);
  const renameDock = useDeviceStore((s) => s.renameDock);
  const setDockGeneration = useDeviceStore((s) => s.setDockGeneration);

  const rawStats = usePacketStore((s) => s.statsByCloud[effectiveCloudId] ?? EMPTY_PACKET_STATS);
  const stats = useThrottledValue(rawStats, 300);

  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(dock?.name ?? sn);
  const [preFlightOpen, setPreFlightOpen] = useState(false);
  const [sentHistory, setSentHistory] = useState<SentCommandRecord[]>([]);
  const [activeSentTid, setActiveSentTid] = useState<string | null>(null);

  const activeDockHms = useMemo(() => {
    if (!dock) return [];
    const relatedSns = new Set<string>([dock.sn, dock.gatewaySn]);
    if (dock.sub_device?.device_sn) relatedSns.add(dock.sub_device.device_sn);
    if (dock.aircraft?.sn) relatedSns.add(dock.aircraft.sn);
    if (dock.relaySn) relatedSns.add(dock.relaySn);
    return Object.values(hmsMap).filter(
      (alarm) =>
        alarm.active &&
        (relatedSns.has(alarm.deviceSn) ||
          (alarm.gatewaySn != null && relatedSns.has(alarm.gatewaySn))),
    );
  }, [dock, hmsMap]);

  const preFlightReport = useMemo(
    () => (dock ? evaluatePreFlightCheck(dock, activeDockHms) : null),
    [activeDockHms, dock],
  );

  useEffect(() => {
    void sn;
    setEditingName(false);
    setSentHistory([]);
    setActiveSentTid(null);
  }, [sn]);

  const dockName = dock?.name;
  useEffect(() => {
    // 仅在非编辑态同步最新名称，避免每秒 OSD 刷新打断正在输入的名称
    if (!editingName && dockName) {
      setNameInput(dockName);
    }
  }, [dockName, editingName]);

  const handleCommandSent = useCallback((record: SentCommandRecord) => {
    setSentHistory((prev) => [record, ...prev].slice(0, 20));
    setActiveSentTid(record.tid);
  }, []);

  const handleUnlockActiveMode = useCallback(() => {
    void setWorkMode("active");
  }, [setWorkMode]);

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

  const startEditingName = () => {
    setNameInput(dock.name);
    setEditingName(true);
  };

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
                hasAutoFocus
                value={nameInput}
                onChange={setNameInput}
                onBlur={commitName}
                onEnter={commitName}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setNameInput(dock.name);
                    setEditingName(false);
                  }
                }}
              />
            ) : (
              <Button
                label={`修改机场名称：${dock.name}`}
                variant="ghost"
                size="sm"
                onClick={startEditingName}
              >
                <Heading level={4}>{dock.name}</Heading>
              </Button>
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
            {!profile && (
              <Selector
                label="机型协议"
                isLabelHidden
                size="sm"
                variant="secondary"
                width={185}
                placeholder="手动指定机型"
                options={DOCK_GENERATION_OPTIONS}
                value={dock.generation ?? undefined}
                onChange={(val) => {
                  if (val === "dock2" || val === "dock3" || val === "dock4") {
                    setDockGeneration(dock.sn, val as DockGeneration);
                  }
                }}
              />
            )}
            {activeDockHms.length > 0 && (
              <Button
                label={`HMS ${activeDockHms.length}`}
                variant="ghost"
                size="sm"
                icon={
                  <Icon
                    icon={ShieldAlert}
                    size="xsm"
                    color={activeDockHms.some((a) => a.level === 2) ? "error" : "warning"}
                  />
                }
                onClick={() => navigate(`/hms?sn=${encodeURIComponent(dock.sn)}`)}
              />
            )}
            {preFlightReport && (
              <Button
                label="起飞体检"
                variant="secondary"
                size="sm"
                icon={<Icon icon={ClipboardCheck} size="xsm" />}
                endContent={
                  <Badge
                    variant={
                      preFlightReport.verdict === "go"
                        ? "success"
                        : preFlightReport.verdict === "caution"
                          ? "warning"
                          : "error"
                    }
                    label={
                      preFlightReport.verdict === "go"
                        ? "可飞"
                        : preFlightReport.verdict === "caution"
                          ? `${preFlightReport.warnCount} 风险`
                          : `${preFlightReport.failCount} 阻断`
                    }
                  />
                }
                onClick={() => setPreFlightOpen(true)}
              />
            )}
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

      {/* 下排 2 卡：单一职责（左：指令请求 Request / 右：本次执行回执 Response） */}
      <Grid columns={{ minWidth: 380, max: 2 }} gap={3} align="stretch">
        <CommandWorkbenchCard
          dockSn={dock.sn}
          dockGeneration={dock.generation}
          gatewaySn={dock.gatewaySn}
          relaySn={dock.relaySn}
          status={status}
          workMode={workMode}
          onPublish={publishCommand}
          onCommandSent={handleCommandSent}
          onUnlockActiveMode={handleUnlockActiveMode}
        />
        <CommandResponseCard
          cloudId={effectiveCloudId}
          dockSn={dock.sn}
          latestId={stats.latestId}
          sentHistory={sentHistory}
          activeSentTid={activeSentTid}
          onSelectSentTid={setActiveSentTid}
          onOpenInInspector={() => navigate(`/inspector?sn=${encodeURIComponent(dock.sn)}`)}
        />
      </Grid>

      {preFlightReport && (
        <PreFlightCheckDialog
          isOpen={preFlightOpen}
          onOpenChange={setPreFlightOpen}
          dockName={dock.name}
          dockSn={dock.sn}
          generationLabel={profile ? `${profile.name} (${profile.modelKey})` : "未识别机型"}
          report={preFlightReport}
          onOpenHmsCenter={() => navigate(`/hms?sn=${encodeURIComponent(dock.sn)}`)}
        />
      )}
    </VStack>
  );
};
