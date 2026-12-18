# LumiDock · DJI 机场现场联调与诊断工作台

LumiDock 是面向 DJI Dock 2、Dock 3 和 Dock 4 的桌面工作台，供 Cloud API 集成工程师和现场调试人员查看设备状态、排查异常、复盘报文，并在同一应用中验证控制链路和实时图传。

## 从哪里开始

在应用中通过「新增 Cloud」接入现场的 MQTT 5.0 Broker。默认的「只读观测」模式可用于核对设备拓扑、遥测和 HMS 告警。「主动调试」用于验证下行指令和 DRC 链路。配置媒体存储后，可用「接管应答」响应机场的存储配置请求。

| 工作区 | 可以做什么 |
| --- | --- |
| 舰队与拓扑树 | 查看机场、飞行器和网关的在线状态、实时遥测与设备关系。 |
| HMS 告警 | 查看按设备归集的告警和中文释义，追查关联报文并导出排障报告。 |
| 协议实验室 | 抓取和筛选 MQTT 报文，查看双向 RPC 事务链，录制或离线回放 `.jsonl` 会话。 |
| 媒体库 | 浏览机场上传的媒体记录，预览并下载文件。 |
| DRC 驾驶舱 | 在独立窗口验证指令飞行链路、实时图传及云台与负载控制，并用三维融合视图对照飞行器姿态和图传画面。 |

## 支持设备

| 机场 | 配套飞行器 | Cloud API 接入 |
| --- | --- | --- |
| [DJI Dock 2](./dock2/properties.md) | [Matrice 3D / 3TD](./aircraft/m3d-properties.md) | 机场直连（`3-2-0`） |
| [DJI Dock 3](./dock3/properties.md) | [Matrice 4D / 4TD](./aircraft/m4d-properties.md) | 机场直连（`3-3-0`） |
| [DJI Dock 4](./dock4/properties.md) | [Matrice 5TD](./aircraft/m5td-properties.md) | [O4 地面站](./ground-station/o4/properties.md)（`8-135-0`）代理机场（`9-131-0`） |

产品方向与后续迭代见 [LumiDock 迭代计划](./ROADMAP.md)。

---

## DJI Cloud API 与硬件参考

以下资料用于核对各机型的协议字段、错误码、告警文案和硬件参数。协议原文来自 [DJI Cloud API 官方文档](https://developer.dji.com/doc/cloud-api-tutorial/cn/)。仓库以本目录作为协议元数据和 HMS 字典的生成输入。

### 一、机场协议

#### DJI Dock 2
- [设备属性 (`properties.md`)](./dock2/properties.md) · [设备管理 (`device.md`)](./dock2/device.md) · [组织管理 (`organization.md`)](./dock2/organization.md)
- [直播功能 (`live.md`)](./dock2/live.md) · [媒体管理 (`file.md`)](./dock2/file.md) · [航线管理 (`wayline.md`)](./dock2/wayline.md)
- [HMS 管理 (`hms.md`)](./dock2/hms.md) · [远程调试 (`cmd.md`)](./dock2/cmd.md) · [固件升级 (`firmware.md`)](./dock2/firmware.md)
- [远程日志 (`log.md`)](./dock2/log.md) · [配置更新 (`config.md`)](./dock2/config.md) · [指令飞行 (`drc.md`)](./dock2/drc.md)
- [自定义飞行区 (`custom-flight-area.md`)](./dock2/custom-flight-area.md) · [远程解禁 (`flysafe.md`)](./dock2/flysafe.md) · [AirSense (`airsense.md`)](./dock2/airsense.md)
- [远程控制 (`remote-control.md`)](./dock2/remote-control.md) · [PSDK (`psdk.md`)](./dock2/psdk.md) · [PSDK 自定义数据传输 (`psdk-transmit-custom-data.md`)](./dock2/psdk-transmit-custom-data.md) · [ESDK 自定义数据传输 (`esdk-transmit-custom-data.md`)](./dock2/esdk-transmit-custom-data.md)

#### DJI Dock 3
- [设备属性 (`properties.md`)](./dock3/properties.md) · [设备管理 (`device.md`)](./dock3/device.md) · [组织管理 (`organization.md`)](./dock3/organization.md)
- [直播功能 (`live.md`)](./dock3/live.md) · [媒体管理 (`media.md`)](./dock3/media.md) · [航线管理 (`wayline.md`)](./dock3/wayline.md)
- [HMS 管理 (`hms.md`)](./dock3/hms.md) · [远程调试 (`cmd.md`)](./dock3/cmd.md) · [固件升级 (`firmware.md`)](./dock3/firmware.md)
- [远程日志 (`log.md`)](./dock3/log.md) · [配置更新 (`config.md`)](./dock3/config.md) · [指令飞行 (`drc.md`)](./dock3/drc.md)
- [自定义飞行区 (`custom-fly-region.md`)](./dock3/custom-fly-region.md) · [远程解禁 (`flysafe.md`)](./dock3/flysafe.md) · [AirSense (`airsense.md`)](./dock3/airsense.md)
- [远程控制 (`remote-control.md`)](./dock3/remote-control.md) · [FTS 飞行终止系统 (`fts.md`)](./dock3/fts.md) · [PSDK (`psdk.md`)](./dock3/psdk.md) · [PSDK 自定义数据传输 (`psdk-transmit-custom-data.md`)](./dock3/psdk-transmit-custom-data.md) · [ESDK 自定义数据传输 (`esdk-transmit-custom-data.md`)](./dock3/esdk-transmit-custom-data.md)

#### DJI Dock 4
- [设备属性 (`properties.md`)](./dock4/properties.md) · [设备管理 (`device.md`)](./dock4/device.md) · [组织管理 (`organization.md`)](./dock4/organization.md)
- [直播功能 (`live.md`)](./dock4/live.md) · [媒体管理 (`media.md`)](./dock4/media.md) · [航线管理 (`wayline.md`)](./dock4/wayline.md)
- [HMS 管理 (`hms.md`)](./dock4/hms.md) · [远程调试 (`cmd.md`)](./dock4/cmd.md) · [固件升级 (`firmware.md`)](./dock4/firmware.md)
- [远程日志 (`log.md`)](./dock4/log.md) · [配置更新 (`config.md`)](./dock4/config.md) · [指令飞行 (`drc.md`)](./dock4/drc.md)
- [自定义飞行区 (`custom-fly-region.md`)](./dock4/custom-fly-region.md) · [远程解禁 (`flysafe.md`)](./dock4/flysafe.md) · [AirSense (`airsense.md`)](./dock4/airsense.md)
- [远程控制 (`remote-control.md`)](./dock4/remote-control.md) · [FTS 飞行终止系统 (`fts.md`)](./dock4/fts.md) · [负载控制 (`payload-control.md`)](./dock4/payload-control.md)

---

### 二、配套飞行器属性
- [M3D / M3TD（适配 Dock 2）](./aircraft/m3d-properties.md)
- [M4D / M4TD（适配 Dock 3）](./aircraft/m4d-properties.md)
- [M5TD（适配 Dock 4）](./aircraft/m5td-properties.md)

---

### 三、O4 地面站
- [设备属性 (`properties.md`)](./ground-station/o4/properties.md) · [设备管理 (`device.md`)](./ground-station/o4/device.md) · [组织管理 (`organization.md`)](./ground-station/o4/organization.md)
- [远程调试 (`cmd.md`)](./ground-station/o4/cmd.md) · [空域安全 (`airspace-safety.md`)](./ground-station/o4/airspace-safety.md) · [固件升级 (`firmware.md`)](./ground-station/o4/firmware.md)
- [远程日志 (`log.md`)](./ground-station/o4/log.md) · [配置更新 (`config.md`)](./ground-station/o4/config.md) · [指令飞行 (`drc.md`)](./ground-station/o4/drc.md)
- [远程控制 (`remote-control.md`)](./ground-station/o4/remote-control.md) · [航线管理 (`wayline.md`)](./ground-station/o4/wayline.md) · [HMS 管理 (`hms.md`)](./ground-station/o4/hms.md) · [远程解禁 (`flysafe.md`)](./ground-station/o4/flysafe.md)

---

### 四、公共参考与字典
- [产品支持与设备枚举表 (`product-support.md`)](./reference/product-support.md)
- [Cloud API 公共错误码表 (`error-code.md`)](./reference/error-code.md)
- [HMS 功能说明 (`hms-feature.md`)](./reference/hms-feature.md)
- [官方 HMS 告警文案 JSON 字典 (`hms.json`)](./reference/hms.json)
- [DJI Cloud API 错误码补充与排查建议 (`error-code-extra.md`)](./reference/error-code-extra.md)

---

### 五、官方硬件与光学参数规格
> 来源于 DJI Enterprise 官网，用于三维视频投影（FOV / 等效焦距 / 传感器画幅 / 云台限位 / 激光测距）与机型能力建模。
- [DJI Dock 2 + Matrice 3D / 3TD 规格参数 (`dock2-specs.md`)](./specs/dock2-specs.md)
- [DJI Dock 3 + Matrice 4D / 4TD 规格参数 (`dock3-specs.md`)](./specs/dock3-specs.md)
- [DJI Dock 4 + O4 地面站 + Matrice 5TD 规格参数 (`dock4-specs.md`)](./specs/dock4-specs.md)
