import "./index.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";

// React 19.2 开发态会在每次组件渲染时向全局 Performance 时间线写入大量 performance.measure()
// 且永不清理，高频遥测窗口（协议实验室 / DRC 指令飞行）静置数分钟即可堆积百万条记录占用数 GB 内存；
// 生产构建不含该代码，开发态定期清理以保持真实内存占用可观测。
if (import.meta.env.DEV && typeof performance !== "undefined") {
  window.setInterval(() => {
    performance.clearMeasures();
    performance.clearMarks();
  }, 5_000);
}

createRoot(document.querySelector<HTMLDivElement>("#app")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
