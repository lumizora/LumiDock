import { useEffect, useRef, useState } from "react";

/**
 * 将高频变更的值（如实时 MQTT 报文缓冲数组）按固定间隔节流输出给重型列表视图，
 * 避免 10~20Hz 的状态更新拖垮虚拟滚动和过滤计算。
 */
export function useThrottledValue<T>(value: T, intervalMs = 300): T {
  const [throttled, setThrottled] = useState(value);
  const lastUpdatedRef = useRef(0);
  const latestRef = useRef(value);
  latestRef.current = value;

  useEffect(() => {
    const now = Date.now();
    const elapsed = now - lastUpdatedRef.current;
    if (elapsed >= intervalMs) {
      lastUpdatedRef.current = now;
      setThrottled(value);
      return;
    }
    const timer = setTimeout(() => {
      lastUpdatedRef.current = Date.now();
      setThrottled(latestRef.current);
    }, intervalMs - elapsed);
    return () => clearTimeout(timer);
  }, [intervalMs, value]);

  return throttled;
}
