import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Text } from "@astryxdesign/core/Text";
import { Ban, Terminal, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { DrcLogEntry } from "@/stores/drcStore";

function formatTime(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/**
 * 飞行回执悬浮控制台（独立于座舱参数设置，悬停于右下角工具胶囊正上方，
 * 采用紧凑等宽时间轴行布局，边飞边看指令回执不遮挡核心视野）。
 */
export function DrcLogConsole({
  logs,
  onClear,
  onClose,
}: {
  logs: DrcLogEntry[];
  onClear: () => void;
  onClose: () => void;
}) {
  const [filter, setFilter] = useState<"all" | "alerts">("all");

  const visibleLogs = useMemo(
    () =>
      filter === "alerts"
        ? logs.filter((entry) => entry.level === "error" || entry.level === "warning")
        : logs,
    [filter, logs],
  );

  return (
    <VStack
      width={368}
      height={264}
      className="absolute right-4 bottom-16 z-30 rounded-xl border border-white/10 bg-black/80 backdrop-blur-xl shadow-2xl overflow-hidden"
    >
      {/* 极简座舱控制台顶栏 */}
      <HStack
        width="100%"
        paddingBlock={2}
        paddingInline={3}
        justify="between"
        align="center"
        gap={2}
        className="border-b border-white/10 shrink-0"
      >
        <HStack align="center" gap={1.5}>
          <Icon icon={Terminal} size="xsm" color="secondary" />
          <Text type="supporting" weight="semibold">
            飞行回执
          </Text>
          <Text type="supporting" color="secondary" hasTabularNumbers>
            {visibleLogs.length}
          </Text>
        </HStack>

        <HStack align="center" gap={1}>
          <SegmentedControl
            size="sm"
            label="回执筛选"
            value={filter}
            onChange={(val) => {
              if (val === "all" || val === "alerts") setFilter(val);
            }}
          >
            <SegmentedControlItem value="all" label="全部" />
            <SegmentedControlItem value="alerts" label="异常" />
          </SegmentedControl>

          {logs.length > 0 && (
            <IconButton
              size="sm"
              variant="ghost"
              label="清空回执"
              icon={<Icon icon={Ban} size="xsm" />}
              onClick={onClear}
            />
          )}
          <IconButton
            size="sm"
            variant="ghost"
            label="收起回执"
            icon={<Icon icon={X} size="xsm" />}
            onClick={onClose}
          />
        </HStack>
      </HStack>

      {/* 紧凑等宽时间轴行（无卡片套娃，信息密度与终端/飞控台一致） */}
      <VStack width="100%" isScrollable className="flex-1 min-h-0">
        {visibleLogs.length === 0 ? (
          <VStack width="100%" height="100%" align="center" justify="center" padding={4}>
            <Text type="supporting" color="secondary">
              {filter === "alerts" ? "当前无异常或告警回执" : "暂无指令回执记录"}
            </Text>
          </VStack>
        ) : (
          visibleLogs.map((entry) => (
            <HStack
              key={entry.id}
              width="100%"
              align="start"
              gap={2}
              paddingBlock={1.5}
              paddingInline={3}
              className="border-b border-white/5 last:border-b-0"
            >
              <Text
                type="supporting"
                color="secondary"
                hasTabularNumbers
                className="font-mono shrink-0 opacity-60"
              >
                {formatTime(entry.timestamp)}
              </Text>
              <HStack align="center" height={18} className="shrink-0">
                <StatusDot
                  variant={
                    entry.level === "error"
                      ? "error"
                      : entry.level === "warning"
                        ? "warning"
                        : entry.level === "success"
                          ? "success"
                          : "neutral"
                  }
                  label={entry.level}
                />
              </HStack>
              <Text
                type="supporting"
                className={
                  entry.level === "error"
                    ? "min-w-0 flex-1 break-words text-red-300"
                    : entry.level === "warning"
                      ? "min-w-0 flex-1 break-words text-amber-300"
                      : "min-w-0 flex-1 break-words"
                }
              >
                {entry.text}
              </Text>
            </HStack>
          ))
        )}
      </VStack>
    </VStack>
  );
}
