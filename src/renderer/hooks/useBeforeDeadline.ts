import { useCallback, useSyncExternalStore } from "react";

/** 只在截止时刻触发更新，避免在渲染过程中读取不断变化的时间戳。 */
export function useBeforeDeadline(deadline: number | null | undefined) {
  const subscribe = useCallback(
    (notify: () => void) => {
      if (deadline == null || deadline <= Date.now()) return () => {};
      const timer = window.setTimeout(notify, deadline - Date.now());
      return () => window.clearTimeout(timer);
    },
    [deadline],
  );
  return useSyncExternalStore(subscribe, () => deadline != null && Date.now() < deadline);
}
