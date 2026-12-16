/**
 * Cesium 三维舞台专用高清矢量 Canvas 标绘图标（一次生成、零运行期分配）。
 *
 * 对标 DJI FlightHub 2 / 航空战术 HUD 视觉语言：
 * - 无人机航向机徽（可随 heading 实时旋转，带柔和冰蓝光晕与深色对比描边）
 * - 地面垂足投影微环（配合垂直高度引线强化空间悬浮层次）
 * - 中空激光测距准星（中心完全镂空，绝不遮挡画面焦点目标）
 * - 机场停机坪 H 标识（深色磨砂圆底 + 冰蓝细环）
 */

function createHiDpiCanvas(logicalSize: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  center: number;
} {
  const dpr = 2;
  const canvas = document.createElement("canvas");
  canvas.width = logicalSize * dpr;
  canvas.height = logicalSize * dpr;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(dpr, dpr);
  return { canvas, ctx, center: logicalSize / 2 };
}

/** 航向无人机机徽（机头朝正上方 0°，由 Billboard.rotation 驱动实时航向）。 */
export function createAircraftMarkerCanvas(): HTMLCanvasElement {
  const size = 44;
  const { canvas, ctx, center: c } = createHiDpiCanvas(size);

  // 柔和外发光背晕
  const glow = ctx.createRadialGradient(c, c, 4, c, c, 20);
  glow.addColorStop(0, "rgba(56, 189, 248, 0.48)");
  glow.addColorStop(0.55, "rgba(56, 189, 248, 0.14)");
  glow.addColorStop(1, "rgba(56, 189, 248, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(c, c, 20, 0, Math.PI * 2);
  ctx.fill();

  // 航空流线型航向机翼（尖端指北）
  ctx.save();
  ctx.translate(c, c);
  ctx.beginPath();
  ctx.moveTo(0, -13); // 机头尖端
  ctx.lineTo(10.5, 9.5); // 右翼尾
  ctx.lineTo(0, 5.2); // 机尾内凹
  ctx.lineTo(-10.5, 9.5); // 左翼尾
  ctx.closePath();

  // 深色投影轮廓保证在亮色屋顶与暗色田野上同样清晰
  ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
  ctx.shadowBlur = 4;
  ctx.fillStyle = "#f8fafc";
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = "#0ea5e9";
  ctx.stroke();

  // 中心机身指示点
  ctx.beginPath();
  ctx.arc(0, -1.5, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = "#0284c7";
  ctx.fill();
  ctx.restore();

  return canvas;
}

/** 无人机正下方地面垂足投影微环（橙色，与垂足虚线和航迹呼应）。 */
export function createGroundShadowCanvas(): HTMLCanvasElement {
  const size = 24;
  const { canvas, ctx, center: c } = createHiDpiCanvas(size);

  ctx.beginPath();
  ctx.arc(c, c, 7.5, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(245, 158, 11, 0.16)";
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = "rgba(245, 158, 11, 0.85)";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(c, c, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = "#fbbf24";
  ctx.fill();

  return canvas;
}

/** 中空激光测距准星（中心完全留白不遮挡目标）。 */
export function createLaserReticleCanvas(): HTMLCanvasElement {
  const size = 34;
  const { canvas, ctx, center: c } = createHiDpiCanvas(size);

  ctx.save();
  ctx.translate(c, c);

  // 暗色描边底层，提升复杂地表对比度
  const drawShape = (strokeStyle: string, lineWidth: number) => {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";

    // 中空外环
    ctx.beginPath();
    ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
    ctx.stroke();

    // 四向短刻度线（中心完全留空）
    const inner = 10;
    const outer = 14.5;
    ctx.beginPath();
    ctx.moveTo(0, -inner);
    ctx.lineTo(0, -outer);
    ctx.moveTo(0, inner);
    ctx.lineTo(0, outer);
    ctx.moveTo(-inner, 0);
    ctx.lineTo(-outer, 0);
    ctx.moveTo(inner, 0);
    ctx.lineTo(outer, 0);
    ctx.stroke();
  };

  drawShape("rgba(0, 0, 0, 0.6)", 3.0);
  drawShape("rgba(251, 113, 133, 0.95)", 1.35);

  ctx.restore();
  return canvas;
}

/** 机场停机坪 H 标识徽标。 */
export function createDockHomeCanvas(): HTMLCanvasElement {
  const size = 32;
  const { canvas, ctx, center: c } = createHiDpiCanvas(size);

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
  ctx.shadowBlur = 4;
  ctx.beginPath();
  ctx.arc(c, c, 11.5, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = "#38bdf8";
  ctx.stroke();

  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 12px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("H", c, c + 0.5);
  ctx.restore();

  return canvas;
}
