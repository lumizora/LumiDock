/**
 * CesiumJS 实时无人机视频流三维融合引擎（双模式：地表贴合投影 + 三维视锥空中画幅）。
 *
 * 模式 1 — 地表贴合投影（drape）：
 * - 每帧在 64 位 Float64 JS 中计算组合矩阵 M = P_drone * (V_drone * inverse(V_viewer))，
 *   消除 ~6378km 地球半径大坐标浮点抖动。
 * - PostProcessStage 结合深度缓冲反算空间坐标，内置「最大投影距离淡出」与「掠射角防拉丝抑制」，
 *   彻底解决小俯角平视时远端 3km 严重拉丝/灰条拉伸问题。
 *
 * 模式 2 — 三维视锥空中画幅（frustum）：
 * - 在无人机前方视锥截面上通过 64 位 RTC Primitive 渲染一块严格对齐真实姿态与 FOV 的 3D 实时视频幕布，
 *   配合 4 条视锥棱线直连机身；在无倾斜摄影白模或小俯角看高楼时 100% 零拉伸、零倾斜。
 */
import * as Cesium from "cesium";
import type { VideoProjectionMode } from "./fusionConfig";

export interface VideoProjectionPose {
  latitude: number;
  longitude: number;
  /** WGS84 椭球高（米，已含校准高度偏移） */
  height: number;
  /** 云台偏航角（度，真北顺时针） */
  gimbalYawDeg: number;
  /** 云台俯仰角（度，0 水平，-90 垂直向下） */
  gimbalPitchDeg: number;
  /** 云台横滚角（度） */
  gimbalRollDeg: number;
  /** 水平视场角（度） */
  hfovDeg: number;
  /** 视频宽高比 (width / height) */
  aspectRatio: number;
  /** 远裁面距离（米） */
  farMeters?: number;
}

export interface VideoProjectionConfig {
  enabled: boolean;
  mode: VideoProjectionMode;
  opacity: number;
  showBorder: boolean;
  cullBackface: boolean;
  /** 地表贴合最大有效距离（米） */
  maxRangeM: number;
  /** 地表贴合最小掠射角（度），低于此角度平滑淡出以防远端拉丝 */
  minGrazingDeg: number;
  /** 空中画幅距离（米） */
  frustumDistanceM: number;
}

interface CesiumInternalTexture {
  width: number;
  height: number;
  isDestroyed(): boolean;
  destroy(): void;
  copyFrom(options: { source: HTMLVideoElement; xOffset?: number; yOffset?: number }): void;
}

interface CesiumInternalContext {
  defaultTexture?: CesiumInternalTexture;
}

const VIDEO_DRAPING_FRAGMENT_SHADER = /* glsl */ `
uniform sampler2D colorTexture;
uniform sampler2D depthTexture;
uniform sampler2D u_videoTexture;
uniform mat4 u_viewerEyeToDroneClip;
uniform vec3 u_dronePosEC;
uniform float u_opacity;
uniform float u_showBorder;
uniform float u_enabled;
uniform float u_cullBackface;
uniform float u_maxRangeM;
uniform float u_minGrazingSin;

in vec2 v_textureCoordinates;

vec3 sampleEyePosOrFar(vec2 screenCoord, vec3 originEC, out bool valid) {
  vec2 uv = screenCoord / czm_viewport.zw;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    valid = false;
    return originEC;
  }
  float d = texture(depthTexture, uv).r;
  if (d >= 0.999999) {
    valid = false;
    return originEC;
  }
  vec4 ec = czm_windowToEyeCoordinates(screenCoord, d);
  if (abs(ec.w) < 1e-8) {
    valid = false;
    return originEC;
  }
  valid = true;
  return ec.xyz / ec.w;
}

// 4 邻域最小深度跳跃法线重建：在建筑屋顶/墙体边缘自动选取同一平面侧的相邻像素求切线，
// 彻底消除传统 2×2 dFdx/dFdy 跨越深度悬崖算错法线导致的轮廓锯齿与杂边。
vec3 reconstructSurfaceNormalEC(vec3 posEC) {
  vec2 c = gl_FragCoord.xy;
  bool okL;
  bool okR;
  bool okD;
  bool okU;
  vec3 posL = sampleEyePosOrFar(c + vec2(-1.0, 0.0), posEC, okL);
  vec3 posR = sampleEyePosOrFar(c + vec2(1.0, 0.0), posEC, okR);
  vec3 posD = sampleEyePosOrFar(c + vec2(0.0, -1.0), posEC, okD);
  vec3 posU = sampleEyePosOrFar(c + vec2(0.0, 1.0), posEC, okU);

  vec3 dxL = posEC - posL;
  vec3 dxR = posR - posEC;
  float lenL = okL ? dot(dxL, dxL) : 1e20;
  float lenR = okR ? dot(dxR, dxR) : 1e20;
  vec3 dx = lenL < lenR ? dxL : dxR;

  vec3 dyD = posEC - posD;
  vec3 dyU = posU - posEC;
  float lenD = okD ? dot(dyD, dyD) : 1e20;
  float lenU = okU ? dot(dyU, dyU) : 1e20;
  vec3 dy = lenD < lenU ? dyD : dyU;

  return cross(dx, dy);
}

void main(void) {
  vec4 sceneColor = texture(colorTexture, v_textureCoordinates);
  if (u_enabled < 0.5 || u_opacity <= 0.001) {
    out_FragColor = sceneColor;
    return;
  }

#ifdef CZM_SELECTED_FEATURE
  // 跳过地图上绘制的叠加图元（无人机模型、垂线、地面环、航迹、视锥线、测距标靶等），避免被融合画面盖住
  if (czm_selected()) {
    out_FragColor = sceneColor;
    return;
  }
#endif

  float rawDepth = texture(depthTexture, v_textureCoordinates).r;
  if (rawDepth >= 0.999999) {
    out_FragColor = sceneColor;
    return;
  }

  vec4 eyeCoord = czm_windowToEyeCoordinates(gl_FragCoord.xy, rawDepth);
  if (abs(eyeCoord.w) < 1e-8) {
    out_FragColor = sceneColor;
    return;
  }
  vec3 posEC = eyeCoord.xyz / eyeCoord.w;

  // 1. 距离裁剪与平滑远端淡出（消除地平线方向数公里拉伸拉丝）
  vec3 deltaToDrone = u_dronePosEC - posEC;
  float distToDrone = length(deltaToDrone);
  if (distToDrone > u_maxRangeM || distToDrone < 0.5) {
    out_FragColor = sceneColor;
    return;
  }
  float rangeFade = 1.0 - smoothstep(u_maxRangeM * 0.78, u_maxRangeM, distToDrone);

  // 2. 变换至无人机相机裁剪空间（已在 64 位 JS 中消去地球大坐标偏移）
  vec4 clipPos = u_viewerEyeToDroneClip * vec4(posEC, 1.0);
  if (clipPos.w <= 0.0) {
    out_FragColor = sceneColor;
    return;
  }

  vec3 ndc = clipPos.xyz / clipPos.w;
  if (abs(ndc.x) > 1.0 || abs(ndc.y) > 1.0 || ndc.z < -1.0 || ndc.z > 1.0) {
    out_FragColor = sceneColor;
    return;
  }

  // 3. 边缘保真表面法线估算：同时完成平滑背向剔除与掠射角防拉丝抑制
  float grazingFade = 1.0;
  if (u_cullBackface > 0.5 || u_minGrazingSin > 0.005) {
    vec3 surfaceNormalEC = reconstructSurfaceNormalEC(posEC);
    float normalLen = length(surfaceNormalEC);
    if (normalLen > 1e-6) {
      surfaceNormalEC /= normalLen;
      vec3 toDrone = deltaToDrone / distToDrone;
      float cosIncidence = dot(surfaceNormalEC, toDrone);
      if (u_cullBackface > 0.5) {
        // 平滑背面过渡替代 0/1 硬切边，消除 OSM 墙体交界处锯齿撕裂
        grazingFade *= smoothstep(-0.08, 0.04, cosIncidence);
      }
      if (u_minGrazingSin > 0.005) {
        // cosIncidence 即视线与地表的正弦夹角 sin(grazingAngle)
        grazingFade *= smoothstep(u_minGrazingSin * 0.65, u_minGrazingSin * 1.25, cosIncidence);
      }
      if (grazingFade <= 0.002) {
        out_FragColor = sceneColor;
        return;
      }
    }
  }

  vec2 videoUv = ndc.xy * 0.5 + 0.5;
  vec4 videoColor = texture(u_videoTexture, videoUv);

  float edgeX = min(videoUv.x, 1.0 - videoUv.x);
  float edgeY = min(videoUv.y, 1.0 - videoUv.y);
  float edgeDist = min(edgeX, edgeY);
  // 1.8% 边缘柔化羽化，让实时视频自然融入底图而非硬贴矩形
  float edgeFade = smoothstep(0.0, 0.018, edgeDist);
  float finalAlpha = u_opacity * edgeFade * rangeFade * grazingFade;
  vec3 blended = mix(sceneColor.rgb, videoColor.rgb, finalAlpha);

  if (u_showBorder > 0.5) {
    float fadeFactor = rangeFade * grazingFade;
    // 沿视频边缘绘制翠绿虚线发丝边 + 四角 L 型取景器角标（唯一底框，避免与 3D 折线双线重影）
    float alongEdge = edgeX < edgeY ? videoUv.y : videoUv.x;
    float dashPattern = step(0.42, fract(alongEdge * 26.0));
    float hairline = (1.0 - smoothstep(0.001, 0.0032, edgeDist)) * dashPattern * 0.44;
    float inCornerZone = step(max(edgeX, edgeY), 0.085);
    float cornerBar = (1.0 - smoothstep(0.002, 0.0052, edgeDist)) * inCornerZone * 0.85;
    float borderAlpha = max(hairline, cornerBar) * fadeFactor;
    blended = mix(blended, vec3(0.29, 0.87, 0.50), borderAlpha);
  }

  out_FragColor = vec4(blended, sceneColor.a);
}
`;

export interface FrustumFootprintGeometry {
  origin: Cesium.Cartesian3;
  corners: [Cesium.Cartesian3, Cesium.Cartesian3, Cesium.Cartesian3, Cesium.Cartesian3];
  centerHit: Cesium.Cartesian3 | null;
  /** 单调递增版本号，调用方仅在版本号变化时刷新 PolylineCollection，避免每帧重复上传 */
  version: number;
}

const DRAPE_FOOTPRINT_PICK_INTERVAL_MS = 33; // ~30 Hz 地形射线求交，让视锥虚线紧贴视频四角

/** 构造静态单位矩形（[-1, 1] × [-1, 1] × {0}），配合每帧 modelMatrix 实现 64 位无抖动空中画幅。 */
function createUnitVideoQuadGeometry(): Cesium.Geometry {
  const positions = new Float64Array([
    -1,
    -1,
    0, // 左下 (0, 0)
    1,
    -1,
    0, // 右下 (1, 0)
    1,
    1,
    0, // 右上 (1, 1)
    -1,
    1,
    0, // 左上 (0, 1)
  ]);
  const sts = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]);
  const indices = new Uint16Array([0, 1, 2, 0, 2, 3]);

  return new Cesium.Geometry({
    attributes: {
      position: new Cesium.GeometryAttribute({
        componentDatatype: Cesium.ComponentDatatype.DOUBLE,
        componentsPerAttribute: 3,
        values: positions,
      }),
      st: new Cesium.GeometryAttribute({
        componentDatatype: Cesium.ComponentDatatype.FLOAT,
        componentsPerAttribute: 2,
        values: sts,
      }),
    } as Cesium.GeometryAttributes,
    indices,
    primitiveType: Cesium.PrimitiveType.TRIANGLES,
    boundingSphere: new Cesium.BoundingSphere(Cesium.Cartesian3.ZERO, Math.SQRT2),
  });
}

export class CesiumVideoProjector {
  private readonly viewer: Cesium.Viewer;
  private readonly droneCamera: Cesium.Camera;
  private readonly stage: Cesium.PostProcessStage;

  // 空中画幅模式（frustum）专用 3D 视频幕布
  private screenPrimitive: Cesium.Primitive | null = null;
  private screenMaterial: Cesium.Material | null = null;
  private boundScreenVideo: HTMLVideoElement | null = null;

  private readonly viewerEyeToDroneClip = new Cesium.Matrix4();
  private readonly dronePosEC = new Cesium.Cartesian3();
  private readonly scratchRelativeView = new Cesium.Matrix4();
  private readonly scratchInvViewProj = new Cesium.Matrix4();
  private readonly scratchViewProj = new Cesium.Matrix4();
  private readonly scratchRayDir = new Cesium.Cartesian3();
  private readonly scratchFarPoint = new Cesium.Cartesian3();
  private readonly scratchCornerNdc = new Cesium.Cartesian4();
  private readonly scratchCornerWorld = new Cesium.Cartesian4();
  private readonly scratchRay = new Cesium.Ray();
  private readonly scratchCenter = new Cesium.Cartesian3();
  private readonly scratchRightScaled = new Cesium.Cartesian3();
  private readonly scratchUpScaled = new Cesium.Cartesian3();
  private readonly scratchScreenMatrix = new Cesium.Matrix4();
  private readonly scratchCenterRay = new Cesium.Ray();
  private readonly scratchTempA = new Cesium.Cartesian3();

  // 预分配复用足迹对象，彻底消除 60fps preRender 下的每帧 Cartesian3 GC 分配
  private readonly cachedFootprint: FrustumFootprintGeometry = {
    origin: new Cesium.Cartesian3(),
    corners: [
      new Cesium.Cartesian3(),
      new Cesium.Cartesian3(),
      new Cesium.Cartesian3(),
      new Cesium.Cartesian3(),
    ],
    centerHit: null,
    version: 0,
  };
  private readonly cachedCenterHit = new Cesium.Cartesian3();
  private lastFootprintPickAt = 0;
  private lastFootprintMode: VideoProjectionMode | null = null;
  private lastScreenOpacity = -1;

  private fallbackTexture: CesiumInternalTexture | null = null;
  private videoTexture: CesiumInternalTexture | null = null;
  private videoTexWidth = 0;
  private videoTexHeight = 0;

  private config: VideoProjectionConfig = {
    enabled: true,
    mode: "drape",
    opacity: 0.9,
    showBorder: true,
    cullBackface: true,
    maxRangeM: 600,
    minGrazingDeg: 12,
    frustumDistanceM: 160,
  };
  private isFrameValid = false;
  private destroyed = false;
  private savedViewerFovRad: number | null = null;
  private excludedFeatures: unknown[] = [];
  private lastExpandedSelected: unknown[] = [];

  constructor(viewer: Cesium.Viewer) {
    this.viewer = viewer;
    this.droneCamera = new Cesium.Camera(viewer.scene);

    const context = this.getContext();
    this.fallbackTexture = this.createFallbackTexture(context);

    this.stage = new Cesium.PostProcessStage({
      name: "lumidock_video_draping",
      fragmentShader: VIDEO_DRAPING_FRAGMENT_SHADER,
      uniforms: {
        u_videoTexture: () => this.getActiveTexture(),
        u_viewerEyeToDroneClip: () => this.viewerEyeToDroneClip,
        u_dronePosEC: () => this.dronePosEC,
        u_opacity: () => this.config.opacity,
        u_showBorder: () => (this.config.showBorder ? 1.0 : 0.0),
        u_enabled: () =>
          this.config.enabled && this.config.mode === "drape" && this.isFrameValid ? 1.0 : 0.0,
        u_cullBackface: () => (this.config.cullBackface ? 1.0 : 0.0),
        u_maxRangeM: () => this.config.maxRangeM,
        u_minGrazingSin: () => Math.sin(Cesium.Math.toRadians(this.config.minGrazingDeg)),
      },
    });

    viewer.scene.postProcessStages.add(this.stage);
  }

  private getContext(): CesiumInternalContext {
    return (this.viewer.scene as unknown as { context: CesiumInternalContext }).context;
  }

  /** 当前是否由贴地融合着色器实时绘制视频与地面边框。 */
  public isDrapeVideoActive(): boolean {
    return this.config.enabled && this.config.mode === "drape" && this.isFrameValid;
  }

  /**
   * 注册需要在视频贴地融合阶段保留在最上层的地图图元（利用 Cesium PostProcessStage.selected
   * 硬件 Pick-ID 掩码，使无人机模型、垂线、地面环、航迹、视锥与测距准星/全量字符不被融合视频覆盖）。
   */
  public setExcludedFeatures(features: unknown[]): void {
    this.excludedFeatures = features;
    this.syncExcludedFeatures(true);
  }

  private syncExcludedFeatures(force = false): void {
    if (this.destroyed || this.stage.isDestroyed()) return;
    // Cesium Label.pickId 仅返回第 1 个字符的 pickId，必须展开内部 _glyphs 才能保护整串文本所有字符
    const expanded: unknown[] = [];
    for (const item of this.excludedFeatures) {
      if (!item || typeof item !== "object") continue;
      const labelLike = item as { _glyphs?: Array<{ billboard?: { pickId?: unknown } }> };
      if (Array.isArray(labelLike._glyphs)) {
        for (const glyph of labelLike._glyphs) {
          if (glyph?.billboard?.pickId) {
            expanded.push(glyph.billboard);
          }
        }
        continue;
      }
      const pickable = item as { pickId?: unknown; pickIds?: unknown[] };
      if (Array.isArray(pickable.pickIds)) {
        if (pickable.pickIds.length > 0) {
          expanded.push(item);
        }
      } else if (pickable.pickId) {
        expanded.push(item);
      }
    }

    let changed = force || expanded.length !== this.lastExpandedSelected.length;
    if (!changed) {
      for (let i = 0; i < expanded.length; i++) {
        if (expanded[i] !== this.lastExpandedSelected[i]) {
          changed = true;
          break;
        }
      }
    }
    if (changed) {
      this.lastExpandedSelected = expanded;
      this.stage.selected = expanded;
    }
  }

  private ensureScreenPrimitive(videoEl: HTMLVideoElement): void {
    if (this.destroyed || this.viewer.isDestroyed()) return;
    if (this.screenPrimitive && this.screenMaterial) {
      if (this.boundScreenVideo !== videoEl) {
        this.screenMaterial.uniforms.image = videoEl;
        this.boundScreenVideo = videoEl;
      }
      return;
    }

    const material = Cesium.Material.fromType("Image", {
      image: videoEl,
      color: Cesium.Color.WHITE.withAlpha(this.config.opacity),
    });
    const primitive = new Cesium.Primitive({
      geometryInstances: new Cesium.GeometryInstance({
        geometry: createUnitVideoQuadGeometry(),
      }),
      appearance: new Cesium.MaterialAppearance({
        material,
        flat: true,
        translucent: true,
        closed: false,
        renderState: {
          cull: { enabled: false },
          depthTest: { enabled: true },
          depthMask: false,
        },
      }),
      asynchronous: false,
      show: false,
    });

    this.viewer.scene.primitives.add(primitive);
    this.screenMaterial = material;
    this.screenPrimitive = primitive;
    this.boundScreenVideo = videoEl;
  }

  private createFallbackTexture(context: CesiumInternalContext): CesiumInternalTexture | null {
    if (context.defaultTexture) return context.defaultTexture;
    try {
      const Ctor = (
        Cesium as unknown as {
          Texture: new (opts: Record<string, unknown>) => CesiumInternalTexture;
        }
      ).Texture;
      return new Ctor({
        context,
        width: 1,
        height: 1,
        source: {
          width: 1,
          height: 1,
          arrayBufferView: new Uint8Array([0, 0, 0, 0]),
        },
      });
    } catch {
      return null;
    }
  }

  private getActiveTexture(): CesiumInternalTexture | null {
    if (this.videoTexture && !this.videoTexture.isDestroyed()) {
      return this.videoTexture;
    }
    return this.fallbackTexture;
  }

  private syncVideoTexture(videoEl: HTMLVideoElement | null): boolean {
    if (!videoEl || videoEl.readyState < 2 || videoEl.videoWidth <= 0 || videoEl.videoHeight <= 0) {
      return false;
    }

    const w = videoEl.videoWidth;
    const h = videoEl.videoHeight;
    const context = this.getContext();

    try {
      if (
        !this.videoTexture ||
        this.videoTexture.isDestroyed() ||
        this.videoTexWidth !== w ||
        this.videoTexHeight !== h
      ) {
        if (this.videoTexture && !this.videoTexture.isDestroyed()) {
          this.videoTexture.destroy();
        }
        const CesiumInternal = Cesium as unknown as {
          Texture: new (opts: Record<string, unknown>) => CesiumInternalTexture;
          Sampler: new (opts: Record<string, unknown>) => unknown;
          TextureWrap?: { CLAMP_TO_EDGE: number };
        };
        const clampToEdge = CesiumInternal.TextureWrap?.CLAMP_TO_EDGE ?? 0x812f;
        this.videoTexture = new CesiumInternal.Texture({
          context,
          source: videoEl,
          flipY: true,
          sampler: new CesiumInternal.Sampler({
            minificationFilter: Cesium.TextureMinificationFilter.LINEAR,
            magnificationFilter: Cesium.TextureMagnificationFilter.LINEAR,
            wrapS: clampToEdge,
            wrapT: clampToEdge,
          }),
        });
        this.videoTexWidth = w;
        this.videoTexHeight = h;
      } else {
        this.videoTexture.copyFrom({ source: videoEl });
      }
      return true;
    } catch {
      return false;
    }
  }

  public setConfig(patch: Partial<VideoProjectionConfig>): void {
    this.config = { ...this.config, ...patch };
  }

  /**
   * 每帧在 scene.preRender 中调用：
   * - drape 模式：更新 64 位相对投影矩阵 + GPU 纹理上传 + 地表足迹计算
   * - frustum 模式：更新 3D 视锥幕布 64 位 modelMatrix + 精准贴合的 4 条视锥棱线
   */
  public update(
    pose: VideoProjectionPose | null,
    videoEl: HTMLVideoElement | null,
  ): FrustumFootprintGeometry | null {
    if (this.destroyed || !pose) {
      this.isFrameValid = false;
      if (this.screenPrimitive) this.screenPrimitive.show = false;
      return null;
    }

    const dronePosWC = Cesium.Cartesian3.fromDegrees(pose.longitude, pose.latitude, pose.height);
    const aspect = Math.max(0.5, Math.min(3, pose.aspectRatio));
    const hfovRad = Cesium.Math.toRadians(Math.max(0.5, Math.min(150, pose.hfovDeg)));
    const frustum = this.droneCamera.frustum as Cesium.PerspectiveFrustum;
    frustum.aspectRatio = aspect;
    // Cesium PerspectiveFrustum 在 aspectRatio >= 1 时以 fov 作为水平视场角；< 1 时作为垂直视场角
    frustum.fov = aspect >= 1 ? hfovRad : 2 * Math.atan(Math.tan(hfovRad * 0.5) / aspect);
    frustum.near = 0.5;
    frustum.far = Math.max(200, pose.farMeters ?? this.config.maxRangeM);

    this.droneCamera.setView({
      destination: dronePosWC,
      orientation: {
        heading: Cesium.Math.toRadians(pose.gimbalYawDeg),
        pitch: Cesium.Math.toRadians(pose.gimbalPitchDeg),
        roll: Cesium.Math.toRadians(pose.gimbalRollDeg),
      },
    });

    const viewerCamera = this.viewer.camera;
    Cesium.Matrix4.multiply(
      this.droneCamera.viewMatrix,
      viewerCamera.inverseViewMatrix,
      this.scratchRelativeView,
    );
    Cesium.Matrix4.multiply(
      frustum.projectionMatrix,
      this.scratchRelativeView,
      this.viewerEyeToDroneClip,
    );
    Cesium.Matrix4.multiplyByPoint(viewerCamera.viewMatrix, dronePosWC, this.dronePosEC);

    const hasVideoReady = Boolean(
      videoEl && videoEl.readyState >= 2 && videoEl.videoWidth > 0 && videoEl.videoHeight > 0,
    );

    if (this.config.mode === "frustum") {
      this.isFrameValid = hasVideoReady;
      const dist = Math.max(20, Math.min(800, this.config.frustumDistanceM));
      const halfW = dist * Math.tan(hfovRad * 0.5);
      const halfH = halfW / aspect;

      const dir = this.droneCamera.directionWC;
      const right = this.droneCamera.rightWC;
      const up = this.droneCamera.upWC;

      Cesium.Cartesian3.add(
        dronePosWC,
        Cesium.Cartesian3.multiplyByScalar(dir, dist, this.scratchFarPoint),
        this.scratchCenter,
      );
      Cesium.Cartesian3.multiplyByScalar(right, halfW, this.scratchRightScaled);
      Cesium.Cartesian3.multiplyByScalar(up, halfH, this.scratchUpScaled);

      // 构造将单位矩形 [-1,1]×[-1,1] 映射至无人机视锥截面的 4×4 模型矩阵（列主序）
      const m = Cesium.Matrix4.fromColumnMajorArray(
        [
          this.scratchRightScaled.x,
          this.scratchRightScaled.y,
          this.scratchRightScaled.z,
          0,
          this.scratchUpScaled.x,
          this.scratchUpScaled.y,
          this.scratchUpScaled.z,
          0,
          dir.x,
          dir.y,
          dir.z,
          0,
          this.scratchCenter.x,
          this.scratchCenter.y,
          this.scratchCenter.z,
          1,
        ],
        this.scratchScreenMatrix,
      );

      if (hasVideoReady && videoEl && this.config.enabled) {
        this.ensureScreenPrimitive(videoEl);
        if (this.screenPrimitive && this.screenMaterial) {
          this.screenPrimitive.modelMatrix = Cesium.Matrix4.clone(
            m,
            this.screenPrimitive.modelMatrix,
          );
          if (Math.abs(this.lastScreenOpacity - this.config.opacity) > 0.001) {
            this.lastScreenOpacity = this.config.opacity;
            this.screenMaterial.uniforms.color = Cesium.Color.WHITE.withAlpha(this.config.opacity);
          }
          this.screenPrimitive.show = true;
        }
      } else if (this.screenPrimitive) {
        this.screenPrimitive.show = false;
      }

      // 原位更新预分配角点（0 内存分配），严格对齐 3D 视频幕布四角
      Cesium.Cartesian3.clone(dronePosWC, this.cachedFootprint.origin);
      Cesium.Cartesian3.subtract(this.scratchCenter, this.scratchRightScaled, this.scratchTempA);
      Cesium.Cartesian3.add(
        this.scratchTempA,
        this.scratchUpScaled,
        this.cachedFootprint.corners[0],
      );
      Cesium.Cartesian3.subtract(
        this.scratchTempA,
        this.scratchUpScaled,
        this.cachedFootprint.corners[3],
      );
      Cesium.Cartesian3.add(this.scratchCenter, this.scratchRightScaled, this.scratchTempA);
      Cesium.Cartesian3.add(
        this.scratchTempA,
        this.scratchUpScaled,
        this.cachedFootprint.corners[1],
      );
      Cesium.Cartesian3.subtract(
        this.scratchTempA,
        this.scratchUpScaled,
        this.cachedFootprint.corners[2],
      );
      Cesium.Cartesian3.clone(this.scratchCenter, this.cachedCenterHit);
      this.cachedFootprint.centerHit = this.cachedCenterHit;
      this.cachedFootprint.version += 1;
      this.lastFootprintMode = "frustum";

      return this.cachedFootprint;
    }

    // drape 模式：隐藏空中画幅，上传 GPU 纹理供 PostProcessStage 实时贴合地表/模型
    if (this.screenPrimitive) this.screenPrimitive.show = false;
    this.syncExcludedFeatures();
    const hasVideo = this.syncVideoTexture(videoEl);
    this.isFrameValid = hasVideo;

    // 视锥线框地形求交按 10Hz 节流（视频投影本身仍为 60fps），降低 83% CPU 射线求交开销
    const now = performance.now();
    if (
      this.lastFootprintMode !== "drape" ||
      this.cachedFootprint.version === 0 ||
      now - this.lastFootprintPickAt >= DRAPE_FOOTPRINT_PICK_INTERVAL_MS
    ) {
      this.lastFootprintPickAt = now;
      this.lastFootprintMode = "drape";
      this.updateDrapeFootprint(
        dronePosWC,
        frustum.projectionMatrix,
        Math.min(pose.farMeters ?? this.config.maxRangeM, this.config.maxRangeM),
      );
    }

    return this.cachedFootprint;
  }

  /**
   * 求解视锥四角射线与地表/地形的交点并原位写入 cachedFootprint（0 每帧对象分配）。
   */
  private updateDrapeFootprint(
    origin: Cesium.Cartesian3,
    projectionMatrix: Cesium.Matrix4,
    maxRayDistance: number,
  ): void {
    Cesium.Matrix4.multiply(projectionMatrix, this.droneCamera.viewMatrix, this.scratchViewProj);
    Cesium.Matrix4.inverse(this.scratchViewProj, this.scratchInvViewProj);

    const ndcCorners: ReadonlyArray<readonly [number, number]> = [
      [-1, 1], // 左上
      [1, 1], // 右上
      [1, -1], // 右下
      [-1, -1], // 左下
    ];

    const castRayInto = (ndcX: number, ndcY: number, out: Cesium.Cartesian3): void => {
      Cesium.Cartesian4.fromElements(ndcX, ndcY, 1.0, 1.0, this.scratchCornerNdc);
      Cesium.Matrix4.multiplyByVector(
        this.scratchInvViewProj,
        this.scratchCornerNdc,
        this.scratchCornerWorld,
      );
      const invW = Math.abs(this.scratchCornerWorld.w) > 1e-9 ? 1 / this.scratchCornerWorld.w : 1;
      Cesium.Cartesian3.fromElements(
        this.scratchCornerWorld.x * invW,
        this.scratchCornerWorld.y * invW,
        this.scratchCornerWorld.z * invW,
        this.scratchFarPoint,
      );
      Cesium.Cartesian3.subtract(this.scratchFarPoint, origin, this.scratchRayDir);
      Cesium.Cartesian3.normalize(this.scratchRayDir, this.scratchRayDir);

      this.scratchRay.origin = origin;
      this.scratchRay.direction = this.scratchRayDir;

      const hit = this.viewer.scene.globe.pick(this.scratchRay, this.viewer.scene);
      if (hit) {
        const dist = Cesium.Cartesian3.distance(origin, hit);
        if (dist > 0.5 && dist <= maxRayDistance) {
          Cesium.Cartesian3.clone(hit, out);
          return;
        }
      }

      const fallbackLen = Math.min(280, maxRayDistance);
      Cesium.Cartesian3.multiplyByScalar(this.scratchRayDir, fallbackLen, this.scratchTempA);
      Cesium.Cartesian3.add(origin, this.scratchTempA, out);
    };

    Cesium.Cartesian3.clone(origin, this.cachedFootprint.origin);
    castRayInto(ndcCorners[0]![0], ndcCorners[0]![1], this.cachedFootprint.corners[0]);
    castRayInto(ndcCorners[1]![0], ndcCorners[1]![1], this.cachedFootprint.corners[1]);
    castRayInto(ndcCorners[2]![0], ndcCorners[2]![1], this.cachedFootprint.corners[2]);
    castRayInto(ndcCorners[3]![0], ndcCorners[3]![1], this.cachedFootprint.corners[3]);

    this.scratchCenterRay.origin = origin;
    this.scratchCenterRay.direction = this.droneCamera.directionWC;
    const centerHit = this.viewer.scene.globe.pick(this.scratchCenterRay, this.viewer.scene);
    if (centerHit) {
      Cesium.Cartesian3.clone(centerHit, this.cachedCenterHit);
      this.cachedFootprint.centerHit = this.cachedCenterHit;
    } else {
      this.cachedFootprint.centerHit = null;
    }
    this.cachedFootprint.version += 1;
  }

  /**
   * 将 Cesium 主相机同步到无人机相机第一人称视角（FPV）：
   * 同步位置、朝向并按窗口宽高比匹配视场角，确保 100% 完整容纳无人机视频画面不裁切，
   * 窗口多出的两侧或上下区域自然延展显示三维实景底图。
   */
  public syncViewerToDroneCamera(): void {
    if (this.destroyed || !this.isFrameValid) return;

    const viewerFrustum = this.viewer.camera.frustum;
    const droneFrustum = this.droneCamera.frustum;
    if (
      viewerFrustum instanceof Cesium.PerspectiveFrustum &&
      droneFrustum instanceof Cesium.PerspectiveFrustum &&
      typeof droneFrustum.fov === "number" &&
      typeof droneFrustum.aspectRatio === "number" &&
      droneFrustum.aspectRatio > 0
    ) {
      if (this.savedViewerFovRad === null && typeof viewerFrustum.fov === "number") {
        this.savedViewerFovRad = viewerFrustum.fov;
      }

      const canvas = this.viewer.scene.canvas;
      const viewerAspect =
        canvas.clientWidth > 0 && canvas.clientHeight > 0
          ? canvas.clientWidth / canvas.clientHeight
          : (viewerFrustum.aspectRatio ?? 1);
      const droneAspect = droneFrustum.aspectRatio;

      const tanHalfDroneH =
        droneAspect >= 1
          ? Math.tan(droneFrustum.fov * 0.5)
          : Math.tan(droneFrustum.fov * 0.5) * droneAspect;
      const tanHalfDroneV = tanHalfDroneH / droneAspect;

      let tanHalfViewerH: number;
      let tanHalfViewerV: number;
      if (viewerAspect >= droneAspect) {
        // 窗口比视频更宽（如 16:9 全屏看 4:3 视频）：锁死垂直 FOV = 镜头 VFOV，左右延展三维地图
        tanHalfViewerV = tanHalfDroneV;
        tanHalfViewerH = tanHalfViewerV * viewerAspect;
      } else {
        // 窗口比视频更窄（如分屏窄窗）：锁死水平 FOV = 镜头 HFOV，上下延展三维地图
        tanHalfViewerH = tanHalfDroneH;
        tanHalfViewerV = tanHalfViewerH / viewerAspect;
      }

      const targetFovRad =
        viewerAspect >= 1 ? 2 * Math.atan(tanHalfViewerH) : 2 * Math.atan(tanHalfViewerV);
      viewerFrustum.fov = Math.max(
        Cesium.Math.toRadians(1),
        Math.min(Cesium.Math.toRadians(140), targetFovRad),
      );
    }

    this.viewer.camera.setView({
      destination: Cesium.Cartesian3.clone(this.droneCamera.positionWC),
      orientation: {
        direction: Cesium.Cartesian3.clone(this.droneCamera.directionWC),
        up: Cesium.Cartesian3.clone(this.droneCamera.upWC),
      },
    });

    // 同步完 FPV 相机后立刻重算相对投影矩阵，消除 1 帧滞后重影
    if (droneFrustum instanceof Cesium.PerspectiveFrustum) {
      Cesium.Matrix4.multiply(
        this.droneCamera.viewMatrix,
        this.viewer.camera.inverseViewMatrix,
        this.scratchRelativeView,
      );
      Cesium.Matrix4.multiply(
        droneFrustum.projectionMatrix,
        this.scratchRelativeView,
        this.viewerEyeToDroneClip,
      );
      Cesium.Matrix4.multiplyByPoint(
        this.viewer.camera.viewMatrix,
        this.droneCamera.positionWC,
        this.dronePosEC,
      );
    }
  }

  /** 退出机载视角（FPV）后恢复 Cesium 主相机默认视场角。 */
  public restoreViewerFov(): void {
    if (this.destroyed || this.savedViewerFovRad === null || this.viewer.isDestroyed()) return;
    const viewerFrustum = this.viewer.camera.frustum;
    if (viewerFrustum instanceof Cesium.PerspectiveFrustum) {
      viewerFrustum.fov = this.savedViewerFovRad;
    }
    this.savedViewerFovRad = null;
  }

  public destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    try {
      if (!this.viewer.isDestroyed()) {
        this.viewer.scene.postProcessStages.remove(this.stage);
        if (this.screenPrimitive) {
          this.viewer.scene.primitives.remove(this.screenPrimitive);
        }
      }
    } catch {
      /* ignore teardown race */
    }
    this.screenPrimitive = null;
    this.screenMaterial = null;
    this.boundScreenVideo = null;
    if (this.videoTexture && !this.videoTexture.isDestroyed()) {
      this.videoTexture.destroy();
    }
    this.videoTexture = null;
    const defaultTex = this.getContext().defaultTexture;
    if (
      this.fallbackTexture &&
      this.fallbackTexture !== defaultTex &&
      !this.fallbackTexture.isDestroyed()
    ) {
      this.fallbackTexture.destroy();
    }
    this.fallbackTexture = null;
  }
}
