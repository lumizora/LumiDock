import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Icon } from "@astryxdesign/core/Icon";
import { Item } from "@astryxdesign/core/Item";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import type { PreFlightReport, PreFlightStatus } from "@shared/protocol";
import { AlertTriangle, CheckCircle2, HelpCircle, ShieldAlert, XCircle } from "lucide-react";

interface PreFlightCheckDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  dockName: string;
  dockSn: string;
  generationLabel: string;
  report: PreFlightReport;
  onOpenHmsCenter: () => void;
}

function statusVisual(status: PreFlightStatus) {
  switch (status) {
    case "pass":
      return {
        icon: CheckCircle2,
        iconColor: "success" as const,
        badgeVariant: "success" as const,
        badgeLabel: "正常",
      };
    case "warn":
      return {
        icon: AlertTriangle,
        iconColor: "warning" as const,
        badgeVariant: "warning" as const,
        badgeLabel: "风险",
      };
    case "fail":
      return {
        icon: XCircle,
        iconColor: "error" as const,
        badgeVariant: "error" as const,
        badgeLabel: "阻断",
      };
    default:
      return {
        icon: HelpCircle,
        iconColor: "secondary" as const,
        badgeVariant: "neutral" as const,
        badgeLabel: "待上报",
      };
  }
}

export const PreFlightCheckDialog = ({
  isOpen,
  onOpenChange,
  dockName,
  dockSn,
  generationLabel,
  report,
  onOpenHmsCenter,
}: PreFlightCheckDialogProps) => {
  const verdictVariant =
    report.verdict === "go" ? "success" : report.verdict === "caution" ? "warning" : "error";

  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} width={620} maxHeight="82dvh">
      <Layout
        header={
          <DialogHeader
            title={`起飞前自动体检 · ${dockName}`}
            subtitle={`${dockSn} · ${generationLabel}`}
            onOpenChange={onOpenChange}
          />
        }
        content={
          <LayoutContent isScrollable>
            <VStack gap={3}>
              {/* 综合评估结论 */}
              <Card padding={3} elevation="none">
                <HStack justify="between" align="center" wrap="wrap" gap={2}>
                  <HStack align="center" gap={2}>
                    <Badge variant={verdictVariant} label={report.verdictLabel} />
                    <Text type="supporting" color="secondary" hasTabularNumbers>
                      通过 {report.passCount} · 风险 {report.warnCount} · 阻断 {report.failCount}
                      {report.unknownCount > 0 ? ` · 待上报 ${report.unknownCount}` : ""}
                    </Text>
                  </HStack>
                  <Button
                    label="查看 HMS 告警中心"
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={ShieldAlert} size="xsm" />}
                    onClick={() => {
                      onOpenChange(false);
                      onOpenHmsCenter();
                    }}
                  />
                </HStack>
              </Card>

              {/* 逐项检查清单 */}
              <Card padding={2} elevation="none">
                <VStack gap={1}>
                  {report.items.map((item) => {
                    const visual = statusVisual(item.status);
                    return (
                      <Item
                        key={item.id}
                        density="compact"
                        startContent={
                          <Icon icon={visual.icon} size="sm" color={visual.iconColor} />
                        }
                        label={
                          <HStack align="center" gap={1.5}>
                            <Badge variant="neutral" label={item.category} />
                            <Text weight="semibold">{item.label}</Text>
                          </HStack>
                        }
                        description={item.detail}
                        endContent={
                          <HStack align="center" gap={1.5}>
                            <Text type="code" color="secondary" hasTabularNumbers>
                              {item.value}
                            </Text>
                            <Badge variant={visual.badgeVariant} label={visual.badgeLabel} />
                          </HStack>
                        }
                      />
                    );
                  })}
                </VStack>
              </Card>
            </VStack>
          </LayoutContent>
        }
        footer={
          <LayoutFooter hasDivider>
            <HStack justify="end">
              <Button label="关闭" variant="primary" onClick={() => onOpenChange(false)} />
            </HStack>
          </LayoutFooter>
        }
      />
    </Dialog>
  );
};
