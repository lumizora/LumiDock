import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import {
  AIRCRAFT_MODE_MAP,
  COVER_DETAIL_MAP,
  DOCK_PROFILES,
  type MonitoredDock,
  RAIN_MAP,
} from "@shared/protocol";
import { CloudSunRain, DoorOpen, Plane } from "lucide-react";

interface DockTelemetryCardsProps {
  dock: MonitoredDock;
}

function formatMetric(value: number | null | undefined, unit = "", digits = 1): string {
  if (value == null || !Number.isFinite(value)) return "--";
  return `${Number(value.toFixed(digits))}${unit}`;
}

export const DockTelemetryCards = ({ dock }: DockTelemetryCardsProps) => {
  const profile = dock.generation ? DOCK_PROFILES[dock.generation] : null;
  const aircraft = dock.aircraft;
  const aircraftBattery = aircraft?.battery.capacity_percent ?? null;
  const aircraftModeText =
    aircraft?.mode_code == null
      ? "未收到飞行器状态"
      : (AIRCRAFT_MODE_MAP[aircraft.mode_code] ?? `UNKNOWN (${aircraft.mode_code})`);
  const aircraftModel = dock.sub_device?.device_model_key ?? aircraft?.model ?? "Unknown";
  const aircraftSn = dock.sub_device?.device_sn ?? aircraft?.sn ?? "--";
  const aircraftWindSpeed =
    aircraft?.wind_speed == null ? "--" : `${(aircraft.wind_speed / 10).toFixed(1)} m/s`;
  const aircraftSpeedXyz =
    aircraft?.speed_x == null && aircraft?.speed_y == null && aircraft?.speed_z == null
      ? "--"
      : `${formatMetric(aircraft?.speed_x, " m/s", 1)} / ${formatMetric(
          aircraft?.speed_y,
          " m/s",
          1,
        )} / ${formatMetric(aircraft?.speed_z, " m/s", 1)}`;
  const aircraftGimbal =
    aircraft?.gimbal_pitch == null && aircraft?.gimbal_roll == null && aircraft?.gimbal_yaw == null
      ? "--"
      : `${formatMetric(aircraft?.gimbal_pitch, "°", 1)} / ${formatMetric(
          aircraft?.gimbal_roll,
          "°",
          1,
        )} / ${formatMetric(aircraft?.gimbal_yaw, "°", 1)}`;

  return (
    <Grid columns={{ minWidth: 280, max: 3 }} gap={3} align="stretch">
      {/* 卡片 1：机场硬件状态 */}
      <Card padding={4} elevation="none">
        <VStack gap={2}>
          <HStack justify="between" align="center">
            <HStack align="center" gap={2}>
              <Icon icon={DoorOpen} size="sm" color="accent" />
              <Heading level={5}>机场硬件状态 (state)</Heading>
            </HStack>
            <Text type="supporting" color="secondary">
              {profile ? profile.modelKey : "Dock Core"}
            </Text>
          </HStack>
          <Divider />
          <VStack gap={2}>
            <HStack justify="between" align="center">
              <Text type="supporting" color="secondary">
                舱门状态 (cover_state)
              </Text>
              <Badge
                variant={dock.cover_state === 3 ? "error" : "neutral"}
                label={COVER_DETAIL_MAP[dock.cover_state] ?? `未知 (${dock.cover_state})`}
              />
            </HStack>
            <HStack justify="between" align="center">
              <Text type="supporting" color="secondary">
                急停按钮 (emergency_stop_state)
              </Text>
              <Badge
                variant={dock.emergency_stop_state === 1 ? "error" : "success"}
                label={dock.emergency_stop_state === 1 ? "1 (急停触发)" : "0 (关闭)"}
              />
            </HStack>
            <HStack justify="between" align="center">
              <Text type="supporting" color="secondary">
                舱内温度 (temperature)
              </Text>
              <Text type="code" weight="semibold" hasTabularNumbers>
                {formatMetric(dock.temperature, " °C", 1)}
              </Text>
            </HStack>
            {dock.generation === "dock4" && (
              <>
                <HStack justify="between" align="center">
                  <Text type="supporting" color="secondary">
                    推杆状态 (putter_state)
                  </Text>
                  <Badge
                    variant={dock.putter_state === 3 ? "error" : "neutral"}
                    label={
                      dock.putter_state == null
                        ? "--"
                        : (profile?.enumFormatters.putter_state?.[dock.putter_state] ??
                          String(dock.putter_state))
                    }
                  />
                </HStack>
                <HStack justify="between" align="center">
                  <Text type="supporting" color="secondary">
                    电池仓位 / 换电次数
                  </Text>
                  <Text type="code" weight="semibold" hasTabularNumbers>
                    {dock.battery_system?.present_count ?? "--"}/
                    {dock.battery_system?.total_slots ?? "--"} 块 ·{" "}
                    {dock.battery_swap_times ?? "--"} 次
                  </Text>
                </HStack>
              </>
            )}
          </VStack>
        </VStack>
      </Card>

      {/* 卡片 2：搭载无人机 */}
      <Card padding={4} elevation="none">
        <VStack gap={2}>
          <HStack justify="between" align="center">
            <HStack align="center" gap={2}>
              <Icon icon={Plane} size="sm" color="accent" />
              <Heading level={5}>搭载无人机</Heading>
            </HStack>
            <Badge
              variant={dock.drone_in_dock === 1 ? "info" : "warning"}
              label={dock.drone_in_dock === 1 ? "IN DOCK" : "OUT OF DOCK"}
            />
          </HStack>
          <Divider />
          <VStack gap={2}>
            <HStack justify="between" align="center">
              <Text type="supporting" color="secondary">
                子设备 SN
              </Text>
              <Text type="code" weight="semibold">
                {aircraftSn}
              </Text>
            </HStack>
            <HStack justify="between" align="center">
              <Text type="supporting" color="secondary">
                飞行器型号
              </Text>
              <Text type="supporting" weight="semibold">
                {aircraftModel}
              </Text>
            </HStack>
            <HStack justify="between" align="center">
              <Text type="supporting" color="secondary">
                飞行器状态 (mode_code)
              </Text>
              <Text type="supporting" weight="semibold">
                {aircraftModeText}
              </Text>
            </HStack>
            <HStack justify="between" align="center" gap={3}>
              <Text type="supporting" color="secondary">
                电池电量 (capacity_percent)
              </Text>
              <HStack align="center" gap={2} width={120}>
                <ProgressBar
                  value={aircraftBattery ?? 0}
                  max={100}
                  label="电池电量"
                  variant={
                    aircraftBattery != null && aircraftBattery < 25
                      ? "error"
                      : aircraftBattery != null && aircraftBattery < 50
                        ? "warning"
                        : "success"
                  }
                />
                <Text type="code" weight="semibold" hasTabularNumbers>
                  {aircraftBattery == null ? "--" : `${aircraftBattery}%`}
                </Text>
              </HStack>
            </HStack>
            <HStack justify="between" align="center">
              <Text type="supporting" color="secondary">
                高度 / 水平速度
              </Text>
              <Text type="code" weight="semibold" hasTabularNumbers>
                {formatMetric(aircraft?.height, " m", 1)} /{" "}
                {formatMetric(aircraft?.horizontal_speed, " m/s", 1)}
              </Text>
            </HStack>
            <HStack justify="between" align="center">
              <Text type="supporting" color="secondary">
                DRC 速度 XYZ
              </Text>
              <Text type="code" weight="semibold" hasTabularNumbers>
                {aircraftSpeedXyz}
              </Text>
            </HStack>
            <HStack justify="between" align="center">
              <Text type="supporting" color="secondary">
                云台角 P/R/Y
              </Text>
              <Text type="code" weight="semibold" hasTabularNumbers>
                {aircraftGimbal}
              </Text>
            </HStack>
            <HStack justify="between" align="center">
              <Text type="supporting" color="secondary">
                飞行器估算风速 (wind_speed)
              </Text>
              <Text type="code" weight="semibold" hasTabularNumbers>
                {aircraftWindSpeed}
              </Text>
            </HStack>
          </VStack>
        </VStack>
      </Card>

      {/* 卡片 3：现场气象监测 */}
      <Card padding={4} elevation="none">
        <VStack gap={2}>
          <HStack justify="between" align="center">
            <HStack align="center" gap={2}>
              <Icon icon={CloudSunRain} size="sm" color="warning" />
              <Heading level={5}>现场气象监测 (osd)</Heading>
            </HStack>
            <Text type="supporting" color="secondary">
              Environment
            </Text>
          </HStack>
          <Divider />
          <VStack gap={2}>
            <HStack justify="between" align="center">
              <Text type="supporting" color="secondary">
                现场风速 (wind_speed)
              </Text>
              <Text type="code" weight="semibold" hasTabularNumbers>
                {formatMetric(dock.wind_speed, " m/s", 1)}
              </Text>
            </HStack>
            <HStack justify="between" align="center">
              <Text type="supporting" color="secondary">
                降雨状态 (rainfall)
              </Text>
              <Badge
                variant={dock.rainfall === 0 ? "success" : "warning"}
                label={RAIN_MAP[dock.rainfall] ?? `${dock.rainfall}`}
              />
            </HStack>
            <HStack justify="between" align="center">
              <Text type="supporting" color="secondary">
                环境温度 (env_temp)
              </Text>
              <Text type="code" weight="semibold" hasTabularNumbers>
                {formatMetric(dock.environment_temperature, " °C", 1)}
              </Text>
            </HStack>
            {dock.generation === "dock4" && dock.electric_supply_voltage != null && (
              <HStack justify="between" align="center">
                <Text type="supporting" color="secondary">
                  市电电压 / ACDC
                </Text>
                <Text type="code" weight="semibold" hasTabularNumbers>
                  {formatMetric(dock.electric_supply_voltage, " V", 1)} /{" "}
                  {formatMetric(dock.acdc_power_input, " W", 0)}
                </Text>
              </HStack>
            )}
          </VStack>
        </VStack>
      </Card>
    </Grid>
  );
};
