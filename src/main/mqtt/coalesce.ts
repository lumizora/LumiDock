import type { MqttMessageEvent } from "../../shared/ipc";

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v != null && typeof v === "object" && !Array.isArray(v);
}

/**
 * DJI Dock 2/3/4 会在几毫秒内往同一 `thing/product/{sn}/osd` 或 `/state` 主题连发多个分片子帧
 * （如第 1 帧带 mode_code / drone_in_dock / cover_state / wind_speed，2ms 后第 2 帧仅带 job_number / working_voltage，
 * 第 3 帧仅带 drc_state / sdr）。合批节流时必须按字段深度合并 `data`，绝不可整帧覆盖，否则关键状态会被后续子帧冲掉。
 */
export function mergePartialTelemetryEvent(
  prev: MqttMessageEvent,
  next: MqttMessageEvent,
): MqttMessageEvent {
  try {
    const prevJson = JSON.parse(prev.payload);
    const nextJson = JSON.parse(next.payload);
    if (!isPlainObject(prevJson) || !isPlainObject(nextJson)) {
      return next;
    }
    const prevData = isPlainObject(prevJson.data) ? prevJson.data : null;
    const nextData = isPlainObject(nextJson.data) ? nextJson.data : null;
    if (!prevData || !nextData) {
      return next;
    }

    const mergedData: Record<string, unknown> = { ...prevData };
    for (const [key, val] of Object.entries(nextData)) {
      const existingVal = mergedData[key];
      if (isPlainObject(existingVal) && isPlainObject(val)) {
        mergedData[key] = { ...existingVal, ...val };
      } else {
        mergedData[key] = val;
      }
    }

    const mergedJson: Record<string, unknown> = {
      ...prevJson,
      ...nextJson,
      data: mergedData,
    };
    return {
      ...next,
      payload: JSON.stringify(mergedJson),
    };
  } catch {
    return next;
  }
}
