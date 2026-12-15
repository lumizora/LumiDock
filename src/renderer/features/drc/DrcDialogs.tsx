import { Badge } from "@astryxdesign/core/Badge";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Grid } from "@astryxdesign/core/Grid";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Selector } from "@astryxdesign/core/Selector";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Switch } from "@astryxdesign/core/Switch";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import type {
  DrcFlyToParams,
  DrcModeEnterParams,
  DrcTakeoffParams,
  PreFlightReport,
} from "@shared/protocol";
import type { DrcStreamConfig, StreamProtocolMode } from "./DrcVideoStage";

const RTH_MODE_OPTIONS = [
  { value: "0", label: "0 — 智能高度返航" },
  { value: "1", label: "1 — 设定高度返航" },
];

const RC_LOST_OPTIONS = [
  { value: "0", label: "0 — 悬停" },
  { value: "1", label: "1 — 着陆（降落）" },
  { value: "2", label: "2 — 返航" },
];

const COMMANDER_LOST_OPTIONS = [
  { value: "0", label: "0 — 继续执行指点任务" },
  { value: "1", label: "1 — 退出任务并执行失控行为" },
];

const COMMANDER_MODE_OPTIONS = [
  { value: "0", label: "0 — 智能高度飞行" },
  { value: "1", label: "1 — 设定高度飞行" },
];

const STREAM_PROTOCOL_OPTIONS = [
  { value: "zlm-webrtc", label: "ZLMediaKit WebRTC (JSON SDP)" },
  { value: "whep", label: "标准 WHEP WebRTC (纯文本 SDP)" },
  { value: "direct", label: "直连媒体流 (HLS / MP4 / 浏览器原生)" },
];

const LIVE_PUSH_URL_TYPE_OPTIONS = [
  { value: "1", label: "1 — RTMP (推荐接入 ZLM / SRS)" },
  { value: "4", label: "4 — WebRTC (WHIP)" },
  { value: "3", label: "3 — GB28181" },
  { value: "0", label: "0 — 声网 Agora" },
];

const LIVE_QUALITY_OPTIONS = [
  { value: "0", label: "0 — 自适应" },
  { value: "1", label: "1 — 流畅 (540p)" },
  { value: "2", label: "2 — 标清 (720p 1Mbps)" },
  { value: "3", label: "3 — 高清 (720p 1.5Mbps)" },
  { value: "4", label: "4 — 超清 (1080p)" },
];

/* ------------------------------------------------------------------ */
/*  1. 进入 DRC 模式参数弹窗（自动预填当前 Cloud Broker）                   */
/* ------------------------------------------------------------------ */
export function DrcEnterDialog({
  isOpen,
  params,
  setParams,
  onConfirm,
  onOpenChange,
}: {
  isOpen: boolean;
  params: DrcModeEnterParams;
  setParams: React.Dispatch<React.SetStateAction<DrcModeEnterParams>>;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
}) {
  const updateBroker = <K extends keyof DrcModeEnterParams["mqtt_broker"]>(
    key: K,
    value: DrcModeEnterParams["mqtt_broker"][K],
  ) => {
    setParams((prev) => ({
      ...prev,
      mqtt_broker: { ...prev.mqtt_broker, [key]: value },
    }));
  };

  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} width={540} purpose="form">
      <Layout
        header={
          <DialogHeader
            title="进入指令飞行模式 (drc_mode_enter)"
            subtitle="配置设备侧 DRC MQTT 通道参数及高频遥测上报频率"
            onOpenChange={onOpenChange}
          />
        }
        content={
          <LayoutContent padding={4} isScrollable>
            <VStack gap={3} width="100%">
              <Grid columns={2} gap={3}>
                <TextInput
                  label="MQTT Broker 地址 (host:port)"
                  placeholder="192.168.111.230:1883"
                  value={params.mqtt_broker.address}
                  onChange={(v) => updateBroker("address", v)}
                  width="100%"
                />
                <TextInput
                  label="Client ID"
                  placeholder="drc-8UUX..."
                  value={params.mqtt_broker.client_id}
                  onChange={(v) => updateBroker("client_id", v)}
                  width="100%"
                />
                <TextInput
                  label="用户名"
                  value={params.mqtt_broker.username}
                  onChange={(v) => updateBroker("username", v)}
                  width="100%"
                />
                <TextInput
                  label="密码"
                  type="password"
                  value={params.mqtt_broker.password}
                  onChange={(v) => updateBroker("password", v)}
                  width="100%"
                />
                <NumberInput
                  label="高频 OSD 频率 (osd_frequency)"
                  units="Hz"
                  min={1}
                  max={30}
                  value={params.osd_frequency}
                  onChange={(v) => setParams((p) => ({ ...p, osd_frequency: v }))}
                  width="100%"
                />
                <NumberInput
                  label="避障 HSI 频率 (hsi_frequency)"
                  units="Hz"
                  min={1}
                  max={30}
                  value={params.hsi_frequency}
                  onChange={(v) => setParams((p) => ({ ...p, hsi_frequency: v }))}
                  width="100%"
                />
              </Grid>

              <HStack justify="between" align="center" width="100%">
                <Text type="supporting" color="secondary">
                  启用 TLS 加密链路 (enable_tls)
                </Text>
                <Switch
                  label="启用 TLS"
                  value={params.mqtt_broker.enable_tls}
                  onChange={(v) => updateBroker("enable_tls", v)}
                />
              </HStack>
            </VStack>
          </LayoutContent>
        }
        footer={
          <LayoutFooter padding={4} hasDivider>
            <HStack justify="end" gap={2} width="100%">
              <Button label="取消" variant="secondary" onClick={() => onOpenChange(false)} />
              <Button
                label="进入 DRC 模式"
                variant="primary"
                isDisabled={!params.mqtt_broker.address.trim()}
                onClick={onConfirm}
              />
            </HStack>
          </LayoutFooter>
        }
      />
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  2. 图传推流与拉流配置弹窗（彻底移除硬编码 IP）                           */
/* ------------------------------------------------------------------ */
export function DrcLiveConfigDialog({
  isOpen,
  config,
  setConfig,
  canPublish,
  onSaveAndPlay,
  onStartPushAndPlay,
  onOpenChange,
}: {
  isOpen: boolean;
  config: DrcStreamConfig;
  setConfig: React.Dispatch<React.SetStateAction<DrcStreamConfig>>;
  canPublish: boolean;
  onSaveAndPlay: () => void;
  onStartPushAndPlay: () => void;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} width={580} purpose="form">
      <Layout
        header={
          <DialogHeader
            title="图传推流与实时预览配置"
            subtitle="仅需填写拉流地址即可直接预览；如需由 LumiDock 触发机场推流，再选填设备推流参数"
            onOpenChange={onOpenChange}
          />
        }
        content={
          <LayoutContent padding={4} isScrollable>
            <VStack gap={3} width="100%">
              <TextInput
                label="本机拉流播放 URL（用于驾驶舱实时画面）"
                placeholder="http://192.168.x.x:80/index/api/webrtc?app=live&stream=dock3&type=play"
                value={config.playUrl}
                onChange={(v) => setConfig((p) => ({ ...p, playUrl: v }))}
                width="100%"
              />

              <Grid columns={2} gap={3}>
                <Selector
                  label="本机拉流播放协议"
                  options={STREAM_PROTOCOL_OPTIONS}
                  value={config.protocolMode}
                  onChange={(v) => {
                    if (v) setConfig((p) => ({ ...p, protocolMode: v as StreamProtocolMode }));
                  }}
                  width="100%"
                />
                <Selector
                  label="清晰度 (video_quality · 可选)"
                  options={LIVE_QUALITY_OPTIONS}
                  value={String(config.videoQuality)}
                  onChange={(v) => {
                    if (v != null) setConfig((p) => ({ ...p, videoQuality: Number(v) }));
                  }}
                  width="100%"
                />
              </Grid>

              <TextInput
                label="设备推流目标 URL（可选，仅下发 live_start_push 时需要）"
                placeholder="可留空；如需由本机触发推流，填 rtmp://... 或 WHIP 地址"
                value={config.pushUrl}
                onChange={(v) => setConfig((p) => ({ ...p, pushUrl: v }))}
                width="100%"
              />

              <Grid columns={2} gap={3}>
                <Selector
                  label="推流协议类型 (url_type · 可选)"
                  options={LIVE_PUSH_URL_TYPE_OPTIONS}
                  value={String(config.pushUrlType)}
                  onChange={(v) => {
                    if (v != null) setConfig((p) => ({ ...p, pushUrlType: Number(v) }));
                  }}
                  width="100%"
                />
                <TextInput
                  label="视频流 ID (video_id · 可选)"
                  placeholder="{sn}/{camera_index}/normal-0"
                  value={config.videoId}
                  onChange={(v) => setConfig((p) => ({ ...p, videoId: v }))}
                  width="100%"
                />
              </Grid>
            </VStack>
          </LayoutContent>
        }
        footer={
          <LayoutFooter padding={4} hasDivider>
            <HStack justify="end" gap={2} width="100%">
              <Button label="取消" variant="secondary" onClick={() => onOpenChange(false)} />
              {config.pushUrl.trim() && (
                <Button
                  label="下发推流并拉流"
                  variant="secondary"
                  isDisabled={!canPublish || !config.videoId.trim()}
                  onClick={onStartPushAndPlay}
                />
              )}
              <Button label="保存并拉流" variant="primary" onClick={onSaveAndPlay} />
            </HStack>
          </LayoutFooter>
        }
      />
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  3. 一键起飞参数弹窗（联动起飞前体检评估）                                */
/* ------------------------------------------------------------------ */
export function DrcTakeoffDialog({
  isOpen,
  params,
  setParams,
  preflight,
  onConfirm,
  onOpenChange,
}: {
  isOpen: boolean;
  params: DrcTakeoffParams;
  setParams: React.Dispatch<React.SetStateAction<DrcTakeoffParams>>;
  preflight: PreFlightReport | null;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
}) {
  const updateNum = (key: keyof DrcTakeoffParams) => (value: number) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  };
  const updateSelect = (key: keyof DrcTakeoffParams) => (value: string | null) => {
    if (value != null) setParams((prev) => ({ ...prev, [key]: Number(value) }));
  };

  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} width={560} purpose="form">
      <Layout
        header={
          <DialogHeader
            title="一键起飞 (takeoff_to_point)"
            subtitle="配置目标点坐标、安全起飞高度与失控保护策略"
            onOpenChange={onOpenChange}
          />
        }
        content={
          <LayoutContent padding={4} isScrollable>
            <VStack gap={3} width="100%">
              {preflight && preflight.verdict !== "go" && (
                <Banner
                  status={preflight.verdict === "no-go" ? "error" : "warning"}
                  title={
                    preflight.verdict === "no-go"
                      ? `起飞前体检存在 ${preflight.failCount} 项阻断项`
                      : `起飞前体检存在 ${preflight.warnCount} 项注意项`
                  }
                  description={preflight.items
                    .filter((i) => i.status !== "pass")
                    .slice(0, 3)
                    .map((i) => `${i.label}（${i.value}）`)
                    .join(" · ")}
                />
              )}

              <Grid columns={2} gap={3}>
                <NumberInput
                  label="目标纬度"
                  value={params.target_latitude}
                  step={0.00001}
                  onChange={updateNum("target_latitude")}
                  width="100%"
                />
                <NumberInput
                  label="目标经度"
                  value={params.target_longitude}
                  step={0.00001}
                  onChange={updateNum("target_longitude")}
                  width="100%"
                />
                <NumberInput
                  label="目标高度 (椭球高)"
                  units="m"
                  min={2}
                  max={1500}
                  step={1}
                  value={params.target_height}
                  onChange={updateNum("target_height")}
                  width="100%"
                />
                <NumberInput
                  label="安全起飞高度 (相对机场)"
                  units="m"
                  min={20}
                  max={1500}
                  step={1}
                  value={params.security_takeoff_height}
                  onChange={updateNum("security_takeoff_height")}
                  width="100%"
                />
                <Selector
                  label="返航模式"
                  options={RTH_MODE_OPTIONS}
                  value={String(params.rth_mode)}
                  onChange={updateSelect("rth_mode")}
                  width="100%"
                />
                <NumberInput
                  label="返航高度 (相对机场)"
                  units="m"
                  min={2}
                  max={1500}
                  value={params.rth_altitude}
                  onChange={updateNum("rth_altitude")}
                  width="100%"
                />
                <Selector
                  label="遥控信号丢失"
                  options={RC_LOST_OPTIONS}
                  value={String(params.rc_lost_action)}
                  onChange={updateSelect("rc_lost_action")}
                  width="100%"
                />
                <Selector
                  label="指点飞行高度模式"
                  options={COMMANDER_MODE_OPTIONS}
                  value={String(params.commander_flight_mode)}
                  onChange={updateSelect("commander_flight_mode")}
                  width="100%"
                />
                <NumberInput
                  label="指点飞行高度 (相对机场)"
                  units="m"
                  min={2}
                  max={3000}
                  step={1}
                  value={params.commander_flight_height}
                  onChange={updateNum("commander_flight_height")}
                  width="100%"
                />
                <NumberInput
                  label="最大速度"
                  units="m/s"
                  min={1}
                  max={15}
                  value={params.max_speed}
                  onChange={updateNum("max_speed")}
                  width="100%"
                />
              </Grid>

              <Selector
                label="航线/指点失联行为"
                options={COMMANDER_LOST_OPTIONS}
                value={String(params.commander_mode_lost_action)}
                onChange={updateSelect("commander_mode_lost_action")}
                width="100%"
              />
            </VStack>
          </LayoutContent>
        }
        footer={
          <LayoutFooter padding={4} hasDivider>
            <HStack justify="between" align="center" width="100%">
              <Badge
                variant={
                  preflight?.verdict === "go"
                    ? "success"
                    : preflight?.verdict === "no-go"
                      ? "error"
                      : "warning"
                }
                label={
                  preflight?.verdict === "go"
                    ? "体检就绪"
                    : preflight?.verdict === "no-go"
                      ? "存在阻断项，请确认安全"
                      : "请核对高度与空域"
                }
              />
              <HStack gap={2}>
                <Button label="取消" variant="secondary" onClick={() => onOpenChange(false)} />
                <Button label="确认下发起飞" variant="primary" onClick={onConfirm} />
              </HStack>
            </HStack>
          </LayoutFooter>
        }
      />
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  4. 指点飞行弹窗 (fly_to_point)                                       */
/* ------------------------------------------------------------------ */
export function DrcFlyToDialog({
  isOpen,
  params,
  setParams,
  onConfirm,
  onOpenChange,
}: {
  isOpen: boolean;
  params: DrcFlyToParams;
  setParams: React.Dispatch<React.SetStateAction<DrcFlyToParams>>;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} width={460} purpose="form">
      <Layout
        header={
          <DialogHeader
            title="指点飞行 (fly_to_point)"
            subtitle="让空中飞行器以设定速度飞向指定目标坐标与椭球高度"
            onOpenChange={onOpenChange}
          />
        }
        content={
          <LayoutContent padding={4}>
            <Grid columns={2} gap={3}>
              <NumberInput
                label="目标纬度"
                value={params.latitude}
                step={0.00001}
                onChange={(v) => setParams((p) => ({ ...p, latitude: v }))}
                width="100%"
              />
              <NumberInput
                label="目标经度"
                value={params.longitude}
                step={0.00001}
                onChange={(v) => setParams((p) => ({ ...p, longitude: v }))}
                width="100%"
              />
              <NumberInput
                label="目标高度 (椭球高)"
                units="m"
                min={2}
                max={1500}
                value={params.height}
                onChange={(v) => setParams((p) => ({ ...p, height: v }))}
                width="100%"
              />
              <NumberInput
                label="飞行速度"
                units="m/s"
                min={1}
                max={15}
                value={params.max_speed}
                onChange={(v) => setParams((p) => ({ ...p, max_speed: v }))}
                width="100%"
              />
            </Grid>
          </LayoutContent>
        }
        footer={
          <LayoutFooter padding={4} hasDivider>
            <HStack justify="end" gap={2} width="100%">
              <Button label="取消" variant="secondary" onClick={() => onOpenChange(false)} />
              <Button label="下发指点飞行" variant="primary" onClick={onConfirm} />
            </HStack>
          </LayoutFooter>
        }
      />
    </Dialog>
  );
}
