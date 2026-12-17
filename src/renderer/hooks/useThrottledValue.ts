import { useEffect, useEffectEvent, useRef, useState } from "react";

/**
 * 将高频变更的值（如实时 MQTT 报文缓冲数组）按固定间隔节流输出给重型列表视图，
 * 避免 10~20Hz 的状态更新拖垮虚拟滚动和过滤计算。
 */
export function useThrottledValue<T>(value: T, intervalMs = 300): T {
  const [throttled, setThrottled] = useState(() => value);
  const lastUpdatedRef = useRef(0);
  const pending = !Object.is(value, throttled);
  const publishLatest = useEffectEvent(() => {
    lastUpdatedRef.current = Date.now();
    setThrottled(() => value);
  });

  useEffect(() => {
    if (!pending) return;
    const elapsed = Date.now() - lastUpdatedRef.current;
    const timer = setTimeout(publishLatest, Math.max(0, intervalMs - elapsed));
    return () => clearTimeout(timer);
  }, [intervalMs, pending]);

  return throttled;
}
