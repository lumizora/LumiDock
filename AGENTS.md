# AGENTS.md

Project-specific guidance for AI coding agents.

<!-- ASTRYX:START -->
Astryx v0.7.22 · 178 components
CLI: run every command as `pnpm exec astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.
When asked to share a page as one file, run `astryx experimental export <page.tsx>`: the file opens anywhere and its controls work; `--reverse` gets the source back.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then Tailwind utilities backed by tokens. No raw hex/px.
- Palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app, never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page. Run `astryx theme add <slug>` to import; in code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any style={{…}}, raw <div>/<span>, imported .css/@apply, or hardcoded/arbitrary value (bg-[#fff], p-[13px]) with the component or a token-backed utility.

`astryx help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`astryx docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.
<!-- ASTRYX:END -->

## LumiDock Project Conventions & Hard-Won Pitfalls

以下规范均来自本项目真机联调（DJI Dock 2 / Dock 3 / Dock 4）与架构踩坑总结，后续开发必须严格遵守：

### 1. DJI Cloud API 协议铁律
- **仅适配 Dock 2 / Dock 3 / Dock 4**：严格围绕 `3-2-0`（Dock 2）、`3-3-0`（Dock 3）、`9-131-0` + O4 地面站 `8-135-0`（Dock 4）开发，不做模糊通用兜底。所有协议目录、错误码、HMS 文案均以 `docs/` 为唯一事实源，更新后运行 `pnpm protocol:codegen`。
- **HMS 告警补充字典与未收录码处理**：`scripts/codegen-protocol.mjs` 从 `docs/reference/hms.json` 生成 `src/shared/protocol/generated-hms.ts` 时会自动过滤官方源中的 `fpv_tip_0x0x...` 拼写重复键，并支持可选补充源 `docs/reference/hms-extra.json`；后续向大疆确认到官方 `hms.json` 暂未收录的新固件告警码（如 `0x19114818`）的正式文案后，直接写入 `docs/reference/hms-extra.json` 并执行 `pnpm protocol:codegen` 即可自动合入，不要手工修改生成文件。
- **所有 `services` 下行指令必须携带 `"data": {}`**：即便是无参指令（如 `drone_open`、`debug_mode_open`、`cover_open`）也绝不可省略 `data` 字段；省略 `data` 会导致 Dock 3 等真机固件在回传 `services_reply` / `events` 时丢失 `data` 与进度字段。
- **异步指令全生命周期追踪**：每次下发必须生成唯一 `tid` 与唯一 `bid`（禁止硬编码共享 `bid`），因为设备上报的后续 `events` 会轮换 `tid` 但保留 `bid`。查询与状态机按 `tid OR bid` 关联，且**仅由设备上行的 `services_reply` / `events` 驱动状态机**，必须排除云端下行的 `events_reply`。
- **机型自动识别与防抖动**：识别优先级严格为 `update_topo modelKey` → `配对飞行器型号 (0-91 / 0-100 / 0-130)` → `O4 代理架构 (gateway !== sn)` → `SN 前缀 (7CT / 8UUX)` → `Dock 4 独有物理换电仓字段 (battery_system / battery_swap_times)`。严禁把可能下放到 Dock 3 新固件的通用字段（`putter_state`、`electric_supply_voltage`、`temp_mode_state`、`gimbal_holder_state` 等）当作 Dock 4 专属依据；且 `osd/state` 不得逐帧覆盖已识别的机型。

### 2. Electron + MQTT + SQLite 架构红线
- **防止 MQTT 自发自收回弹重复**：订阅 `+/services` 时启用 MQTT 5.0 `nl: true`（No Local），并叠加本地发布 5 秒去重兜底，避免本机 `publish()` 后 Broker 回弹导致重复下发记录。
- **高频抓包不进渲染进程内存**：全量 MQTT 报文只落盘主进程原生 `node:sqlite`（WAL 模式，`PacketDatabase`），渲染层仅持轻量统计与视口窗口查询。**只读查询严禁调用 `flush()`**（否则触发 `onStatsChanged` 导致无限 IPC 死循环卡死界面）；关闭「跟随最新」时仍需响应节流后的 `latestId` / `totalInDb` 刷新数据，仅是不改 `scrollTop`。
- **主进程/渲染进程边界**：Preload 在 `sandbox: true` 下必须产出 CommonJS（`out/preload/index.cjs`）；主进程单测放在 `src/main/**/*.test.ts`（`tsconfig.node.json`），渲染层单测放在 `src/renderer/**/*.test.ts`（`tsconfig.renderer.json`），禁止跨 tsconfig 边界引用。

### 3. Astryx UI、主题与交互规范
- **单一主题与明暗切换**：项目仅维护单套 `src/renderer/theme/lumi-theme.ts`（仅支持亮色/暗色切换，不做多主题）。修改主题后必须重新编译：`pnpm exec astryx theme build src/renderer/theme/lumi-theme.ts --out src/renderer/theme`。
- **全局禁用悬浮 Tooltip**：不要在 `Button` / `IconButton` 上传递 `tooltip` 属性（主题层也已全局隐藏 `.astryx-tooltip`）。
- **Dialog 标准结构**：`<Dialog>` 内必须使用 `<Layout header={<DialogHeader />} content={<LayoutContent />} footer={<LayoutFooter />} />`，避免双重 padding 与弹出抖动；主题层已移除弹窗位移动画。
- **实时数据不得打断用户输入**：编辑态 `useEffect` 严禁依赖高频刷新的整个设备对象（如 `dock`），只依赖原始字段且在编辑态跳过同步。
- **UI 文案保持面向用户**：禁止暴露内部工程术语（如 SQLite、WAL、IPC、主进程、视口窗口查询等），不要在主界面残留开发演示/假数据按钮。
- **Astryx 组件常见坑**：`SpacingStep` 仅支持 `0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10`（无 `2.5`）；`Switch` 受控属性为 `value`；`CodeBlock` 复制按钮属性为 `hasCopyButton`；`ProgressBar` 使用原生 `hasValueLabel` / `isIndeterminate`，勿放在 `variant="muted"` 卡片上（会与轨道融色）；`Text` 的 `color` 不支持 `"error"`。

### 4. 开发环境与交付门禁
- 本项目在 Windows PowerShell 5.1 下开发：命令串联使用 `;` 而非 `&&`；安装依赖统一加速：`pnpm add <pkg> --registry=https://registry.npmmirror.com`。
- 交付前必须通过 `pnpm check`（并行执行 `oxfmt --check`、Oxlint 类型感知规则、`tsc -b`、`vitest run`，通过后依次执行 `electron-vite build`、`astryx doctor --built .`）。日常格式化用 `pnpm format`，可自动修复的规则用 `pnpm lint:fix`。
