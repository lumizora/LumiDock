/**
 * CesiumJS 实时无人机视频流三维投影引擎（Projective Video Draping）。
 *
 * 核心技术路径：
 * 1. 每帧在 64 位 Float64 JS 中计算组合矩阵：
 *    M = P_drone * (V_drone * inverse(V_viewer))
 *    彻底消去 ~6378km 地球半径大数导致的 WebGL 32 位浮点抖动（亚毫米级稳定）。
 * 2. 复用单张 GPU Texture，每帧通过 Texture.copyFrom({ source: videoEl }) 原位上传
 *    WebRTC 实时解码帧，避免每帧分配/释放纹理产生显存抖动。
 * 3. PostProcessStage 片元着色器从深度缓冲重构视空间三维坐标，变换到无人机裁剪空间，
 *    叠加表面法线背向剔除（防止视频穿透建筑/山体背面）与边缘柔化、视锥边框。
 */
import * as Cesium from "cesium";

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
  opacity: number;
  showBorder: boolean;
  cullBackface: boolean;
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

in vec2 v_textureCoordinates;

void main(void) {
  vec4 sceneColor = texture(colorTexture, v_textureCoordinates);
  if (u_enabled < 0.5 || u_opacity <= 0.001) {
    out_FragColor = sceneColor;
    return;
  }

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

  // 变换至无人机相机裁剪空间（已在 64 位 JS 中消去地球大坐标偏移）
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

  // 屏幕空间微分估算表面法线，过滤背向无人机的墙面与山体背面，避免画面穿透
  if (u_cullBackface > 0.5) {
    vec3 ddx = dFdx(posEC);
    vec3 ddy = dFdy(posEC);
    vec3 surfaceNormalEC = cross(ddx, ddy);
    float normalLen = length(surfaceNormalEC);
    if (normalLen > 1e-6) {
      surfaceNormalEC /= normalLen;
      vec3 toDrone = normalize(u_dronePosEC - posEC);
      if (dot(surfaceNormalEC, toDrone) < -0.08) {
        out_FragColor = sceneColor;
        return;
      }
    }
  }

  vec2 videoUv = ndc.xy * 0.5 + 0.5;
  vec4 videoColor = texture(u_videoTexture, videoUv);

  float edgeDist = min(min(videoUv.x, 1.0 - videoUv.x), min(videoUv.y, 1.0 - videoUv.y));
  float edgeFade = smoothstep(0.0, 0.01, edgeDist);
  vec3 blended = mix(sceneColor.rgb, videoColor.rgb, u_opacity * edgeFade);

  if (u_showBorder > 0.5) {
    float borderMask = 1.0 - smoothstep(0.002, 0.0055, edgeDist);
    blended = mix(blended, vec3(0.22, 0.88, 1.0), borderMask * 0.85);
  }

  out_FragColor = vec4(blended, sceneColor.a);
}
`;

export interface FrustumFootprintGeometry {
  origin: Cesium.Cartesian3;
  corners: [Cesium.Cartesian3, Cesium.Cartesian3, Cesium.Cartesian3, Cesium.Cartesian3];
  centerHit: Cesium.Cartesian3 | null;
}

export class CesiumVideoProjector {
  private readonly viewer: Cesium.Viewer;
  private readonly droneCamera: Cesium.Camera;
  private readonly stage: Cesium.PostProcessStage;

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

  private fallbackTexture: CesiumInternalTexture | null = null;
  private videoTexture: CesiumInternalTexture | null = null;
  private videoTexWidth = 0;
  private videoTexHeight = 0;

  private config: VideoProjectionConfig = {
    enabled: true,
    opacity: 0.9,
    showBorder: true,
    cullBackface: true,
  };
  private isFrameValid = false;
  private destroyed = false;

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
        u_enabled: () => (this.config.enabled && this.isFrameValid ? 1.0 : 0.0),
        u_cullBackface: () => (this.config.cullBackface ? 1.0 : 0.0),
      },
    });

    viewer.scene.postProcessStages.add(this.stage);
  }

  private getContext(): CesiumInternalContext {
    return (this.viewer.scene as unknown as { context: CesiumInternalContext }).context;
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
   * 1. 更新无人机虚拟相机的外参（WGS84 坐标 + 云台欧拉角）与内参（FOV + 画幅比）
   * 2. 原位上传实时视频纹理
   * 3. 计算 64 位高精度相对变换矩阵与三维视锥地面足迹
   */
  public update(
    pose: VideoProjectionPose | null,
    videoEl: HTMLVideoElement | null,
  ): FrustumFootprintGeometry | null {
    if (this.destroyed || !pose) {
      this.isFrameValid = false;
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
    frustum.far = Math.max(200, pose.farMeters ?? 3500);

    this.droneCamera.setView({
      destination: dronePosWC,
      orientation: {
        heading: Cesium.Math.toRadians(pose.gimbalYawDeg),
        pitch: Cesium.Math.toRadians(pose.gimbalPitchDeg),
        roll: Cesium.Math.toRadians(pose.gimbalRollDeg),
      },
    });

    const viewerCamera = this.viewer.camera;
    // 64 位精度先合并 V_drone * inverse(V_viewer)，消去地球半径大数平移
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

    // 计算无人机在当前观察相机眼空间中的坐标（用于片元法线背向剔除）
    Cesium.Matrix4.multiplyByPoint(viewerCamera.viewMatrix, dronePosWC, this.dronePosEC);

    const hasVideo = this.syncVideoTexture(videoEl);
    this.isFrameValid = hasVideo;

    return this.computeFootprint(dronePosWC, frustum.projectionMatrix, pose.farMeters ?? 1500);
  }

  /**
   * 求解视锥四角射线与地表/地形的交点，供三维视锥线框与地面足迹可视化。
   */
  private computeFootprint(
    origin: Cesium.Cartesian3,
    projectionMatrix: Cesium.Matrix4,
    maxRayDistance: number,
  ): FrustumFootprintGeometry {
    Cesium.Matrix4.multiply(projectionMatrix, this.droneCamera.viewMatrix, this.scratchViewProj);
    Cesium.Matrix4.inverse(this.scratchViewProj, this.scratchInvViewProj);

    const ndcCorners: ReadonlyArray<readonly [number, number]> = [
      [-1, 1], // 左上
      [1, 1], // 右上
      [1, -1], // 右下
      [-1, -1], // 左下
    ];

    const castRay = (ndcX: number, ndcY: number): Cesium.Cartesian3 => {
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

      // 优先与加载的地形表面求交，未命中（如平视天空）则截断在可视射线长度
      const hit = this.viewer.scene.globe.pick(this.scratchRay, this.viewer.scene);
      if (hit) {
        const dist = Cesium.Cartesian3.distance(origin, hit);
        if (dist > 0.5 && dist <= maxRayDistance) {
          return hit;
        }
      }

      const fallbackLen = Math.min(350, maxRayDistance);
      return Cesium.Cartesian3.add(
        origin,
        Cesium.Cartesian3.multiplyByScalar(
          this.scratchRayDir,
          fallbackLen,
          new Cesium.Cartesian3(),
        ),
        new Cesium.Cartesian3(),
      );
    };

    const c0 = castRay(ndcCorners[0]![0], ndcCorners[0]![1]);
    const c1 = castRay(ndcCorners[1]![0], ndcCorners[1]![1]);
    const c2 = castRay(ndcCorners[2]![0], ndcCorners[2]![1]);
    const c3 = castRay(ndcCorners[3]![0], ndcCorners[3]![1]);

    // 中心光轴落点
    const centerRay = new Cesium.Ray(origin, this.droneCamera.directionWC);
    const centerHit = this.viewer.scene.globe.pick(centerRay, this.viewer.scene) ?? null;

    return {
      origin: Cesium.Cartesian3.clone(origin),
      corners: [c0, c1, c2, c3],
      centerHit,
    };
  }

  /** 将 Cesium 主相机瞬移或同步到无人机相机第一人称视角（FPV 校验对齐极好用）。 */
  public syncViewerToDroneCamera(): void {
    if (this.destroyed || !this.isFrameValid) return;
    this.viewer.camera.setView({
      destination: Cesium.Cartesian3.clone(this.droneCamera.positionWC),
      orientation: {
        direction: Cesium.Cartesian3.clone(this.droneCamera.directionWC),
        up: Cesium.Cartesian3.clone(this.droneCamera.upWC),
      },
    });
  }

  public destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    try {
      if (!this.viewer.isDestroyed()) {
        this.viewer.scene.postProcessStages.remove(this.stage);
      }
    } catch {
      /* ignore teardown race */
    }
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
