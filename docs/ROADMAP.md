# LumiDock 迭代计划 v2：瑞士军刀级大疆机场调试工作台

> **产品定位**：面向 **DJI Dock 2 / Dock 3 / Dock 4（含 O4 地面站与子设备）** 的桌面级协议实验室与现场联调工作台，基于 Electron + React + TypeScript + Astryx + MQTT 5.0 构建，严格对齐 [docs/](./README.md) 中的官方 Cloud API 文档，不做模糊通用兜底。

---

## 一、明确边界（Non-Goals）

为保持工具像“瑞士军刀”一样锋利、可控，以下事项**明确不做**：
- **不做多租户 SaaS 业务平台**：不建用户权限体系、工单流转、组织资产管理或长期历史数据仓库。
- **不做重型 3D/GIS 航线规划软件**：航线编辑/生成复用 `@lumikmz/*` 与外部航线规划工具，LumiDock 聚焦于 `.kmz` 解析校验、高程核验与任务状态机联调。
- **不做视频转码服务端**：Electron 渲染进程不内置 RTMP/RTSP 转码器，仅负责推流指令控制与播放外部流媒体网关（如 ZLMediaKit / SRS）转出的 **WebRTC (WHEP) / HTTP-FLV** 预览流。
- **不兼容 Dock 1 或未知通用设备**：严格围绕 **Dock 2 (`3-2-0`) / Dock 3 (`3-3-0`) / Dock 4 (`9-131-0` + O4 地面站 `8-135-0`)** 及配套飞行器（M3D/M3TD、M4D/M4TD、M5TD）打造。

---

## 二、全局横切架构原则（贯穿全阶段）

1. **三态连接模式（避免与线上业务后端“抢答”）**
   - **只读观测（Safe Observer，默认）**：仅订阅与分析，禁止发布任何下行指令或自动回复，可安全接入生产/测试环境 Broker。
   - **主动调试（Active Debug）**：允许手动下发 `services` / `drc`，仍不自动回复设备端请求。
   - **接管应答（Auto-Responder）**：按 `method` 白名单开启自动回复 `status_reply`、`requests_reply`（如 `storage_config_get`、`flighttask_resource_get`）与 `need_reply: 1` 的 `events_reply`，用于无业务后端时的纯单机直连联调。
2. **真机安全护栏（Safety Guardrails）**
   - 顶部常驻**全局只读安全锁**；高危指令（`fts` 飞行终止、`cover_force_close`、`device_reboot`、`drone_close` 等）强制二次确认（核对 SN 后四位）。
   - DRC 窗口失焦、最小化或网络抖动超过阈值时，自动回中杆量并停止下发。
   - 宏流水线遇到 `result !== 0` 或 HMS `level === 2`（警告）时自动熔断中止。
3. **网关-子设备树形模型（Gateway → SubDevice[]）**
   - 放弃“1 机场 = 1 飞行器”的扁平假设，统一抽象为 `Gateway`（Dock 2/3 或 O4 地面站 `8-135-0`）挂载多类 `SubDevice`（`domain=9` 机场、`0` 飞行器、`6` 中继、`7` DJI Power 移动电源，及 `A/B/P2P` 通道索引）。
4. **文档驱动代码生成（Docs-as-Source Codegen）**
   - 基于 `docs/` 中结构规整的官方文档 Markdown，编写解析脚本半自动生成协议注册表（`method` / `topic` / `direction` / 字段类型与枚举 / 示例 JSON），人工仅维护高频表单增强与机型差异覆盖，避免手写数百个 Schema 导致文档漂移。
5. **高频性能红线**
   - 主进程对高频 MQTT 报文按 **50ms 批处理（Batch IPC）** 转发；渲染进程抓包队列采用**固定容量环形缓冲**（默认 5,000 条，可配置上限），超长抓包由主进程流式直写本地 `.jsonl`，杜绝长时间挂机 OOM。

---

## 三、核心能力矩阵（5 大模块）

### 1. 协议与拓扑洞察（Protocol & Topology Inspector）
- **实时拓扑树**：展示 `Cloud Broker → Gateway → SubDevice[]`（含 Dock 4 下 O4 地面站 + 机场 + M5TD + 中继 + 移动电源）的在线状态、通道索引与 `domain-type-sub_type`。
- **全量双向 MQTT 抓包与事务链**：
  - 覆盖 `osd` / `state` / `services` / `services_reply` / `requests` / `requests_reply` / `events` / `events_reply` / `status` / `status_reply` / `drc/up` / `drc/down`。
  - 自动按 `tid/bid` 将双向 RPC（云→端与端→云）及异步进度事件折叠为事务链，统计 RTT 并翻译 `result` 返回码。
  - 支持相邻两帧 `osd`/`state` 的结构化 **Diff 高亮**。
- **录制与离线倍速回放**：主进程流式录制 `.jsonl` 会话文件，支持在无真机环境下离线加载、倍速回放并驱动整个 UI 状态树。

### 2. 全功能指令工作台（Command & Flow Studio）
- **文档驱动 Schema 表单 + 专业 JSON 编辑器**：按当前机型动态加载全模块指令（`cmd` / `config` / `wayline` / `live` / `media` / `firmware` / `log` / `flysafe` / `fts` / `remote-control` / `payload-control`），自动处理 Dock 4 的 O4 网关路由与 `device_sn` 注入，集成 CodeMirror JSON 语法校验与折叠编辑。
- **内置返回码与枚举字典**：非 `0` 的 `result` 自动展示中文释义与排查建议。
- **安全可熔断的联调宏（Macros）**：支持编排多步联调流水线（支持等待条件、延时与失败/告警熔断），本地持久化并支持导入导出。

### 3. 航线、直播与媒体联调工具箱（Mission / Live / Media Lab）
- **航线任务调试（Wayline）**：
  - 集成自有库 **`@lumikmz/kmz`、`@lumikmz/kmz-file`、`@lumikmz/geoid`**，解析/校验 `.kmz`（WPML）航点动作、执行椭球高/海拔高程（Geoid）换算并计算文件大小与 MD5。
  - **内置零配置局域网 HTTP 托管服务**（主进程绑定本机局域网 IP）：拖入 `.kmz` 自动生成可供现场机场直连拉取的下载 URL，无需额外搭建 OSS/MinIO。
  - 一键构造 `flighttask_prepare` / `flighttask_execute` / `flighttask_undo` / `return_home`，实时追踪任务进度与断点续飞状态。
- **直播推流测试（Live）**：一键下发 `live_start_push` / `live_stop_push` / `live_set_quality` / `live_lens_change` / `live_camera_change`；支持预览外部流媒体服务转出的 **WebRTC (WHEP) / HTTP-FLV** 流并展示码率与帧率。
- **媒体与远程日志**：监听并可选回复 `file_upload_callback` / `storage_config_get`；支持 `fileupload_list` / `fileupload_start` 一键拉取远程日志。

### 4. HMS 诊断与健康体检（HMS & Diagnostics）
- **全设备 HMS 实时告警流**：按各子设备独立 `device_sn` 聚合 `hms` 事件，结合官方 `hms.json` 完成 `component_index` / `sensor_index` 模板插值翻译，按通知/提醒/警告分级展示与导出排障报告。
- **起飞前自动体检（Pre-flight Check）**：聚合舱盖、推杆（Dock 4）、急停、雨量、风速、电量/换电仓、RTK 收敛状态、图传/4G 链路等机型差异化指标，输出绿/黄/红可飞性评估。

### 5. 指令飞行与负载控制（DRC & Payload Console）
- **DRC 控制台增强**：链路质量（心跳/延迟/丢包）、键盘与手柄映射、虚拟摇杆、失焦/断连自动回中急停、一键悬停/返航。
- **负载与云台控制**：支持 `camera_aim`、`camera_focal_length_set`、`camera_mode_switch`、`gimbal_reset` 及 Dock 4 专属 `payload-control`、`manual_battery_swap`。

---

## 四、分阶段迭代路线与验收标准（Roadmap & DoD）

### Phase 0（基座升级）：知识库补全、路由、状态、Codegen 与测试
- [x] **补全官方文档知识库**：抓取 O4 地面站属性、M3D/M4D/M5TD 飞行器属性、官方错误码表及 `hms.json` 至 `docs/`
- [x] **启用 `HashRouter` 嵌套路由**：用 `react-router-dom` v7 替代 `App.tsx` 的 `useState` 视图切换
- [x] **状态与数据模型重构**：引入 `zustand` + `immer`，落地 `Gateway -> SubDevice[]` 树形模型与三态工作模式（Observer / Active / Auto-Responder）
- [x] **协议 Codegen 与单测基座**：编写 `docs/` → 协议元数据生成脚本，引入 `zod` 与 **Vitest** 核心协议单元测试
- [x] **主进程通信与持久化升级**：MQTT 50ms 批量 IPC 转发、补齐双向订阅主题（`requests` / `status_reply` / `drc/down` 等）、环形缓冲上限、`electron-store` + `safeStorage` 加密存储
- [x] **工程治理**：清理未使用依赖（`openai`），引入 `@biomejs/biome` 质量门禁
- **验收标准（DoD）**：`pnpm typecheck`、`pnpm build`、`pnpm test`、`biome check`、`astryx doctor --built .` 全部 0 报错；Dock 2/3/4 核心解析与路由逻辑单测覆盖率 ≥ 90%。

### Phase 1（P0）：协议实验室、拓扑树与离线回放
- [x] **全局 MQTT 抓包实验室**：集成 `@tanstack/react-virtual` 虚拟滚动，支持按频道、设备 SN、`method`、`tid/bid`、方向过滤与全文检索
- [x] **双向 RPC 事务链**：自动关联 `services → services_reply → events` 以及 `requests → requests_reply`，展示 RTT 与错误码翻译
- [x] **状态 Diff 对比**：高亮相邻两帧 `osd`/`state` 的变更字段
- [x] **`.jsonl` 录制与离线倍速回放（提前落地）**：主进程流式落盘录制，渲染层支持离线导入与 1x/2x/5x 回放，驱动全应用无真机联调
- [x] **设备拓扑树视图**：可视化呈现 Dock 2/3 直连与 Dock 4 + O4 地面站多子设备拓扑
- **验收标准（DoD）**：连续注入 10,000 条模拟/录制报文时帧率 ≥ 55fps、内存稳定无持续增长；支持离线回放完整复现一台 Dock 4 作业状态变化。

### Phase 2（P1）：全模块指令工作台、安全护栏与 HMS 诊断
- [x] **安全护栏上线**：全局只读安全锁 + 高危指令二次确认（SN 后四位校验）
- [x] **全模块指令工作台**：接入 Codegen 产出的 Dock 2/3/4 全模块指令与 `@uiw/react-codemirror` JSON 编辑器，自动翻译非 0 返回码与排查建议
- [x] **HMS 实时告警中心**：接入官方 `hms.json` 模板插值翻译，支持全子设备告警聚合与排障报告导出
- [x] **起飞前自动体检面板**：按 Dock 2 / Dock 3 / Dock 4 分别校验硬件、气象、供电/换电仓、RTK 与链路指标
- **验收标准（DoD）**：只读模式下拦截 100% 下行发布；高危指令无法跳过确认；常见 HMS 告警码与错误码均可准确展示中文说明。

### Phase 3（P1）：指令飞行（DRC）、实时图传与负载控制
- [x] **DRC 协议引擎与控制权状态机**：打通 `drc_mode_enter` / `drc_mode_exit`、`heart_beat` 定时保活、`flight_authority_grab` / `payload_authority_grab`，实时解析 `drc/up`（`delay_info_push` / `osd_info_push` / `hsi_info_push`）与 `events`（`joystick_invalid_notify` / `takeoff_to_point_progress` / `fly_to_point_progress` / `obstacle_avoidance_notify`），完整适配 Dock 2 / Dock 3 / Dock 4（O4 网关路由）
- [x] **飞行操控与真机安全护栏**：支持 `stick_control`（364~1684 / 1024 回中）与 `drone_control` 双模式、虚拟双摇杆 + 键盘（WASD/QE/方向键）+ 手柄（Gamepad API）定频发包；落地窗口失焦 / 最小化 / MQTT 断连 / 延时超限 100ms 内自动回中停发；补全标准 `tid/bid` 的一键起飞、指点飞行、紧急悬停（`drone_emergency_stop`）、返航与取消及起飞前体检联动
- [x] **图传推流控制与低延时预览**：清除硬编码流地址，支持 `live_start_push` / `live_stop_push` / `live_set_quality` / `live_lens_change` / `live_camera_change`，兼容 ZLMediaKit WebRTC / 标准 WHEP / HTTP-FLV 实时预览与链路状态展示
- [x] **云台与负载操控**：自动读取在线 `payload_index`，支持点击指点云台（`camera_aim`）、变焦（`camera_focal_length_set` / `camera_frame_zoom`）、相机模式切换、拍照/录像与云台回中（`gimbal_reset`）及 Dock 4 专属 `payload-control` 扩展
- [x] **全新 DRC 驾驶舱与真实态势小地图**：以机场为原点绘制真实相对位置、航向角、实时航迹与六向避障距离，取代早期 Demo 界面
- **验收标准（DoD）**：完整跑通 `获取控制权 → 进入 DRC → 心跳保活 → 杆量操控 → 失焦 100ms 内停发 → 退出 DRC`；直播推流地址可配置且无硬编码 IP；只读模式下 100% 拦截 `drc/down` 与 `services` 发布。

### Phase 4（P1，当前主线）：无人机实时视频流三维地图投影叠加（3D Video Draping）
- [ ] **机型光学与传感器参数库（基于 `docs/specs/`）**：结构化内置 Dock 2（M3D/M3TD）、Dock 3（M4D/M4TD）、Dock 4（M5TD）全镜头参数（广角 / 中长焦 / 长焦 / 红外热成像的 DFOV、等效焦距、画幅比例、混合变焦倍率与云台角度限位），按当前设备型号、激活镜头与实时变焦倍率动态解算垂直/水平视场角（VFOV / HFOV）
- [ ] **三维地球与地形/模型底座**：构建三维地图引擎（支持卫星影像底图、地形 DEM、可选倾斜摄影 3D Tiles 接入与离线/局域网瓦片配置），实时渲染机场位置、飞行器 3D 位姿、历史航迹、视锥体（Camera Frustum）与激光测距落点
- [ ] **实时视频投影贴合（Projective Video Texture）**：以无人机实时位置（WGS84 经纬高）、云台姿态（`gimbal_yaw` / `gimbal_pitch` / `gimbal_roll`）与动态内参构建投影矩阵，通过自定义 WebGL/Shader 将 WebRTC 实时 `<video>` 帧投影叠加至三维地形/模型表面，支持透明度调节、边界线框开关与音画/遥测时延微调补偿
- [ ] **多视角联动与调校工具**：支持自由视角漫游、跟随飞行器、相机视角锁定与地面投影足迹预览，并支持手动微调时延偏移（ms）、高度基准（椭球高/相对高/地形高）及偏航/俯仰校准偏差
- **验收标准（DoD）**：连接 Dock 3 真机拉取 WebRTC 视频流并起飞后，视频画面实时稳定投影在三维地图对应地理区域，随飞行器移动、云台俯仰偏航与镜头变焦同步缩放/移动，帧率 ≥ 30fps。

### ~~Phase 4（旧，已废弃）：航线任务（`@lumikmz/*`）、媒体回调与远程日志~~
> 已按产品方向调整废弃。

### ~~Phase 5（旧，已废弃）：可熔断联调宏（Macros）与交互式 Mock 机场模拟器~~
> 已按产品方向调整废弃。
