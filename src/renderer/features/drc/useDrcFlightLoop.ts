/**
 * DRC 实时飞控心跳、杆量定频下发与安全熔断 Hook。
 *
 * 硬性安全保障：
 * 1. 只读模式下 100% 禁止下发任何 drc/down 报文
 * 2. 窗口失焦（blur）、页面隐藏（visibilitychange）、MQTT 断连或切换回只读模式时，
 *    立即将所有杆量归零至 1024 并补发一帧中立帧后停发（<100ms 截断）
 * 3. 键盘映射在焦点位于输入框/弹窗时自动暂停；Space 键随时可触发紧急刹停悬停
 * 4. 原生兼容标准 Gamepad API 手柄（左摇杆油门/偏航，右摇杆俯仰/横滚）
 */
import {
  axesToDroneVelocity,
  axesToStickState,
  buildDrcHeartbeatPayload,
  buildDroneControlPayload,
  buildStickControlPayload,
  createNeutralStick,
  createZeroAxes,
  DRC_CONTROL_INTERVAL_MS,
  DRC_HEARTBEAT_INTERVAL_MS,
  type DrcControlMode,
  type DrcNormalizedAxes,
  type DrcSensitivityPreset,
  type DrcStickState,
  isStickNeutral,
  mergeNormalizedAxes,
} from "@shared/protocol";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

export interface UseDrcFlightLoopOptions {
  drcTopic: string;
  isDrcActive: boolean;
  canPublish: boolean;
  isMqttConnected: boolean;
  controlMode: DrcControlMode;
  sensitivity: DrcSensitivityPreset;
  keyboardEnabled: boolean;
  onPublish: (topic: string, payload: Record<string, unknown>) => void;
  onEmergencyBrake: () => void;
  onSafetyCutoff: (reason: string) => void;
}

export interface UseDrcFlightLoopResult {
  liveStick: DrcStickState;
  activeKeys: string[];
  gamepadName: string | null;
  safetyNotice: string | null;
  sendHz: number;
  setVirtualAxes: (patch: Partial<DrcNormalizedAxes>) => void;
  resetVirtualAxes: () => void;
  clearSafetyNotice: () => void;
}

const TEXT_INPUT_TYPES = new Set(["text", "password", "number", "search", "url", "email", "tel"]);

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.closest("[role='dialog']") !== null) return true;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  if (tag === "TEXTAREA" || tag === "SELECT") return true;
  if (tag === "INPUT") {
    const inputType = ((target as HTMLInputElement).type || "text").toLowerCase();
    // Switch/Checkbox/Radio 不应拦截键盘飞控按键
    return TEXT_INPUT_TYPES.has(inputType);
  }
  return false;
}

function computeKeyboardAxes(pressed: Set<string>): DrcNormalizedAxes {
  const axis = (pos: boolean, neg: boolean) => (pos ? 1 : 0) - (neg ? 1 : 0);
  return {
    pitch: axis(pressed.has("KeyW"), pressed.has("KeyS")),
    roll: axis(pressed.has("KeyD"), pressed.has("KeyA")),
    throttle: axis(
      pressed.has("ArrowUp") || pressed.has("KeyU"),
      pressed.has("ArrowDown") || pressed.has("KeyJ"),
    ),
    yaw: axis(
      pressed.has("KeyE") || pressed.has("ArrowRight"),
      pressed.has("KeyQ") || pressed.has("ArrowLeft"),
    ),
    gimbalPitch: axis(pressed.has("KeyR"), pressed.has("KeyF")),
  };
}

function readFirstGamepad(): { name: string | null; axes: DrcNormalizedAxes } {
  if (typeof navigator === "undefined" || typeof navigator.getGamepads !== "function") {
    return { name: null, axes: createZeroAxes() };
  }
  const pads = navigator.getGamepads();
  for (const pad of pads) {
    if (!pad?.connected) continue;
    // 标准 Mode 2 映射：左摇杆 (axis 0=yaw, axis 1=-throttle)，右摇杆 (axis 2=roll, axis 3=-pitch)
    const lx = pad.axes[0] ?? 0;
    const ly = -(pad.axes[1] ?? 0);
    const rx = pad.axes[2] ?? 0;
    const ry = -(pad.axes[3] ?? 0);
    const l2 = pad.buttons[6]?.value ?? 0;
    const r2 = pad.buttons[7]?.value ?? 0;
    return {
      name: pad.id.slice(0, 32),
      axes: {
        yaw: lx,
        throttle: ly,
        roll: rx,
        pitch: ry,
        gimbalPitch: r2 - l2,
      },
    };
  }
  return { name: null, axes: createZeroAxes() };
}

export function useDrcFlightLoop(options: UseDrcFlightLoopOptions): UseDrcFlightLoopResult {
  const {
    drcTopic,
    isDrcActive,
    canPublish,
    isMqttConnected,
    controlMode,
    sensitivity,
    keyboardEnabled,
    onPublish,
    onEmergencyBrake,
    onSafetyCutoff,
  } = options;

  const [liveStick, setLiveStick] = useState<DrcStickState>(() => createNeutralStick());
  const [activeKeys, setActiveKeys] = useState<string[]>([]);
  const [gamepadName, setGamepadName] = useState<string | null>(null);
  const [safetyNotice, setSafetyNotice] = useState<string | null>(null);
  const [sendHz, setSendHz] = useState(0);

  const pressedKeysRef = useRef<Set<string>>(new Set());
  const virtualAxesRef = useRef<DrcNormalizedAxes>(createZeroAxes());
  const stickSeqRef = useRef(0);
  const heartbeatSeqRef = useRef(0);
  const wasNonNeutralRef = useRef(false);
  const lastVelocityKeyRef = useRef("");
  const framesSentWindowRef = useRef<number[]>([]);
  const lastStickPublishAtRef = useRef(0);

  const publishRef = useRef(onPublish);
  const brakeRef = useRef(onEmergencyBrake);
  const cutoffRef = useRef(onSafetyCutoff);

  const isDrcActiveRef = useRef(isDrcActive);
  const canPublishRef = useRef(canPublish);
  const isMqttConnectedRef = useRef(isMqttConnected);
  const controlModeRef = useRef(controlMode);
  const sensitivityRef = useRef(sensitivity);
  const keyboardEnabledRef = useRef(keyboardEnabled);
  const drcTopicRef = useRef(drcTopic);
  useLayoutEffect(() => {
    publishRef.current = onPublish;
    brakeRef.current = onEmergencyBrake;
    cutoffRef.current = onSafetyCutoff;
    isDrcActiveRef.current = isDrcActive;
    canPublishRef.current = canPublish;
    isMqttConnectedRef.current = isMqttConnected;
    controlModeRef.current = controlMode;
    sensitivityRef.current = sensitivity;
    keyboardEnabledRef.current = keyboardEnabled;
    drcTopicRef.current = drcTopic;
  });

  /**
   * 立即融合所有输入源并在有变化或非中立时发送一帧杆量控制。
   * - `immediate = true`：按键按下/松开或摇杆起止时 0ms 立即发送
   * - `immediate = false`：10Hz 定时保活调用，若距上次发送不足 80ms 则跳过，避免突发超频
   */
  const dispatchControlFrame = useCallback((immediate: boolean) => {
    const kbAxes = keyboardEnabledRef.current
      ? computeKeyboardAxes(pressedKeysRef.current)
      : createZeroAxes();
    const pad = readFirstGamepad();
    setGamepadName((prev) => (prev === pad.name ? prev : pad.name));

    const merged = mergeNormalizedAxes(virtualAxesRef.current, kbAxes, pad.axes);
    const stick = axesToStickState(merged, sensitivityRef.current);
    setLiveStick((prev) =>
      prev.roll === stick.roll &&
      prev.pitch === stick.pitch &&
      prev.throttle === stick.throttle &&
      prev.yaw === stick.yaw &&
      prev.gimbal_pitch === stick.gimbal_pitch
        ? prev
        : stick,
    );

    const now = Date.now();
    framesSentWindowRef.current = framesSentWindowRef.current.filter((t) => now - t <= 1000);

    if (!isDrcActiveRef.current || !canPublishRef.current || !isMqttConnectedRef.current) {
      setSendHz((prev) => (prev === 0 ? prev : 0));
      return;
    }

    const neutral = isStickNeutral(stick);
    if (!neutral || wasNonNeutralRef.current) {
      // 仅防 45ms 内背靠背撞帧，避免 Windows 定时器抖动把 10Hz 误丢成 7Hz
      if (!immediate && now - lastStickPublishAtRef.current < 45) {
        return;
      }
      if (controlModeRef.current === "stick_control") {
        stickSeqRef.current += 1;
        publishRef.current(
          drcTopicRef.current,
          buildStickControlPayload(stickSeqRef.current, stick),
        );
      } else {
        const vel = axesToDroneVelocity(merged, sensitivityRef.current);
        const velKey = `${vel.x},${vel.y},${vel.h},${vel.w}`;
        if (velKey !== lastVelocityKeyRef.current) {
          lastVelocityKeyRef.current = velKey;
          stickSeqRef.current = 0;
        } else {
          stickSeqRef.current += 1;
        }
        publishRef.current(drcTopicRef.current, buildDroneControlPayload(stickSeqRef.current, vel));
      }
      lastStickPublishAtRef.current = now;
      framesSentWindowRef.current.push(now);
      wasNonNeutralRef.current = !neutral;
    }

    const hz = framesSentWindowRef.current.length;
    setSendHz((prev) => (prev === hz ? prev : hz));
  }, []);

  const triggerImmediateCutoff = useCallback(
    (reason: string, shouldSendNeutralFrame: boolean) => {
      const hadActiveInput = wasNonNeutralRef.current || pressedKeysRef.current.size > 0;
      pressedKeysRef.current.clear();
      virtualAxesRef.current = createZeroAxes();
      setActiveKeys([]);
      const neutral = createNeutralStick();
      setLiveStick(neutral);

      if (hadActiveInput) {
        if (shouldSendNeutralFrame) {
          stickSeqRef.current += 1;
          publishRef.current(
            drcTopic,
            controlMode === "stick_control"
              ? buildStickControlPayload(stickSeqRef.current, neutral)
              : buildDroneControlPayload(0, { x: 0, y: 0, h: 0, w: 0 }),
          );
        }
        wasNonNeutralRef.current = false;
        setSafetyNotice(reason);
        cutoffRef.current(reason);
      }
    },
    [controlMode, drcTopic],
  );

  // 1. 窗口失焦 / 标签隐藏时立即回中截断（<100ms 安全护栏）
  useEffect(() => {
    const onBlur = () => {
      triggerImmediateCutoff(
        "窗口失焦，已自动回中并停止杆量下发",
        canPublish && isDrcActive && isMqttConnected,
      );
    };
    const onVisibility = () => {
      if (document.hidden) {
        triggerImmediateCutoff(
          "窗口已隐藏，已自动回中并停止杆量下发",
          canPublish && isDrcActive && isMqttConnected,
        );
      }
    };
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [canPublish, isDrcActive, isMqttConnected, triggerImmediateCutoff]);

  // 2. MQTT 断连、退出 DRC 或切回只读锁时立即截断
  useEffect(() => {
    if (!isMqttConnected || !canPublish || !isDrcActive) {
      // oxlint-disable-next-line react/set-state-in-effect -- 失去控制权时必须立即清空输入并同步摇杆状态
      triggerImmediateCutoff(
        !isMqttConnected
          ? "MQTT 连接断开，已停止杆量下发"
          : !canPublish
            ? "已切换只读模式，杆量已锁定"
            : "已退出指令飞行模式，杆量已回中",
        false,
      );
    }
  }, [canPublish, isDrcActive, isMqttConnected, triggerImmediateCutoff]);

  // 3. 键盘操控监听（WASD 俯仰横滚，QE/左右 偏航，上下 升降，RF 云台俯仰，Space 紧急悬停）
  useEffect(() => {
    const TRACKED_CODES = new Set([
      "KeyW",
      "KeyA",
      "KeyS",
      "KeyD",
      "KeyQ",
      "KeyE",
      "KeyR",
      "KeyF",
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
    ]);

    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditableElement(e.target)) return;
      if (e.code === "Space") {
        e.preventDefault();
        if (canPublish && isMqttConnected) {
          triggerImmediateCutoff("Space 快捷键触发紧急刹停悬停", false);
          brakeRef.current();
        }
        return;
      }
      if (!keyboardEnabled || !TRACKED_CODES.has(e.code)) return;
      e.preventDefault();
      if (!pressedKeysRef.current.has(e.code)) {
        pressedKeysRef.current.add(e.code);
        setActiveKeys(Array.from(pressedKeysRef.current));
        // 按下瞬间 0ms 立即发出首帧，无需等待下一个 100ms 周期
        dispatchControlFrame(true);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (pressedKeysRef.current.delete(e.code)) {
        setActiveKeys(Array.from(pressedKeysRef.current));
        // 松手瞬间 0ms 立即回中或更新其余轴向
        dispatchControlFrame(true);
      }
    };

    // 使用捕获阶段，避免焦点停留在按钮/选择器时吞掉方向键或空格键
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keyup", onKeyUp, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keyup", onKeyUp, true);
    };
  }, [canPublish, dispatchControlFrame, isMqttConnected, keyboardEnabled, triggerImmediateCutoff]);

  // 4. 1 Hz DRC 心跳保活（超过 60s 无心跳设备将自动退出 DRC）
  useEffect(() => {
    if (!isDrcActive || !canPublish || !isMqttConnected) return;
    const sendBeat = () => {
      heartbeatSeqRef.current += 1;
      publishRef.current(drcTopic, buildDrcHeartbeatPayload(heartbeatSeqRef.current, Date.now()));
    };
    sendBeat();
    const timer = window.setInterval(sendBeat, DRC_HEARTBEAT_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [canPublish, drcTopic, isDrcActive, isMqttConnected]);

  // 5. 物理手柄事件监听（静置时零轮询，热插拔即时同步名称）
  useEffect(() => {
    const syncGamepad = () => {
      const pad = readFirstGamepad();
      setGamepadName((prev) => (prev === pad.name ? prev : pad.name));
    };
    syncGamepad();
    window.addEventListener("gamepadconnected", syncGamepad);
    window.addEventListener("gamepaddisconnected", syncGamepad);
    return () => {
      window.removeEventListener("gamepadconnected", syncGamepad);
      window.removeEventListener("gamepaddisconnected", syncGamepad);
    };
  }, []);

  // 6. 10 Hz 杆量维持循环（仅在 DRC 活跃且允许控制时运行；未建链静置时 0 定时器开销）
  useEffect(() => {
    if (!isDrcActive || !canPublish || !isMqttConnected) return;
    const timer = window.setInterval(() => dispatchControlFrame(false), DRC_CONTROL_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [canPublish, dispatchControlFrame, isDrcActive, isMqttConnected]);

  const setVirtualAxes = useCallback(
    (patch: Partial<DrcNormalizedAxes>) => {
      const prev = virtualAxesRef.current;
      const next = { ...prev, ...patch };
      virtualAxesRef.current = next;
      const prevZero =
        prev.roll === 0 &&
        prev.pitch === 0 &&
        prev.throttle === 0 &&
        prev.yaw === 0 &&
        prev.gimbalPitch === 0;
      const nextZero =
        next.roll === 0 &&
        next.pitch === 0 &&
        next.throttle === 0 &&
        next.yaw === 0 &&
        next.gimbalPitch === 0;
      // 刚起手或刚松手回中时立刻发帧，消除拖拽起止延迟
      if (prevZero !== nextZero) {
        dispatchControlFrame(true);
      }
    },
    [dispatchControlFrame],
  );

  const resetVirtualAxes = useCallback(() => {
    virtualAxesRef.current = createZeroAxes();
    dispatchControlFrame(true);
  }, [dispatchControlFrame]);

  const clearSafetyNotice = useCallback(() => {
    setSafetyNotice(null);
  }, []);

  return {
    liveStick,
    activeKeys,
    gamepadName,
    safetyNotice,
    sendHz,
    setVirtualAxes,
    resetVirtualAxes,
    clearSafetyNotice,
  };
}
