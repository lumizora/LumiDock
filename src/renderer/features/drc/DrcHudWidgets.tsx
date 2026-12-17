import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import {
  computeRelativeRadarPosition,
  DRC_STICK_CENTER,
  type DrcHsiSnapshot,
} from "@shared/protocol";
import { Ban } from "lucide-react";
import { memo, useMemo, useRef, useState } from "react";
import type { DrcTrailPoint } from "@/stores/drcStore";

/* ------------------------------------------------------------------ */
/*  DJI Pilot 2 风格紧凑主飞行仪表盘（PFD）                              */
/* ------------------------------------------------------------------ */
export const FlightInstrumentCluster = memo(function FlightInstrumentCluster({
  roll = 0,
  pitch = 0,
  heading = 0,
  gimbalPitch = null,
  relHeight = null,
  aslHeight = null,
  ultrasonicHeight = null,
  horizontalSpeed = 0,
  verticalSpeed = 0,
  homeDistance = null,
  windSpeed = null,
}: {
  roll?: number;
  pitch?: number;
  heading?: number;
  gimbalPitch?: number | null;
  relHeight?: number | null;
  aslHeight?: number | null;
  ultrasonicHeight?: number | null;
  horizontalSpeed?: number;
  verticalSpeed?: number;
  homeDistance?: number | null;
  windSpeed?: number | null;
}) {
  const headingDeg = ((heading % 360) + 360) % 360;
  const cardinal =
    headingDeg >= 337.5 || headingDeg < 22.5
      ? "N"
      : headingDeg < 67.5
        ? "NE"
        : headingDeg < 112.5
          ? "E"
          : headingDeg < 157.5
            ? "SE"
            : headingDeg < 202.5
              ? "S"
              : headingDeg < 247.5
                ? "SW"
                : headingDeg < 292.5
                  ? "W"
                  : "NW";

  const clampedPitch = Math.max(-45, Math.min(45, pitch));
  const dialR = 38;
  const cx = 186;
  const cy = 48;
  const horizonOffset = (clampedPitch / 90) * dialR;

  // 云台俯仰标尺：+30° (顶) 到 -90° (底)，映射到 y ∈ [12, 84]
  const clampedGimbal = gimbalPitch !== null ? Math.max(-90, Math.min(30, gimbalPitch)) : null;
  const gimbalY = clampedGimbal !== null ? 12 + ((30 - clampedGimbal) / 120) * 72 : null;

  const clampedVs = Math.max(-5, Math.min(5, verticalSpeed));
  const vsBarH = (Math.abs(clampedVs) / 5) * 22;
  const vsBarY = clampedVs >= 0 ? 48 - vsBarH : 48;

  const spdRatio = Math.max(0, Math.min(1, horizontalSpeed / 15));
  const spdBarH = spdRatio * 44;

  const showUltrasonic =
    ultrasonicHeight !== null && ultrasonicHeight > 0 && ultrasonicHeight <= 15;

  const hText = relHeight !== null ? relHeight.toFixed(1) : "--";
  const aslText = aslHeight !== null ? `${aslHeight.toFixed(0)}m` : "--";
  const vsText = `${verticalSpeed > 0.05 ? "+" : ""}${verticalSpeed.toFixed(1)}`;
  const spdText = horizontalSpeed.toFixed(1);
  const distText = homeDistance !== null ? `${homeDistance.toFixed(0)}m` : "--";
  const windText = windSpeed !== null ? `${windSpeed.toFixed(1)}m/s` : "--";

  return (
    <VStack
      align="center"
      justify="center"
      className="rounded-xl border border-white/10 bg-black/65 backdrop-blur-md px-3 py-1.5 shadow-lg"
    >
      <svg width="388" height="94" viewBox="0 0 388 94">
        <title>主飞行姿态与遥测仪表盘</title>
        <defs>
          <clipPath id="pfdHorizonClip">
            <circle cx={cx} cy={cy} r={dialR - 1.5} />
          </clipPath>
        </defs>

        {/* 左区：相对高度 + 海拔/超声 + 垂直速度 */}
        <text x={8} y={16} fill="rgba(255,255,255,0.55)" fontSize="9.5" fontWeight="600">
          H 高度
        </text>
        <text
          x={8}
          y={44}
          fill="#ffffff"
          fontSize="24"
          fontWeight="700"
          fontFamily="var(--font-family-code)"
        >
          {hText}
          <tspan fontSize="11" fontWeight="500" fill="rgba(255,255,255,0.6)">
            {" "}
            m
          </tspan>
        </text>
        <text
          x={8}
          y={64}
          fill="rgba(255,255,255,0.6)"
          fontSize="10"
          fontFamily="var(--font-family-code)"
        >
          {showUltrasonic ? `AGL ${ultrasonicHeight.toFixed(1)}m` : `ASL ${aslText}`}
        </text>
        <text
          x={8}
          y={82}
          fill="rgba(255,255,255,0.6)"
          fontSize="10"
          fontFamily="var(--font-family-code)"
        >
          V.S{" "}
          <tspan fill={Math.abs(verticalSpeed) > 0.2 ? "#60a5fa" : "#ffffff"} fontWeight="600">
            {vsText} m/s
          </tspan>
        </text>

        {/* 垂直速度微柱 */}
        <rect x={126} y={26} width={3.5} height={44} rx={1.75} fill="rgba(255,255,255,0.14)" />
        <line x1={124} y1={48} x2={132} y2={48} stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
        {vsBarH > 0.5 && (
          <rect
            x={126}
            y={vsBarY}
            width={3.5}
            height={vsBarH}
            rx={1.75}
            fill={clampedVs >= 0 ? "#34d399" : "#fbbf24"}
          />
        )}

        {/* 中区：人工地平线姿态仪 + 航向顶标 + 右侧云台俯仰标尺 */}
        <circle
          cx={cx}
          cy={cy}
          r={dialR}
          fill="rgba(15,23,42,0.85)"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.2"
        />
        <g clipPath="url(#pfdHorizonClip)">
          <g transform={`rotate(${-roll} ${cx} ${cy})`}>
            <rect
              x={cx - dialR}
              y={cy - dialR}
              width={dialR * 2}
              height={dialR + horizonOffset}
              fill="rgba(37,99,235,0.28)"
            />
            <rect
              x={cx - dialR}
              y={cy + horizonOffset}
              width={dialR * 2}
              height={dialR * 2}
              fill="rgba(16,185,129,0.22)"
            />
            <line
              x1={cx - dialR}
              y1={cy + horizonOffset}
              x2={cx + dialR}
              y2={cy + horizonOffset}
              stroke="#34d399"
              strokeWidth="1.4"
            />
            {[-20, -10, 10, 20].map((deg) => {
              const y = cy + horizonOffset + (deg / 90) * dialR;
              const halfW = Math.abs(deg) === 10 ? 8 : 14;
              return (
                <line
                  key={deg}
                  x1={cx - halfW}
                  y1={y}
                  x2={cx + halfW}
                  y2={y}
                  stroke="rgba(255,255,255,0.45)"
                  strokeWidth="0.9"
                />
              );
            })}
          </g>
        </g>

        {/* 机头水平翼 */}
        <line
          x1={cx - 20}
          y1={cy}
          x2={cx - 7}
          y2={cy}
          stroke="#fbbf24"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <line
          x1={cx + 7}
          y1={cy}
          x2={cx + 20}
          y2={cy}
          stroke="#fbbf24"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r={2.8} fill="none" stroke="#fbbf24" strokeWidth="1.6" />

        {/* 顶部航向胶囊 */}
        <rect
          x={cx - 26}
          y={1}
          width={52}
          height={14}
          rx={7}
          fill="rgba(0,0,0,0.85)"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="0.8"
        />
        <text
          x={cx}
          y={10.8}
          textAnchor="middle"
          fill="#ffffff"
          fontSize="9.5"
          fontWeight="700"
          fontFamily="var(--font-family-code)"
        >
          {Math.round(headingDeg)}° {cardinal}
        </text>

        {/* 云台俯仰标尺 (+30° ~ -90°) */}
        <line
          x1={236}
          y1={12}
          x2={236}
          y2={84}
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <line x1={233} y1={30} x2={239} y2={30} stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
        <line x1={234} y1={84} x2={238} y2={84} stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
        {gimbalY !== null && clampedGimbal !== null && (
          <g>
            <polygon
              points={`236,${gimbalY} 241.5,${gimbalY - 3} 241.5,${gimbalY + 3}`}
              fill="#60a5fa"
            />
            <text
              x={244}
              y={Math.max(18, Math.min(86, gimbalY + 3.2))}
              fill="#93c5fd"
              fontSize="9.5"
              fontWeight="700"
              fontFamily="var(--font-family-code)"
            >
              {Math.round(clampedGimbal)}°
            </text>
          </g>
        )}

        {/* 右区：水平速度 + 距离 + 风速 */}
        <rect x={274} y={26} width={3.5} height={44} rx={1.75} fill="rgba(255,255,255,0.14)" />
        {spdBarH > 0.5 && (
          <rect x={274} y={70 - spdBarH} width={3.5} height={spdBarH} rx={1.75} fill="#60a5fa" />
        )}

        <text
          x={380}
          y={16}
          textAnchor="end"
          fill="rgba(255,255,255,0.55)"
          fontSize="9.5"
          fontWeight="600"
        >
          SPD 速度
        </text>
        <text
          x={380}
          y={44}
          textAnchor="end"
          fill="#ffffff"
          fontSize="24"
          fontWeight="700"
          fontFamily="var(--font-family-code)"
        >
          {spdText}
          <tspan fontSize="11" fontWeight="500" fill="rgba(255,255,255,0.6)">
            {" "}
            m/s
          </tspan>
        </text>
        <text
          x={380}
          y={64}
          textAnchor="end"
          fill="rgba(255,255,255,0.6)"
          fontSize="10"
          fontFamily="var(--font-family-code)"
        >
          D {distText}
        </text>
        <text
          x={380}
          y={82}
          textAnchor="end"
          fill="rgba(255,255,255,0.6)"
          fontSize="10"
          fontFamily="var(--font-family-code)"
        >
          WIND{" "}
          <tspan fill="#ffffff" fontWeight="600">
            {windText}
          </tspan>
        </text>
      </svg>
    </VStack>
  );
});

/* ------------------------------------------------------------------ */
/*  半透明虚拟摇杆（默认隐藏，PC 鼠标操控时按需唤出）                         */
/* ------------------------------------------------------------------ */
export function VirtualJoystickPad({
  title,
  horizontalLabel,
  verticalLabel,
  horizontalValue,
  verticalValue,
  isDisabled,
  onAxesChange,
}: {
  title: string;
  horizontalLabel: string;
  verticalLabel: string;
  horizontalValue: number;
  verticalValue: number;
  isDisabled: boolean;
  onAxesChange: (x: number, y: number) => void;
}) {
  const padRef = useRef<SVGSVGElement>(null);
  const draggingRef = useRef(false);
  const [knob, setKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const size = 104;
  const center = size / 2;
  const maxTravel = 34;

  const updateFromClientPoint = (clientX: number, clientY: number) => {
    const svg = padRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    const dist = Math.hypot(dx, dy);
    const scale = dist > maxTravel ? maxTravel / dist : 1;
    const clampedX = dx * scale;
    const clampedY = dy * scale;
    setKnob({ x: clampedX, y: clampedY });
    onAxesChange(clampedX / maxTravel, -clampedY / maxTravel);
  };

  const releaseStick = () => {
    draggingRef.current = false;
    setKnob({ x: 0, y: 0 });
    onAxesChange(0, 0);
  };

  const isActive = horizontalValue !== DRC_STICK_CENTER || verticalValue !== DRC_STICK_CENTER;

  return (
    <VStack
      align="center"
      gap={1}
      padding={2}
      width={132}
      className="rounded-xl border border-white/10 bg-black/55 backdrop-blur-md"
    >
      <HStack align="center" justify="center" height={18}>
        {isActive ? (
          <Text
            type="supporting"
            color="accent"
            weight="medium"
            className="font-mono tabular-nums whitespace-nowrap"
          >
            {`${verticalLabel} ${verticalValue} · ${horizontalLabel} ${horizontalValue}`}
          </Text>
        ) : (
          <Text type="supporting" color="secondary" weight="medium" className="whitespace-nowrap">
            {title}
          </Text>
        )}
      </HStack>
      <svg
        ref={padRef}
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className={
          isDisabled ? "opacity-40 cursor-not-allowed touch-none" : "cursor-grab touch-none"
        }
        onPointerDown={(e) => {
          if (isDisabled) return;
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientPoint(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current || isDisabled) return;
          updateFromClientPoint(e.clientX, e.clientY);
        }}
        onPointerUp={releaseStick}
        onPointerCancel={releaseStick}
      >
        <title>{title}</title>
        <circle
          cx={center}
          cy={center}
          r={center - 3}
          fill="rgba(0,0,0,0.45)"
          stroke={isActive ? "#60a5fa" : "rgba(255,255,255,0.22)"}
          strokeWidth="1.4"
        />
        <circle
          cx={center}
          cy={center}
          r={maxTravel}
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        <line
          x1={center}
          y1={12}
          x2={center}
          y2={size - 12}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="0.8"
        />
        <line
          x1={12}
          y1={center}
          x2={size - 12}
          y2={center}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="0.8"
        />
        <circle
          cx={center + knob.x}
          cy={center + knob.y}
          r={14}
          fill={isActive ? "#3b82f6" : "rgba(255,255,255,0.2)"}
          stroke="#ffffff"
          strokeWidth="1.5"
        />
      </svg>
    </VStack>
  );
}

/* ------------------------------------------------------------------ */
/*  左下角 DJI 风格悬浮迷你雷达（仅在存在近距障碍时亮起避障警示弧）          */
/* ------------------------------------------------------------------ */
export const TacticalRadarCard = memo(function TacticalRadarCard({
  homeLat,
  homeLon,
  droneLat,
  droneLon,
  headingDeg,
  trail,
  hsi,
  onClearTrail,
}: {
  homeLat: number | null;
  homeLon: number | null;
  droneLat: number | null;
  droneLon: number | null;
  headingDeg: number;
  trail: DrcTrailPoint[];
  hsi: DrcHsiSnapshot | null;
  onClearTrail: () => void;
}) {
  const hasHome = homeLat !== null && homeLon !== null && (homeLat !== 0 || homeLon !== 0);
  const hasDrone = droneLat !== null && droneLon !== null && (droneLat !== 0 || droneLon !== 0);

  const radarData = useMemo(() => {
    if (!hasHome) {
      return {
        rangeMeters: 100,
        dronePt: null as { x: number; y: number; dist: number; bearing: number } | null,
        trailPath: "",
      };
    }

    const relTrail = trail.map((pt) =>
      computeRelativeRadarPosition(homeLat, homeLon, pt.lat, pt.lon),
    );
    const relDrone = hasDrone
      ? computeRelativeRadarPosition(homeLat, homeLon, droneLat, droneLon)
      : null;

    let maxDist = relDrone?.distanceMeters ?? 20;
    for (const p of relTrail) {
      if (p.distanceMeters > maxDist) maxDist = p.distanceMeters;
    }

    const rangeMeters =
      maxDist <= 40
        ? 50
        : maxDist <= 160
          ? 200
          : maxDist <= 450
            ? 500
            : maxDist <= 1500
              ? 2000
              : 5000;

    const cx = 88;
    const cy = 71;
    const radiusPx = 46;
    const toPx = (east: number, north: number) => ({
      x: cx + (east / rangeMeters) * radiusPx,
      y: cy - (north / rangeMeters) * radiusPx,
    });

    const trailPath = relTrail
      .map((p, idx) => {
        const pt = toPx(p.eastMeters, p.northMeters);
        return `${idx === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      })
      .join(" ");

    const dronePt = relDrone
      ? {
          ...toPx(relDrone.eastMeters, relDrone.northMeters),
          dist: relDrone.distanceMeters,
          bearing: relDrone.bearingDeg,
        }
      : null;

    return { rangeMeters, dronePt, trailPath };
  }, [droneLat, droneLon, hasDrone, hasHome, homeLat, homeLon, trail]);

  // DJI Pilot 2 HSI 水平四向避障扇区（围绕当前机头朝向实时映射，前=0° 右=90° 后=180° 左=270°）
  const horizontalSectors = useMemo(() => {
    const raw: Array<{ key: string; offsetDeg: number; mm: number | null }> = [
      { key: "front", offsetDeg: 0, mm: hsi?.frontMm ?? null },
      { key: "right", offsetDeg: 90, mm: hsi?.rightMm ?? null },
      { key: "back", offsetDeg: 180, mm: hsi?.backMm ?? null },
      { key: "left", offsetDeg: 270, mm: hsi?.leftMm ?? null },
    ];
    const cx = 88;
    const cy = 71;
    const polar = (r: number, deg: number) => {
      const rad = ((deg - 90) * Math.PI) / 180;
      return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
    };
    const buildArc = (r: number, startDeg: number, endDeg: number) => {
      const p1 = polar(r, startDeg);
      const p2 = polar(r, endDeg);
      return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${r} ${r} 0 0 1 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    };
    const buildBand = (rIn: number, rOut: number, startDeg: number, endDeg: number) => {
      const o1 = polar(rOut, startDeg);
      const o2 = polar(rOut, endDeg);
      const i2 = polar(rIn, endDeg);
      const i1 = polar(rIn, startDeg);
      return `M ${o1.x.toFixed(1)} ${o1.y.toFixed(1)} A ${rOut} ${rOut} 0 0 1 ${o2.x.toFixed(1)} ${o2.y.toFixed(1)} L ${i2.x.toFixed(1)} ${i2.y.toFixed(1)} A ${rIn} ${rIn} 0 0 0 ${i1.x.toFixed(1)} ${i1.y.toFixed(1)} Z`;
    };

    return raw
      .filter((s) => typeof s.mm === "number" && s.mm > 0 && s.mm < 8000)
      .map((s) => {
        const distM = (s.mm as number) / 1000;
        const isDanger = distM < 3.5;
        const centerDeg = headingDeg + s.offsetDeg;
        const startDeg = centerDeg - 32;
        const endDeg = centerDeg + 32;
        const labelPt = polar(60.5, centerDeg);
        return {
          key: s.key,
          distText: `${distM.toFixed(1)}m`,
          isDanger,
          arcPath: buildArc(50, startDeg, endDeg),
          bandPath: buildBand(41, 49.5, startDeg, endDeg),
          labelX: labelPt.x,
          labelY: labelPt.y,
        };
      });
  }, [headingDeg, hsi?.backMm, hsi?.frontMm, hsi?.leftMm, hsi?.rightMm]);

  const upDistM =
    typeof hsi?.upDistanceMm === "number" && hsi.upDistanceMm > 0 && hsi.upDistanceMm < 5000
      ? hsi.upDistanceMm / 1000
      : null;
  const downDistM =
    typeof hsi?.downDistanceMm === "number" && hsi.downDistanceMm > 0 && hsi.downDistanceMm < 3000
      ? hsi.downDistanceMm / 1000
      : null;

  return (
    <VStack
      width={192}
      gap={1}
      padding={2}
      className="rounded-xl border border-white/10 bg-black/65 backdrop-blur-md shadow-lg"
    >
      <HStack justify="between" align="center" width="100%">
        <Text type="supporting" color="secondary" hasTabularNumbers>
          R {radarData.rangeMeters}m ·{" "}
          {radarData.dronePt ? `${radarData.dronePt.dist.toFixed(0)}m` : "--"}
        </Text>
        {trail.length > 0 && (
          <IconButton
            size="sm"
            variant="ghost"
            label="清除轨迹"
            icon={<Icon icon={Ban} size="xsm" />}
            onClick={onClearTrail}
          />
        )}
      </HStack>

      <VStack width="100%" height={142} align="center" justify="center">
        <svg width="176" height="142" viewBox="0 0 176 142">
          <title>机场与飞行器相对位置与避障雷达</title>
          {[16, 31, 46].map((r) => (
            <circle
              key={r}
              cx={88}
              cy={71}
              r={r}
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeDasharray={r === 46 ? undefined : "2.5 2.5"}
              strokeWidth="0.9"
            />
          ))}
          <line
            x1={38}
            y1={71}
            x2={138}
            y2={71}
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="0.8"
          />
          <line
            x1={88}
            y1={21}
            x2={88}
            y2={121}
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="0.8"
          />
          <text
            x={88}
            y={34}
            textAnchor="middle"
            fill="rgba(255,255,255,0.45)"
            fontSize="8"
            fontWeight="600"
            fontFamily="var(--font-family-code)"
          >
            N
          </text>

          {/* 水平四向 HSI 避障空间告警弧与径向距离 */}
          {horizontalSectors.map((sec) => (
            <g key={sec.key}>
              <path
                d={sec.bandPath}
                fill={sec.isDanger ? "rgba(239,68,68,0.2)" : "rgba(245,158,11,0.14)"}
              />
              <path
                d={sec.arcPath}
                fill="none"
                stroke={sec.isDanger ? "#ef4444" : "#f59e0b"}
                strokeWidth={sec.isDanger ? 3 : 2.2}
                strokeLinecap="round"
              />
              <text
                x={sec.labelX}
                y={sec.labelY}
                textAnchor="middle"
                dominantBaseline="central"
                fill={sec.isDanger ? "#fca5a5" : "#fcd34d"}
                fontSize="8.5"
                fontWeight="600"
                fontFamily="var(--font-family-code)"
              >
                {sec.distText}
              </text>
            </g>
          ))}

          {radarData.trailPath && (
            <path
              d={radarData.trailPath}
              fill="none"
              stroke="#fbbf24"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* 机场原点 H */}
          <circle cx={88} cy={71} r={7} fill="rgba(0,0,0,0.8)" stroke="#60a5fa" strokeWidth="1.4" />
          <text x={88} y={74} textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="700">
            H
          </text>

          {/* 飞行器航向箭头 */}
          {radarData.dronePt && (
            <g
              transform={`translate(${radarData.dronePt.x.toFixed(1)}, ${radarData.dronePt.y.toFixed(1)}) rotate(${headingDeg})`}
            >
              <polygon
                points="0,-7 4.8,5 0,2.5 -4.8,5"
                fill="#34d399"
                stroke="#ffffff"
                strokeWidth="0.9"
              />
            </g>
          )}
        </svg>
      </VStack>

      {/* 上下净空告警：单行极简无底框等宽微字，不再堆叠换行胶囊 */}
      {(upDistM !== null || downDistM !== null) && (
        <HStack justify="center" align="center" gap={3} width="100%">
          {upDistM !== null && (
            <Text
              type="supporting"
              weight="medium"
              className={`font-mono tabular-nums whitespace-nowrap ${upDistM < 2 ? "text-red-400" : "text-amber-400"}`}
            >
              {`↑ ${upDistM.toFixed(1)}m`}
            </Text>
          )}
          {downDistM !== null && (
            <Text
              type="supporting"
              weight="medium"
              className={`font-mono tabular-nums whitespace-nowrap ${downDistM < 1.2 ? "text-red-400" : "text-amber-400"}`}
            >
              {`↓ ${downDistM.toFixed(1)}m`}
            </Text>
          )}
        </HStack>
      )}
    </VStack>
  );
});
