import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Text } from "@astryxdesign/core/Text";
import type { CaptureStatus } from "@shared/ipc";
import {
  Circle,
  Download,
  FastForward,
  FileUp,
  Pause,
  Play,
  SkipForward,
  Square,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { type ReplaySpeed, useReplayStore } from "@/stores/replayStore";

interface ReplayActionsProps {
  cloudId: string;
  totalPackets: number;
}

/** 嵌入协议实验室顶部容器右侧的录制 / 导出 / 导入回放操作组。 */
export const ReplayActionButtons = ({ cloudId, totalPackets }: ReplayActionsProps) => {
  const [captureStatus, setCaptureStatus] = useState<CaptureStatus>({
    isRecording: false,
    filePath: null,
    count: 0,
    startedAt: null,
  });
  const [statusHint, setStatusHint] = useState<{
    variant: "success" | "error" | "info";
    text: string;
  } | null>(null);

  const hasSession = useReplayStore((s) => s.records.length > 0);
  const loadSession = useReplayStore((s) => s.loadSession);

  useEffect(() => {
    void window.commands.captureGetStatus().then(setCaptureStatus);
  }, []);

  useEffect(() => {
    if (!captureStatus.isRecording) return;
    const id = setInterval(() => {
      void window.commands.captureGetStatus().then(setCaptureStatus);
    }, 1000);
    return () => clearInterval(id);
  }, [captureStatus.isRecording]);

  useEffect(() => {
    if (!statusHint) return;
    const id = setTimeout(() => setStatusHint(null), 5000);
    return () => clearTimeout(id);
  }, [statusHint]);

  const handleToggleRecord = async () => {
    if (captureStatus.isRecording) {
      const res = await window.commands.captureStop();
      const next = await window.commands.captureGetStatus();
      setCaptureStatus(next);
      if (res.ok) {
        setStatusHint({
          variant: "success",
          text: `已停止录制，写入 ${res.count ?? 0} 条`,
        });
      }
      return;
    }
    const res = await window.commands.captureStart();
    const next = await window.commands.captureGetStatus();
    setCaptureStatus(next);
    if (res.ok) {
      setStatusHint({ variant: "info", text: "已开始录制" });
    } else if (res.error && res.error !== "已取消录制") {
      setStatusHint({ variant: "error", text: res.error });
    }
  };

  const handleExportJsonl = async () => {
    if (totalPackets === 0) {
      setStatusHint({ variant: "info", text: "暂无可导出记录" });
      return;
    }
    const res = await window.commands.packetsExportJsonl(cloudId);
    if (res.ok) {
      setStatusHint({
        variant: "success",
        text: `已导出 ${res.count ?? 0} 条`,
      });
    } else if (res.error && res.error !== "已取消导出") {
      setStatusHint({ variant: "error", text: res.error });
    }
  };

  const handleOpenJsonl = async () => {
    const res = await window.commands.captureOpenJsonl();
    if (!res.ok || !res.content || !res.filePath) {
      if (res.error && res.error !== "已取消选择文件") {
        setStatusHint({ variant: "error", text: res.error });
      }
      return;
    }
    loadSession(res.filePath, res.content);
    setStatusHint(null);
  };

  return (
    <HStack align="center" gap={1.5} wrap="wrap">
      {captureStatus.isRecording && (
        <HStack align="center" gap={1}>
          <StatusDot variant="error" label="录制中" isPulsing />
          <Text type="code" color="secondary" hasTabularNumbers>
            {captureStatus.count} 条
          </Text>
        </HStack>
      )}
      {statusHint && <Badge variant={statusHint.variant} label={statusHint.text} />}
      {!hasSession && (
        <Button
          label={captureStatus.isRecording ? "停止录制" : "录制 .jsonl"}
          variant={captureStatus.isRecording ? "destructive" : "secondary"}
          size="sm"
          icon={<Icon icon={captureStatus.isRecording ? Square : Circle} size="xsm" />}
          onClick={() => void handleToggleRecord()}
        />
      )}
      <Button
        label="导出 .jsonl"
        variant="secondary"
        size="sm"
        isDisabled={totalPackets === 0}
        icon={<Icon icon={Download} size="xsm" />}
        onClick={() => void handleExportJsonl()}
      />
      <Button
        label="导入回放"
        variant="secondary"
        size="sm"
        icon={<Icon icon={FileUp} size="xsm" />}
        onClick={() => void handleOpenJsonl()}
      />
    </HStack>
  );
};

/** 导入 .jsonl 回放会话后展开在顶部同一容器内的播放控制条。 */
export const ReplayPlaybackBar = () => {
  const filePath = useReplayStore((s) => s.filePath);
  const records = useReplayStore((s) => s.records);
  const skippedLines = useReplayStore((s) => s.skippedLines);
  const cursor = useReplayStore((s) => s.cursor);
  const isPlaying = useReplayStore((s) => s.isPlaying);
  const speed = useReplayStore((s) => s.speed);
  const play = useReplayStore((s) => s.play);
  const pause = useReplayStore((s) => s.pause);
  const stop = useReplayStore((s) => s.stop);
  const setSpeed = useReplayStore((s) => s.setSpeed);
  const stepOnce = useReplayStore((s) => s.stepOnce);
  const replayAllInstant = useReplayStore((s) => s.replayAllInstant);
  const clearSession = useReplayStore((s) => s.clearSession);

  if (records.length === 0) return null;
  const fileName = filePath ? filePath.split(/[\\/]/).pop() : null;

  return (
    <>
      <Divider />
      <HStack justify="between" align="center" wrap="wrap" gap={2}>
        <HStack align="center" gap={2} wrap="wrap">
          <Badge variant="purple" label={isPlaying ? "回放中" : "离线回放"} />
          <Text type="supporting" weight="medium">
            {fileName}
          </Text>
          <Text type="code" color="secondary" hasTabularNumbers>
            {cursor} / {records.length}
          </Text>
          {skippedLines > 0 && <Badge variant="warning" label={`跳过 ${skippedLines} 行`} />}
        </HStack>

        <HStack align="center" gap={1.5} wrap="wrap">
          <VStack width={110}>
            <ProgressBar value={cursor} max={records.length} label="回放进度" isLabelHidden />
          </VStack>

          <SegmentedControl
            size="sm"
            label="回放倍速"
            value={String(speed)}
            onChange={(v) => setSpeed(Number(v) as ReplaySpeed)}
          >
            <SegmentedControlItem value="1" label="1x" />
            <SegmentedControlItem value="2" label="2x" />
            <SegmentedControlItem value="5" label="5x" />
            <SegmentedControlItem value="0" label="即时" />
          </SegmentedControl>

          <IconButton
            label={isPlaying ? "暂停回放" : "开始回放"}
            variant="primary"
            size="sm"
            icon={<Icon icon={isPlaying ? Pause : Play} size="xsm" />}
            onClick={isPlaying ? pause : play}
          />
          <IconButton
            label="单步执行"
            variant="secondary"
            size="sm"
            isDisabled={cursor >= records.length}
            icon={<Icon icon={SkipForward} size="xsm" />}
            onClick={stepOnce}
          />
          <IconButton
            label="一键全量注入"
            variant="secondary"
            size="sm"
            icon={<Icon icon={FastForward} size="xsm" />}
            onClick={replayAllInstant}
          />
          <IconButton
            label="重置游标"
            variant="ghost"
            size="sm"
            icon={<Icon icon={Square} size="xsm" />}
            onClick={stop}
          />
          <Button
            label="退出回放"
            variant="ghost"
            size="sm"
            icon={<Icon icon={X} size="xsm" />}
            onClick={clearSession}
          />
        </HStack>
      </HStack>
    </>
  );
};
