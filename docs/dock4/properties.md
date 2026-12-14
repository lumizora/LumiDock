# 设备属性

2026-11-24
5 分
1 用户已评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/20.dock/30.dock4/00.properties.md)

- [设备属性列表](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/properties.html#%E8%AE%BE%E5%A4%87%E5%B1%9E%E6%80%A7%E5%88%97%E8%A1%A8)
- [设备属性推送](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/properties.html#%E8%AE%BE%E5%A4%87%E5%B1%9E%E6%80%A7%E6%8E%A8%E9%80%81)
- [设备属性设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/properties.html#%E8%AE%BE%E5%A4%87%E5%B1%9E%E6%80%A7%E8%AE%BE%E7%BD%AE)
- [附录：视觉踏勘状态枚举](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/properties.html#%E9%99%84%E5%BD%95-%E8%A7%86%E8%A7%89%E8%B8%8F%E5%8B%98%E7%8A%B6%E6%80%81%E6%9E%9A%E4%B8%BE)

### 设备属性列表

| 上报设备 | Topic 中的 _{device\_sn}_ | 属性内容 |
| --- | --- | --- |
| 地面站 | 地面站 SN | 供电与电池、定位标定、home 点与备降点、图传拓扑、外设与网络等，见下文「一、地面站属性」 |
| 机场 | 机场 SN | 舱盖、空调、仓内电池与换电、机场供电、舱内环境、飞行器在舱状态等，见下文「二、机场属性」 |
| 飞行器 | 飞行器 SN | 飞行器自身属性与负载（相机等）属性，见 [M5TD 设备属性open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/aircraft/m5td-properties.html) |

- pushMode：
  - 0：设备推送定频数据（Topic：thing/product/ _{device\_sn}_/osd）
  - 1：设备状态变化时推送数据（Topic：thing/product/ _{device\_sn}_/state）
- accessMode：
  - r：属性只读
  - rw：属性可读写（Topic：thing/product/ _{gateway\_sn}_/property/set）
- 字段名即上报 JSON 中的 key，嵌套结构以 `»` 表示层级（`»` 为一级子字段，`»»` 为二级，以此类推）。
- 部分属性带前置条件（如设备不具备该硬件、未开启对应开关、电池不在位时），条件不满足时该字段 **不会出现** 在报文中，云端解析需容忍字段缺失。
- 数值型属性取不到有效值时，设备统一上报无效占位值 **32767**，云端需过滤后再展示。

#### 一、地面站属性

地面站属性的完整清单见 [O4 地面站设备属性open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/properties.html)。

| Column | Name | Type | constraint | Description | accessMode | pushMode |
| --- | --- | --- | --- | --- | --- | --- |
| mode\_code | 地面站工作状态 | enum\_int | {"0":"空闲中","1":"现场调试","2":"远程调试","3":"固件升级中","4":"作业中","5":"待标定","6":"低功耗"} |  | r | 0 |
| basestation\_work\_mode | 基站工作子模式 | enum\_int | {"0":"漫游基站","1":"外接机场","2":"简易机场"} | 机场 4 拓扑下为 1（外接机场） | r | 0 |
| deployment\_mode | 部署模式 | enum\_int | {"0":"未部署","1":"固定部署","2":"移动部署"} | 机场与地面站均会上报该字段，各自表示自身的部署模式 | r | 0 |
| low\_power\_switch\_state | 低功耗开关状态 | enum\_int | {"0":"关闭","1":"开启"} | 与 mode\_code 为 6 配合表示当前是否处于低功耗 | r | 0 |
| home\_position\_is\_valid | home 点有效性 | enum\_int | {"0":"航向和经纬度坐标都无效","1":"航向和经纬度坐标都有效","2":"航向有效，经纬度无效","3":"经纬度有效，航向无效"} | 未标定时经纬度无效，此时 latitude、longitude 波动较大，不建议使用 | r | 1 |
| latitude | 纬度 | double | {"max":"90","min":"-90"} | 机场 4 的 home 点纬度以本属性为准 | r | 0 |
| longitude | 经度 | double | {"max":"180","min":"-180"} | 机场 4 的 home 点经度以本属性为准 | r | 0 |
| height | 椭球高度 | double | {"unit\_name":"米 / m"} | 机场 4 的 home 点高度以本属性为准 | r | 0 |
| alternate\_land\_point | 备降点 | struct |  | 机场 4 的备降点以本属性为准 | r | 0 |
| »latitude | 纬度 | float |  |  |  | 0 |
| »longitude | 经度 | float |  |  |  | 0 |
| »height | 椭球高度 | float | {"unit\_name":"米 / m"} |  |  | 0 |
| »safe\_land\_height | 安全高度（备降转移高） | int | {"unit\_name":"米 / m"} |  |  | 0 |
| »is\_configured | 是否已设置备降点 | enum\_int | {"0":"未设置","1":"已设置"} | 经纬度接近 0 时上报 0 | r | 0 |
| position\_state | 搜星状态 | struct |  |  | r | 0 |
| »is\_calibration | 是否标定 | enum\_int | {"0":"未标定","1":"已标定"} |  |  | 0 |
| »is\_fixed | 是否收敛 | enum\_int | {"0":"未开始","1":"收敛中","2":"收敛成功","3":"收敛失败"} |  |  | 0 |
| »quality | 搜星档位 | enum\_int | {"0":"0档（几乎无信号）","1":"1档","2":"2档","3":"3档","4":"4档","5":"5档","10":"RTK fixed"} |  |  | 0 |
| »gps\_number | GPS 搜星数量 | int |  |  |  | 0 |
| »rtk\_number | RTK 搜星数量 | int |  | 参与解算的卫星总数 |  | 0 |
| self\_converge\_coordinate | 自收敛坐标 | struct |  |  | r | 0 |
| »longitude | 经度 | double | {"max":"180","min":"-180"} |  |  | 0 |
| »latitude | 纬度 | double | {"max":"90","min":"-90"} |  |  | 0 |
| »height | 椭球高度 | double | {"unit\_name":"米 / m"} |  |  | 0 |
| power\_mode | 供电模式 | enum\_int | {"0":"电池供电","1":"PD 供电","2":"POE 供电"} |  | r | 0 |
| battery\_voltage | 电池电压 | int | {"unit\_name":"毫伏 / mV"} |  | r | 0 |
| poe\_status | POE 供电功率档位 | enum\_int | {"0":"无 POE 接入","1":"POE 功率过低，不支持充电","2":"25.5W","3":"51W","4":"71W"} | 与 power\_mode 为 2（POE 供电）配合使用 | r | 0 |
| rtcm\_info | RTK 标定源 | struct |  |  | r | 1 |
| »mount\_point | 网络 RTK 挂载点信息 | text | {"length":""} |  |  | 1 |
| »port | 网络端口信息 | text | {"length":""} |  |  | 1 |
| »host | 网络 host 信息 | text | {"length":""} |  |  | 1 |
| »rtcm\_device\_type | 设备类型 | enum\_int | {"0":"遥控器","1":"机场","2":"中继"} | 地面站当前工作角色 |  | 1 |
| »source\_type | 标定类型 | enum\_int | {"0":"未标定","1":"自收敛标定","2":"手动标定","3":"网络 RTK 标定"} |  |  | 1 |
| network\_state | 网络状态 | struct |  |  | r | 0 |
| »type | 网络类型 | enum\_int | {"1":"4G","2":"以太网"} |  |  | 0 |
| »quality | 网络质量 | enum\_int | {"0":"无信号","1":"差","2":"较差","3":"一般","4":"较好","5":"好"} | 仅网络类型为 4G 时有效 |  | 0 |
| »rate | 网络速率 | int | {"unit\_name":"千字节每秒 / KB/s"} |  |  | 0 |
| lan\_status | LAN 口连接状态 | enum\_int | {"0":"未连接","1":"连接速率过低","2":"100Mbps","3":"1000Mbps","4":"不支持的连接速率"} |  | r | 0 |
| sub\_device | 子设备状态 | struct |  | 地面站所连子设备（飞行器等）的连接与配对状态 | r | 1 |
| »device\_sn | 子设备序列号（SN） | text | {"length":""} |  |  | 1 |
| »device\_model\_key | 子设备枚举值 | text | {"length":""} | 格式为 _{domain-type-subtype}_，子设备离线时可能为空串 |  | 1 |
| »device\_online\_status | 子设备开机状态 | enum\_int | {"0":"关机","1":"开机"} |  |  | 1 |
| »device\_paired | 子设备是否已对频 | enum\_int | {"0":"未对频","1":"已对频"} |  |  | 1 |
| country | 国家区域码 | text |  | 地区码，如 `CN` | r | 0 |
| acc\_time | 累计运行时长 | int | {"unit\_name":"秒 / s"} |  | r | 0 |
| storage | 存储容量 | struct |  |  | r | 0 |
| »total | 总容量 | int | {"unit\_name":"千字节 / KB"} |  |  | 0 |
| »used | 已使用容量 | int | {"unit\_name":"千字节 / KB"} |  |  | 0 |
| peripherals\_info | 外设信息列表 | array |  | 已接入三方外设（RID / 摄像头 等）的接入登记信息 | r | 1 |
| »device\_sn | 外设唯一 ID | text |  | 外设序列号 |  | 1 |
| »name | 外设名称 | text |  | 外设显示名称，默认按品类命名（如 RID 外设为 `RID`、相机为 `CAMERA`） |  | 1 |
| »port | 挂载端口 | enum\_int | {"0":"LAN 口","1":"WAN 口"} | 外设接入地面站的网口 |  | 1 |
| »type | 外设品类 | enum\_int | {"0":"其它","1":"相机","2":"DAA（感知与避让）","3":"雷达","4":"电源","5":"第三方机库","6":"边缘计算设备","7":"RID"} | 外设类型，区分不同品类外设 |  | 1 |
| »ip\_addr | 外设 IP 地址 | text |  | 外设在局域网 / 广域网中的 IP 地址 |  | 1 |
| »need\_auth | 是否需要鉴权 | bool |  | 外设接入是否需要鉴权 |  | 1 |
| »main\_device | 是否为主设备 | bool |  | 可选字段；同品类存在多个外设时，仅主设备上报为 `true` |  | 1 |
| peripheral\_list | 外设能力集列表 | array |  | 每项对应一个外设的支持能力与版本 | r | 1 |
| »device\_sn | 外设唯一 ID | text |  | 外设序列号 |  | 1 |
| »rid | RID 能力 | struct |  | 不支持时不上报 |  | 1 |
| »»supported | 是否支持 | bool |  |  |  | 1 |
| »»version | 能力版本号 | text |  |  |  | 1 |
| »adsb | ADS-B 能力 | struct |  | 不支持时不上报 |  | 1 |
| »»supported | 是否支持 | bool |  |  |  | 1 |
| »»version | 能力版本号 | text |  |  |  | 1 |
| »dock\_control | 第三方机库控制能力 | struct |  | 外设品类为第三方机库时上报 |  | 1 |
| »»supported | 是否支持 | bool |  |  |  | 1 |
| »»version | 能力版本号 | text |  |  |  | 1 |

#### 二、机场属性

**注意：** 机场还会以自身 SN 上报「一、地面站属性」表中的 `alternate_land_point` 与 `low_power_switch_state`。

| Column | Name | Type | constraint | Description | accessMode | pushMode |
| --- | --- | --- | --- | --- | --- | --- |
| mode\_code | 机场状态 | enum\_int | {"0":"空闲中","1":"现场调试","2":"远程调试","3":"固件升级中","4":"作业中","5":"待标定","6":"低功耗","8":"换电中","9":"日志上报中"} |  | r | 0 |
| temp\_mode\_state | 是否处于临时模式 | bool | {"false":"否","true":"是"} |  | r | 0 |
| flighttask\_step\_code | 机场任务状态 | enum\_int | {"0":"作业准备中","1":"飞行作业中","2":"作业后状态恢复","3":"自定义飞行区更新中","4":"地形障碍物更新中","5":"任务空闲","255":"飞行器异常","256":"未知状态"} |  | r | 0 |
| cover\_state | 舱盖状态 | enum\_int | {"0":"关闭","1":"打开","2":"半开","3":"舱盖状态异常"} |  | r | 0 |
| putter\_state | 推杆状态 | enum\_int | {"0":"全关","1":"全开","2":"半开（区间位置）"} |  | r | 0 |
| gimbal\_holder\_state | 云台夹持器状态 | enum\_int | {"0":"未锁定或离线","1":"已锁定","2":"其它状态"} |  | r | 0 |
| supplement\_light\_state | 补光灯状态 | enum\_int | {"0":"关闭","1":"打开"} |  | r | 0 |
| alarm\_state | 机场声光报警状态 | enum\_int | {"0":"关闭","1":"开启"} |  | r | 0 |
| emergency\_stop\_state | 紧急停止按钮状态 | enum\_int | {"0":"未急停","1":"已急停"} | 仅获取成功时上报 | r | 0 |
| air\_conditioner | 机场空调工作状态信息 | struct |  |  | r | 0 |
| »air\_conditioner\_state | 机场空调状态 | enum\_int | {"0":"空闲模式(无制冷、制热、除湿等)","1":"制冷模式","2":"制热模式","3":"除湿模式","4":"制冷退出模式","5":"制热退出模式","6":"除湿退出模式","7":"制冷准备模式","8":"制热准备模式","9":"除湿准备模式","10":"风冷准备中","11":"风冷中","12":"风冷退出中","13":"除雾准备中","14":"除雾中","15":"除雾退出中"} | 空调同一时刻仅存在一种工作模式 |  | 0 |
| »switch\_time | 剩余等待可切换时间 | int | {"unit\_name":"秒 / s"} | 空调状态按「准备模式 → 工作模式 → 退出模式 → 空闲模式」流转，本字段表示当前状态还需多久可切换至下一状态。例如空闲状态下开启制冷会先进入制冷准备模式，此时本字段表示还需多久进入制冷工作模式 |  | 0 |
| environment\_temperature | 环境温度 | float | {"unit\_name":"摄氏度 / °C"} |  | r | 0 |
| temperature | 舱内温度 | float | {"unit\_name":"摄氏度 / °C"} |  | r | 0 |
| humidity | 舱内湿度 | float | {"max":"100","min":"0","step":"0.1","unit\_name":"相对湿度 / %RH"} |  | r | 0 |
| wind\_speed | 风速 | float | {"unit\_name":"米每秒 / m/s"} |  | r | 0 |
| rainfall | 降雨量 | enum\_int | {"0":"无雨","1":"小雨","2":"中雨","3":"大雨"} |  | r | 0 |
| electric\_supply\_voltage | 市电输入电压 | int | {"unit\_name":"伏 / V"} |  | r | 0 |
| working\_voltage | 工作电压 | int | {"unit\_name":"毫伏 / mV"} | ACDC 输出至主板的工作电压 | r | 0 |
| working\_current | 工作电流 | float | {"unit\_name":"毫安 / mA"} | ACDC 输出至主板的工作电流 | r | 0 |
| acdc\_power\_input | ACDC 输入功率 | float | {"unit\_name":"瓦 / W"} | 无市电输入时为 0 | r | 0 |
| battery\_maintenance\_state | 蓄电池保养状态 | int |  | 机场 4 不使用蓄电池，该字段无实际意义 | r | 0 |
| battery\_maintenance\_time\_left | 蓄电池保养剩余时间 | int | {"unit\_name":"秒 / s"} | 机场 4 不使用蓄电池，该字段无实际意义 | r | 0 |
| poe\_link\_status | POE 网口链路状态 | int |  | 机场对外 POE 供电网口的链路状态。0 表示未连接，非 0 表示已连接 | r | 0 |
| poe\_power\_output | POE 输出功率 | float | {"unit\_name":"瓦 / W"} | 网口未连接时为 0 | r | 0 |
| battery\_swap\_times | 累计换电次数 | int | {"unit\_name":"次 / count"} |  | r | 0 |
| battery\_system | 仓内电池系统信息 | struct |  |  | r | 0 |
| »total\_slots | 总电池仓位数 | int |  |  |  | 0 |
| »present\_count | 在位电池数量 | int |  |  |  | 0 |
| »slots | 各仓位信息 | array | {"size": -, "item\_type": struct} | 数组长度等于 total\_slots |  | 0 |
| »»slot\_id | 仓位号 | int | {"min":"1"} | 从 1 开始编号 |  | 0 |
| »»pack\_presence | 电池状态 | enum\_int | {"0":"无电池","1":"可用","2":"充电中，可用","3":"快充中，可用","4":"已充满，可用","5":"通信异常，不可用","6":"可恢复异常，不可用","7":"不可恢复异常，不可用","8":"已关闭，不可用","9":"存储模式，可用","10":"备电中，不可用","11":"未就绪，不可用","12":"电量过低待充电，不可用","13":"通信等待中，不可用","14":"唤醒等待中，不可用","15":"智能充电中，可用","16":"自加热中，可用"} | 取值为 0 表示该仓位无电池；非 0 表示电池在位，以下字段仅在电池在位时上报 |  | 0 |
| »»pull\_cnt | 该仓位累计拉出次数 | int |  |  |  | 0 |
| »»push\_cnt | 该仓位累计推入次数 | int |  |  |  | 0 |
| »»battery\_sn | 电池序列号（SN） | text |  | 仅在位时上报 |  | 0 |
| »»capacity\_percent | 电池剩余电量 | int | {"max":"100","min":"0","unit\_name":"百分比 / %"} | 仅在位时上报 |  | 0 |
| »»soh\_percent | 电池健康度 | int | {"max":"100","min":"0","unit\_name":"百分比 / %"} | 仅在位时上报 |  | 0 |
| »»voltage | 电池电压 | int | {"unit\_name":"毫伏 / mV"} | 仅在位时上报 |  | 0 |
| »»temperature | 电池温度 | float | {"step":"0.1","unit\_name":"摄氏度 / °C"} | 仅在位时上报 |  | 0 |
| »»loop\_times | 电池循环次数 | int |  | 仅在位时上报 |  | 0 |
| »»heat\_state | 电池加热状态 | enum\_int | {"0":"未开启加热或保温","1":"加热中","2":"保温中"} | 仅在位时上报 |  | 0 |
| »»firmware\_version | 电池固件版本 | text |  | 格式为 a.b.c.d，仅在位时上报 |  | 0 |
| »»type | 电池类型 | int |  | 仅在位时上报 |  | 0 |
| »»sub\_type | 电池子类型 | int |  | 仅在位时上报 |  | 0 |
| battery\_store\_mode | 电池运行模式 | enum\_int | {"0":"空闲","1":"计划模式","2":"应急模式"} | 当前非计划模式时统一上报 2 | r | 0 |
| drone\_in\_dock | 飞行器是否在舱 | enum\_int | {"0":"舱外","1":"舱内"} |  | r | 0 |
| drone\_charge\_state | 飞行器充电状态 | struct |  |  | r | 0 |
| »state | 充电状态 | enum\_int | {"0":"空闲","1":"充电中"} |  |  | 0 |
| »capacity\_percent | 电量百分比 | int | {"max":"100","min":"0"} |  |  | 0 |
| drone\_battery\_maintenance\_info | 飞行器电池保养信息 | struct |  | 飞行器在舱关机时，由机场代为上报其电池信息 | r | 0 |
| »maintenance\_state | 保养状态 | enum\_int | {"0":"无需保养","1":"待保养","2":"正在保养"} |  |  | 0 |
| »maintenance\_time\_left | 电池保养剩余时间 | int | {"unit\_name":"小时 / h"} | 向下取整 |  | 0 |
| »heat\_state | 电池加热保温状态 | enum\_int | {"0":"未开启加热或保温","1":"加热中","2":"保温中"} |  |  | 0 |
| »batteries | 电池详细信息 | array | {"size": -, "item\_type": struct} |  |  | 0 |
| »»index | 电池序号 | int | {"min":"0"} | 固定为 0 |  | 0 |
| »»capacity\_percent | 电池剩余电量 | int | {"max":"100","min":"0"} | 正常范围 0~100 |  | 0 |
| »»voltage | 电压 | int | {"unit\_name":"毫伏 / mV"} | 正常范围 0~28000 mV |  | 0 |
| »»temperature | 温度 | float | {"step":"0.1","unit\_name":"摄氏度 / °C"} | 正常范围 -40~150 °C |  | 0 |
| first\_power\_on | 飞行器首次上电时间 | int | {"unit\_name":"毫秒 / ms"} |  | r | 0 |
| maintain\_status | 机场保养信息 | struct |  |  | r | 0 |
| »maintain\_status\_array | 保养信息数组 | array | {"size": -, "item\_type": struct} |  |  | 0 |
| »»state | 保养状态 | enum\_int | {"0":"无保养","1":"有保养"} |  |  | 0 |
| »»last\_maintain\_type | 上一次保养类型 | enum\_int | {"0":"无保养","17":"机场常规保养","18":"机场深度保养"} |  |  | 0 |
| »»last\_maintain\_time | 上一次保养时间 | date | {"unit\_name":"秒 / s"} |  |  | 0 |
| »»last\_maintain\_work\_sorties | 上一次保养时作业架次 | int | {"max":"2147483647","min":"0","step":"1"} |  |  | 0 |
| job\_number | 机场累计作业次数 | int | {"unit\_name":"次 / count"} |  | r | 0 |
| acc\_time | 机场累计运行时长 | int | {"unit\_name":"秒 / s"} |  | r | 1 |
| activation\_time | 机场激活时间（Unix 时间戳） | int | {"unit\_name":"秒 / s"} |  | r | 0 |
| deployment\_mode | 部署模式 | enum\_int | {"0":"未部署","1":"固定部署","2":"移动部署"} |  | r | 0 |
| storage | 存储容量 | struct |  |  | r | 0 |
| »total | 总容量 | int | {"unit\_name":"千字节 / KB"} |  |  | 0 |
| »used | 已使用容量 | int | {"unit\_name":"千字节 / KB"} | 已扣除系统预留空间 |  | 0 |
| media\_file\_detail | 媒体文件上传细节 | struct |  |  | r | 0 |
| »remain\_upload | 待上传数量 | int |  |  |  | 0 |
| relative\_alternate\_land\_point | 相对备降点 | struct |  |  | r | 0 |
| »longitude | 相对备降点经度 | float |  |  |  | 0 |
| »latitude | 相对备降点纬度 | float |  |  |  | 0 |
| »safe\_land\_height | 安全降落高度 | int | {"unit\_name":"米 / m"} |  |  | 0 |
| »status | 获取相对备降点的返回码 | int |  | 0 表示获取成功 |  | 0 |
| tilt\_angle | 机场倾斜角 | float | {"step":"0.01","unit\_name":"度 / °"} | 保留两位小数，仅支持倾斜角上报的机型上报 | r | 0 |
| tilt\_valid\_flag | 倾斜角有效标志 | enum\_int | {"0":"无效","1":"有效"} | 与 tilt\_angle 一同上报 | r | 0 |
| home\_position\_is\_valid | home 点有效性 | enum\_int | {"0":"航向和经纬度坐标都无效","1":"航向和经纬度坐标都有效","2":"航向有效，经纬度无效","3":"经纬度有效，航向无效"} | 机场 4 拓扑下请以地面站上报的同名属性为准 | r | 0 |
| latitude | 纬度 | double | {"max":"90","min":"-90","step":"0.01"} | 机场 4 拓扑下请以地面站上报的同名属性为准 | r | 0 |
| longitude | 经度 | double | {"max":"180","min":"-180","step":"0.01"} | 机场 4 拓扑下请以地面站上报的同名属性为准 | r | 0 |
| height | 椭球高度 | double | {"unit\_name":"米 / m"} | 机场 4 拓扑下请以地面站上报的同名属性为准 | r | 0 |
| heading | 机场朝向角 | double | {"max":"180","min":"-180","unit\_name":"度 / °"} | 已废弃，不建议使用 | r | 0 |
| position\_state | 搜星状态 | struct |  |  | r | 0 |
| »is\_calibration | 是否标定 | enum\_int | {"0":"未标定","1":"已标定"} |  |  | 0 |
| »is\_fixed | 是否收敛 | enum\_int | {"0":"未开始","1":"收敛中","2":"收敛成功","3":"收敛失败"} |  |  | 0 |
| »quality | 搜星档位 | enum\_int | {"0":"0档（几乎无信号）","1":"1档","2":"2档","3":"3档","4":"4档","5":"5档","10":"RTK fixed"} |  |  | 0 |
| »gps\_number | GPS 搜星数量 | int |  |  |  | 0 |
| »rtk\_number | RTK 搜星数量 | int |  |  |  | 0 |
| self\_converge\_coordinate | 自收敛坐标 | struct |  |  | r | 0 |
| »latitude | 纬度 | double | {"max":"90","min":"-90","step":"0.01"} |  |  | 0 |
| »longitude | 经度 | double | {"max":"180","min":"-180","step":"0.01"} |  |  | 0 |
| »height | 椭球高度 | double | {"unit\_name":"米 / m"} |  |  | 0 |
| rtcm\_info | 机场 RTK 标定源 | struct |  |  | r | 1 |
| »mount\_point | 网络 RTK 挂载点信息 | text | {"length":""} |  |  | 0 |
| »port | 网络端口信息 | text | {"length":""} |  |  | 0 |
| »host | 网络 host 信息 | text | {"length":""} |  |  | 0 |
| »rtcm\_device\_type | 设备类型 | enum\_int | {"0":"遥控器","1":"机场","2":"中继"} | 机场场景下通常为 `1` |  | 0 |
| »source\_type | 标定类型 | enum\_int | {"0":"未标定","1":"自收敛标定","2":"手动标定","3":"网络RTK标定"} |  |  | 0 |
| network\_state | 网络状态 | struct |  |  | r | 0 |
| »type | 网络类型 | enum\_int | {"1":"4G","2":"以太网"} |  |  | 0 |
| »quality | 网络质量 | enum\_int | {"0":"无信号","1":"差","2":"较差","3":"一般","4":"较好","5":"好"} | 仅网络类型为 4G 时有效 |  | 0 |
| »rate | 网络速率 | float | {"unit\_name":"千字节每秒 / KB/s"} |  |  | 0 |
| lan\_status | LAN 口连接状态 | enum\_int | {"0":"未连接","1":"连接速率过低","2":"100Mbps","3":"1000Mbps","4":"不支持的连接速率"} |  | r | 0 |
| wifi\_status | WiFi 状态 | struct |  | 仅开启 WiFi 状态上报时上报 | r | 0 |
| »wifi\_link | WiFi 连接状态 | enum\_int | {"0":"未连接","1":"已连接"} |  |  | 0 |
| »wifi\_speed | WiFi 速率 | int | {"unit\_name":"千字节每秒 / KB/s"} | 取整 |  | 0 |
| wireless\_link | 图传链路 | struct |  |  | r | 0 |
| »dongle\_number | 飞行器上 Dongle 数量 | int |  |  |  | 0 |
| »4g\_link\_state | 4G 链路连接状态 | enum\_int | {"0":"断开","1":"连接"} |  |  | 0 |
| »sdr\_link\_state | SDR 链路连接状态 | enum\_int | {"0":"断开","1":"连接"} |  |  | 0 |
| »link\_workmode | 图传链路模式 | enum\_int | {"0":"SDR 模式","1":"4G 融合模式"} |  |  | 0 |
| »sdr\_quality | SDR 信号质量 | int | {"max":"5","min":"0","step":"1"} |  |  | 0 |
| »4g\_quality | 总体 4G 信号质量 | int | {"max":"5","min":"0","step":"1"} |  |  | 0 |
| »4g\_uav\_quality | 天端 4G 信号质量 | int | {"max":"5","min":"0","step":"1"} | 飞行器端与 4G 服务器之间的信号质量 |  | 0 |
| »4g\_gnd\_quality | 地端 4G 信号质量 | int | {"max":"5","min":"0","step":"1"} | 地面端与 4G 服务器之间的信号质量 |  | 0 |
| »sdr\_freq\_band | SDR 频段 | float |  |  |  | 0 |
| »4g\_freq\_band | 4G 频段 | float |  |  |  | 0 |
| wireless\_link\_topo | 图传连接拓扑 | struct |  | 拓扑变化时上报。本字段 **仅包含有效的叶子节点**，被清除或已失效的节点不会出现在 `leaf_nodes` 中；需要完整节点列表时请使用下方的 `wireless_link_topo_all` | r | 1 |
| »secret\_code | 加密编码 | array | {"size": 28, "item\_type": int} | 按上报的数值列表原样读取 |  | 0 |
| »center\_node | 飞行器对频信息 | struct |  |  |  | 0 |
| »»sdr\_id | 扰码信息 | int64 |  | 64 位整数，为链路标识，不是物理测量量 |  | 0 |
| »»sn | 设备 SN | text | {"length":""} |  |  | 0 |
| »»model | 机型编码 | int |  | 图传链路侧的产品编码，与飞行器属性中的机型编码不同源，不要混用 |  | 0 |
| »»device\_type | 设备类型 | enum\_int | {"0":"天空端","1":"遥控器","2":"眼镜","3":"SDR 中继","4":"手机","5":"Beacon","6":"体感控制器","7":"机场","8":"图传屏","9":"RTK 基站","255":"无效","65535":"未知"} | 图传链路侧上报的节点设备类型 |  | 0 |
| »»valid | 节点信息是否有效 | bool | {"false":"无效或已清除","true":"有效"} |  |  | 0 |
| »leaf\_nodes | 机场 / 地面站对频信息 | array | {"size": -, "item\_type": struct} | 仅包含有效的叶子节点 |  | 0 |
| »»sdr\_id | 扰码信息 | int64 |  | 64 位整数，为链路标识，不是物理测量量 |  | 0 |
| »»sn | 设备 SN | text | {"length":""} |  |  | 0 |
| »»control\_source\_index | 控制源序号 | enum\_int | {"0":"无效槽位","1":"A 控","2":"B 控","3":"UAV"} | `1` 为 A 槽，`2` 为 B 槽；`0`、`3` 为协议中定义的其他取值，叶子节点的实际上报范围依设备拓扑而定 |  | 0 |
| »»model | 机型编码 | int |  | 图传链路侧的产品编码，与飞行器属性中的机型编码不同源，不要混用 |  | 0 |
| »»device\_type | 设备类型 | enum\_int | {"0":"天空端","1":"遥控器","2":"眼镜","3":"SDR 中继","4":"手机","5":"Beacon","6":"体感控制器","7":"机场","8":"图传屏","9":"RTK 基站","255":"无效","65535":"未知"} | 图传链路侧上报的节点设备类型 |  | 0 |
| »»valid | 节点信息是否有效 | bool | {"false":"无效或已清除","true":"有效"} | 本数组中的叶子节点已过有效性过滤，固定为 `true` |  | 0 |
| wireless\_link\_topo\_all | 完整图传连接拓扑 | struct |  | 与 `wireless_link_topo` 结构相同，但 **保留全部叶子节点**（含无效或已清除的节点），由各节点的 `valid` 字段标识是否有效 | r | 1 |
| »secret\_code | 加密编码 | array | {"size": 28, "item\_type": int} | 按上报的数值列表原样读取 |  | 0 |
| »center\_node | 飞行器对频信息 | struct |  |  |  | 0 |
| »»sdr\_id | 扰码信息 | int64 |  | 64 位整数，为链路标识，不是物理测量量 |  | 0 |
| »»sn | 设备 SN | text | {"length":""} |  |  | 0 |
| »»model | 机型编码 | int |  | 图传链路侧的产品编码，与飞行器属性中的机型编码不同源，不要混用 |  | 0 |
| »»device\_type | 设备类型 | enum\_int | {"0":"天空端","1":"遥控器","2":"眼镜","3":"SDR 中继","4":"手机","5":"Beacon","6":"体感控制器","7":"机场","8":"图传屏","9":"RTK 基站","255":"无效","65535":"未知"} | 图传链路侧上报的节点设备类型 |  | 0 |
| »»valid | 节点信息是否有效 | bool | {"false":"无效或已清除","true":"有效"} |  |  | 0 |
| »leaf\_nodes | 机场 / 地面站对频信息 | array | {"size": -, "item\_type": struct} | 全部叶子节点，不按节点有效性过滤 |  | 0 |
| »»sdr\_id | 扰码信息 | int64 |  | 64 位整数，为链路标识，不是物理测量量 |  | 0 |
| »»sn | 设备 SN | text | {"length":""} |  |  | 0 |
| »»control\_source\_index | 控制源序号 | enum\_int | {"0":"无效槽位","1":"A 控","2":"B 控","3":"UAV"} | `1` 为 A 槽，`2` 为 B 槽；`0`、`3` 为协议中定义的其他取值，叶子节点的实际上报范围依设备拓扑而定 |  | 0 |
| »»model | 机型编码 | int |  | 图传链路侧的产品编码，与飞行器属性中的机型编码不同源，不要混用 |  | 0 |
| »»device\_type | 设备类型 | enum\_int | {"0":"天空端","1":"遥控器","2":"眼镜","3":"SDR 中继","4":"手机","5":"Beacon","6":"体感控制器","7":"机场","8":"图传屏","9":"RTK 基站","255":"无效","65535":"未知"} | 图传链路侧上报的节点设备类型 |  | 0 |
| »»valid | 节点信息是否有效 | bool | {"false":"无效或已清除","true":"有效"} |  |  | 0 |
| sub\_device | 子设备状态 | struct |  |  | r | 0 |
| »device\_sn | 子设备序列号（SN） | text | {"length":""} |  |  | 0 |
| »device\_model\_key | 子设备枚举值 | text | {"length":""} | 格式为 _{domain-type-subtype}_ |  | 0 |
| »device\_online\_status | 机场停机坪上的飞行器开机状态 | enum\_int | {"0":"关机","1":"开机"} |  |  | 0 |
| »device\_paired | 机场停机坪上的飞行器是否与机场对频 | enum\_int | {"0":"未对频","1":"已对频"} |  |  | 0 |
| live\_capacity | 网关设备直播能力 | struct |  |  | r | 1 |
| »available\_video\_number | 可选择推流的码流数量 | int |  |  |  | 0 |
| »coexist\_video\_number\_max | 可同时推流的最大码流数量 | int |  |  |  | 0 |
| »device\_list | 可选择的视频设备源 | array | {"size": -, "item\_type": struct} | 可选择的视频设备源（设备层，比如飞行器） |  | 0 |
| »»sn | 视频源设备序列号（SN） | text |  |  |  | 0 |
| »»available\_video\_number | 该设备可以被选择推流的码流数 | int |  |  |  | 0 |
| »»coexist\_video\_number\_max | 该设备可以同时被推流的码流数 | int |  |  |  | 0 |
| »»camera\_list | 该设备上的相机列表 | array | {"size": -, "item\_type": struct} |  |  | 0 |
| »»»camera\_index | 相机索引 | text |  | 使用 _{type-subtype-gimbalIndex}_ 的格式 |  | 0 |
| »»»available\_video\_number | 该相机可以被选择推流的码流数 | int |  |  |  | 0 |
| »»»coexist\_video\_number\_max | 该相机可以同时被推流的码流数 | int |  |  |  | 0 |
| »»»video\_list | 该相机可以选择的码流列表 | array | {"size": -, "item\_type": struct} |  |  | 0 |
| »»»»video\_index | 码流索引 | text |  |  |  | 0 |
| »»»»video\_type | 码流类型 | text |  |  |  | 0 |
| »»»»switchable\_video\_types | 该视频流支持切换的视频镜头类型 | array | {"size": -, "item\_type": text} |  |  | 0 |
| live\_status | 网关当前整体直播状态推送 | array | {"size": -, "item\_type": struct} |  | r | 1 |
| »video\_id | 直播码流标识符 | text |  | 格式为 _{sn}/{camera\_index}/{video\_index}_。其中 _{sn}_ 为视频源设备序列号， _{camera\_index}_ 为相机索引（ _{type-subtype-gimbalIndex}_ 格式）， _{video\_index}_ 为码流索引 |  | 0 |
| »video\_type | 视频类型 | text | {"length":"24"} | 表明视频镜头的类型，如 normal / wide / zoom / infrared 等 |  | 0 |
| »video\_quality | 直播码流的质量 | enum\_int | {"0":"自适应","1":"流畅","2":"标清","3":"高清","4":"超清"} |  |  | 0 |
| »status | 直播状态 | enum\_int | {"0":"未直播","1":"在直播"} |  |  | 0 |
| »error\_status | 错误码 | int | {"length":6} |  |  | 0 |
| drc\_state | DRC 链路的状态 | enum\_int | {"0":"未连接","1":"连接中","2":"已连接"} |  | r | 0 |
| dongle\_infos | 4G Dongle 信息 | array | {"size": -, "item\_type": struct} |  | r | 1 |
| »imei | Dongle IMEI | text |  | Dongle 的唯一识别标志 |  | 0 |
| »dongle\_type | Dongle 类型 | enum\_int | {"6":"旧 Dongle","10":"支持 eSIM 的新 Dongle"} |  |  | 0 |
| »eid | Dongle EID | text |  | eSIM 的唯一识别标志，用于查询套餐、购买服务 |  | 0 |
| »esim\_activate\_state | eSIM 激活状态 | enum\_int | {"0":"未知","1":"未激活","2":"已激活"} | 需要激活才能使用 |  | 0 |
| »sim\_card\_state | SIM 卡状态 | enum\_int | {"0":"未插入","1":"已插入"} | Dongle 中实体 SIM 卡的插入状态 |  | 0 |
| »sim\_slot | SIM 卡槽使能状态 | enum\_int | {"0":"未知","1":"实体 SIM 卡","2":"eSIM"} | 标识 Dongle 当前正在使用的 SIM 卡槽 |  | 0 |
| »esim\_infos | eSIM 信息 | array | {"size": -, "item\_type": struct} |  |  | 0 |
| »»telecom\_operator | 支持的运营商 | enum\_int | {"0":"未知","1":"移动","2":"联通","3":"电信"} |  |  | 0 |
| »»enabled | eSIM 使能状态 | bool | {"false":"未使用","true":"使用中"} | 同一时刻只能有一个 eSIM 处于使能状态 |  | 0 |
| »»iccid | SIM ICCID | text |  | SIM 卡的唯一识别标志 |  | 0 |
| »sim\_info | SIM 卡信息 | struct |  | 插入 Dongle 的实体 SIM 卡信息 |  | 0 |
| »»telecom\_operator | 支持的运营商 | enum\_int | {"0":"未知","1":"移动","2":"联通","3":"电信"} |  |  | 0 |
| »»sim\_type | SIM 卡类型 | enum\_int | {"0":"未知","1":"其他普通 SIM 卡","2":"三网卡"} |  |  | 0 |
| »»iccid | SIM ICCID | text |  | SIM 卡的唯一识别标志 |  | 0 |
| firmware\_version | 固件版本 | text | {"length":"64"} |  | r | 1 |
| firmware\_upgrade\_status | 固件升级状态 | enum\_int | {"0":"未升级","1":"升级中"} |  | r | 1 |
| compatible\_status | 固件一致性 | enum\_int | {"0":"不需要一致性升级","1":"需要一致性升级"} | 一致性升级是指飞行器某些模块的固件版本与系统匹配版本不一致，需要升级。例如飞行器与地面站已升级至最新版本，但更换电池后发现电池未升级，此时将提示一致性升级 | r | 1 |
| silent\_mode | 机场静音模式 | enum\_int | {"0":"非静音模式","1":"静音模式"} | 开启静音模式后：风扇转速降低、空调制冷性能下降、炎热天气下作业间隔变长；蜂鸣器声音关闭，开关舱盖时请注意周围安全；机场待机状态的白色指示灯关闭，其他运行状态的指示灯正常。该属性通过机场 OSD 定频上报，不通过 state 上报，设置成功后在下一次 OSD 报文中即可读到新值 | rw | 0 |
| air\_transfer\_enable | 空中回传 | bool | {"false":"关闭","true":"开启"} | 开启后，指令飞行与航线任务过程中拍摄的照片可快速回传至云端 | rw | 1 |
| user\_experience\_improvement | 用户体验改善计划 | enum\_int | {"0":"初始状态","1":"拒绝加入用户体验改善计划","2":"同意加入用户体验改善计划"} |  | rw | 1 |
| mobility\_status\_notify | 机场移动状态 | enum\_int | {"0":"未移动","1":"移动状态"} | 字段名中带 notify，但按普通属性以数值上报 | r | 1 |
| is\_beidou\_version | 是否为北斗版本 | bool | {"false":"否","true":"是"} |  | r | 1 |
| visual\_scout\_task\_info | 视觉踏勘任务信息 | struct |  |  | r | 1 |
| »task\_id | 任务 ID | text |  | 设备侧的踏勘任务标识 |  | 0 |
| »visual\_dxploration\_stage | 视觉踏勘阶段 | enum\_int | 见下文「附录：视觉踏勘状态枚举」 | 字段名沿用协议中的拼写 `dxploration` |  | 0 |
| »task\_schedule | 任务进度 | int | {"max":"100","min":"0","step":"1"} | 百分比 |  | 0 |
| »task\_duration | 任务已进行时长 | double | {"unit\_name":"秒 / s"} |  |  | 0 |
| »obstacle\_tag | 是否有障碍物接近 | bool | {"false":"否","true":"是"} |  |  | 0 |
| »error\_code | 任务错误码 | enum\_int | 见下文「附录：视觉踏勘状态枚举」 | `0` 表示无异常。阶段与错误码需同时读取，不要假设某个阶段只会出现特定错误码 |  | 0 |
| »hms\_error\_code | HMS 错误码 | text |  | 格式为 `0x` \+ 8 位大写十六进制，例如 `0x00000000` |  | 0 |
| »support\_a\_to\_b | 是否支持 A 起 B 降 | bool | {"false":"否","true":"是"} |  |  | 0 |
| »location | 踏勘点位置 | struct |  |  |  | 0 |
| »»scout\_latitude | 纬度 | double |  |  |  | 0 |
| »»scout\_longitude | 经度 | double |  |  |  | 0 |
| »»scout\_altitude | 高度 | double |  | 设备上报的原始高度值， **未做高度参考系换算** |  | 0 |
| »scout\_time | 踏勘时间 | struct |  |  |  | 0 |
| »»scout\_start\_local\_time | 开始时间 | double |  | 设备本地时间原值，协议未明确单位与纪元，不等同于报文中的 `timestamp` |  | 0 |
| »»scout\_finish\_local\_time | 结束时间 | double |  | 设备本地时间原值，协议未明确单位与纪元，不等同于报文中的 `timestamp` |  | 0 |
| ephemeris\_info | 星历信息 | struct |  |  | r | 1 |
| »ephemeris | 星历文件名 | text |  | 当前已获取的星历文件名 |  | 0 |
| ephemeris\_download\_state | 星历下载 / 上传状态 | struct |  | 除从网络下载外，还包含向设备上传的阶段 | r | 1 |
| »state | 处理阶段 | enum\_int | {"0":"空闲","1":"下载中","2":"下载成功","3":"下载失败","4":"上传中","5":"上传成功","6":"上传失败"} | `3`、`5`、`6` 上报后约 2 秒会自动回到 `0`；`2` 不做此复位 |  | 0 |
| drone\_type | 当前适配机型 | int |  | 机型切换流程中上报的飞行器型号编码。该值可能为飞行器当前机型，也可能为切换的目标机型，按上报值原样回填即可 | r | 1 |
| switch\_status | 机型切换状态 | enum\_int | {"0":"空闲","1":"切换固件","2":"重启机架","3":"重启飞控","4":"失败"} | 上报「失败」后会再推送一次「空闲」 | r | 1 |
| support\_type\_list | 支持切换的机型列表 | array | {"size": -, "item\_type": int} | 元素含义同 `drone_type`，与 `drone_type` 配合使用 | r | 1 |

### 设备属性推送

**Topic:** thing/product/ _{device\_sn}_/osd `定频数据：设备以 0.5HZ 的频率定时上报（pushMode 为 0 的属性）`

**Topic:** thing/product/ _{device\_sn}_/state `状态数据：设备在状态变化时上报（pushMode 为 1 的属性）`

**Direction:** up

**API 说明：**

负载属性上报是指飞行器挂载负载的属性上报，如相机的属性上报。一个负载由负载索引唯一确定（负载索引：产品类型-子类型-挂载位置 _{type-subtype-gimbalIndex}_）。type、sub\_type 的数值请参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html)，gimbalIndex 的对应关系请查看 [航线文件格式open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dji-wpml/common-element.html) 中的 wpml:payloadPositionIndex。

当前会涉及负载属性上报的协议有网关设备的`设备属性推送`以及直播功能的`直播能力更新`。对于`设备属性推送`，负载属性上报的内容为相机本身的信息，如云台俯仰、偏航、横滚的角度等；对于`直播能力更新`，负载属性上报的内容更多为相机在直播时的能力，如最大可同时推流的码流数量。负载属性的具体结构体请参考下文的 example。

**注意：** 地面站、机场、飞行器各自以自身 SN 作为 _{device\_sn}_ 上报；属性较多时设备会拆成多条消息分段推送，单条报文只包含部分字段，云端应按字段做增量合并而非整体覆盖。

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| data | 消息内容 | struct | {} | 内容可参考设备的设备属性。该字段为 JSON 对象 |
| » _camera\_index_ | type-subtype-gimbalIndex | text | {} | gimbalIndex 为相机挂载位置，type、sub\_type 请参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |

**Example:**

**Topic: thing/product/ _{ground\_station\_sn}_/osd**

```json
{
    "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "timestamp": 1757400927326,
    "data": {
        "mode_code": 0,
        "basestation_work_mode": 1,
        "low_power_switch_state": 0,
        "acc_time": 1859010,
        "latitude": 22.907809968,
        "longitude": 113.703482143,
        "height": 34.17,
        "home_position_is_valid": 1,
        "power_mode": 2,
        "battery_voltage": 25440,
        "poe_status": 3,
        "position_state": {
            "is_calibration": 1,
            "is_fixed": 2,
            "quality": 5,
            "gps_number": 6,
            "rtk_number": 25
        },
        "self_converge_coordinate": {
            "longitude": 113.703482143,
            "latitude": 22.907809968,
            "height": 34.17
        },
        "network_state": {
            "type": 2,
            "quality": 0,
            "rate": 1000
        },
        "lan_status": 3,
        "storage": {
            "total": 57931776,
            "used": 3416
        }
    },
    "gateway": "ground_station_sn"
}
```

**Topic: thing/product/ _{dock\_sn}_/osd**

```json
{
    "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "timestamp": 1667220873846,
    "data": {
        "job_number": 492,
        "acc_time": 1859010,
        "activation_time": 0,
        "maintain_status": {
            "maintain_status_array": [\
                {\
                    "state": 0,\
                    "last_maintain_type": 17,\
                    "last_maintain_time": 0,\
                    "last_maintain_work_sorties": 0\
                }\
            ]
        },
        "electric_supply_voltage": 231,
        "working_voltage": 25440,
        "working_current": 1120,
        "acdc_power_input": 28.5,
        "poe_link_status": 1,
        "poe_power_output": 25.5,
        "drone_battery_maintenance_info": {
            "maintenance_state": 0,
            "maintenance_time_left": 0,
            "heat_state": 0
        },
        "silent_mode": 0
    },
    "gateway": "ground_station_sn"
}
```

```json
{
    "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "timestamp": 1667220881576,
    "data": {
        "flighttask_step_code": 255,
        "media_file_detail": {
            "remain_upload": 0
        },
        "battery_swap_times": 128,
        "battery_system": {
            "total_slots": 5,
            "present_count": 2,
            "slots": [\
                {\
                    "slot_id": 1,\
                    "pack_presence": 1,\
                    "pull_cnt": 12,\
                    "push_cnt": 12,\
                    "battery_sn": "4BUPJ99DAD009W",\
                    "capacity_percent": 95,\
                    "soh_percent": 98,\
                    "voltage": 24303,\
                    "temperature": 33.3,\
                    "loop_times": 137,\
                    "heat_state": 0,\
                    "firmware_version": "02.00.20.44",\
                    "type": 0,\
                    "sub_type": 0\
                },\
                {\
                    "slot_id": 2,\
                    "pack_presence": 0,\
                    "pull_cnt": 3,\
                    "push_cnt": 3\
                }\
            ]
        },
        "wireless_link": {
            "4g_freq_band": 2.4,
            "4g_gnd_quality": 0,
            "4g_link_state": 0,
            "4g_quality": 0,
            "4g_uav_quality": 0,
            "dongle_number": 0,
            "link_workmode": 0,
            "sdr_freq_band": 2.4,
            "sdr_link_state": 0,
            "sdr_quality": 0
        }
    },
    "gateway": "ground_station_sn"
}
```

```json
{
    "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "timestamp": 1667220916697,
    "data": {
        "network_state": {
            "type": 2,
            "quality": 0,
            "rate": 5.097
        },
        "lan_status": 3,
        "wifi_status": {
            "wifi_link": 1,
            "wifi_speed": 866
        },
        "drone_charge_state": {
            "state": 0,
            "capacity_percent": 100
        },
        "drone_in_dock": 1,
        "first_power_on": 1631945855969,
        "rainfall": 0,
        "wind_speed": 0,
        "environment_temperature": 24,
        "temperature": 24.9,
        "humidity": 62,
        "storage": {
            "total": 82045336,
            "used": 51772
        },
        "mode_code": 0,
        "temp_mode_state": false,
        "cover_state": 0,
        "putter_state": 0,
        "gimbal_holder_state": 1,
        "supplement_light_state": 0,
        "emergency_stop_state": 0,
        "air_conditioner": {
            "air_conditioner_state": 0,
            "switch_time": 0
        },
        "battery_store_mode": 1,
        "alarm_state": 0,
        "tilt_angle": 0.5,
        "tilt_valid_flag": 1,
        "sub_device": {
            "device_sn": "1581F5BKD225D00BP891",
            "device_model_key": "0-130-0",
            "device_online_status": 0,
            "device_paired": 1
        }
    },
    "gateway": "ground_station_sn"
}
```

**Topic: thing/product/ _{aircraft\_sn}_/osd**

```json
{
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "data": {
        "99-0-0": {
            "measure_target_altitude": 0,
            "measure_target_distance": 591.70001220703125,
            "measure_target_error_state": 1,
            "measure_target_latitude": 0,
            "measure_target_longitude": 0,
            "payload_index": "99-0-0",
            "version": 1
        },
        "activation_time": 1667935211,
        "attitude_head": 41.7,
        "attitude_pitch": 2.7,
        "attitude_roll": 0,
        "battery": {
            "batteries": [\
                {\
                    "capacity_percent": 95,\
                    "firmware_version": "02.00.20.44",\
                    "high_voltage_storage_days": 16,\
                    "index": 0,\
                    "loop_times": 137,\
                    "sn": "4BUPJ99DAD009W",\
                    "sub_type": 0,\
                    "temperature": 33.3,\
                    "type": 0,\
                    "voltage": 24303\
                }\
            ],
            "capacity_percent": 95,
            "landing_power": 0,
            "remain_flight_time": 0,
            "return_home_power": 0
        },
        "distance_limit_status": {
            "distance_limit": 5000,
            "state": 0
        },
        "elevation": 0,
        "firmware_version": "05.01.0214",
        "gear": 1,
        "height": 38.417465209960938,
        "height_limit": 120,
        "home_distance": 0,
        "horizontal_speed": 0,
        "latitude": 0,
        "longitude": 0,
        "mode_code": 0,
        "night_lights_state": 0,
        "obstacle_avoidance": {
            "downside": 1,
            "horizon": 1,
            "upside": 1
        },
        "position_state": {
            "gps_number": 0,
            "is_fixed": 0,
            "quality": 0,
            "rtk_number": 0
        },
        "storage": {
            "total": 0,
            "used": 0
        },
        "total_flight_distance": 0,
        "total_flight_sorties": 0,
        "total_flight_time": 0,
        "track_id": "",
        "vertical_speed": 0,
        "wind_direction": 0,
        "wind_speed": 0
    },
    "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "timestamp": 1670422793916,
    "gateway": "ground_station_sn"
}
```

**Topic: thing/product/ _{device\_sn}_/state**

飞行器 state（多个属性同时变化）：

```json
{
    "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "timestamp": 1790231436325,
    "data": {
        "control_source": "A",
        "home_latitude": 22.58238553216132,
        "home_longitude": 113.97382972128418,
        "locked": false,
        "low_battery_warning_threshold": 25,
        "serious_low_battery_warning_threshold": 10,
        "payloads": [\
            {\
                "control_source": "B",\
                "firmware_version": "04.01.00.23",\
                "payload_index": "122-0-0",\
                "sn": "aircraft_sn-0"\
            }\
        ]
    },
    "gateway": "ground_station_sn"
}
```

飞行器 state（单个属性变化）：

```json
{
    "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "timestamp": 1790231436326,
    "data": {
        "wpmz_version": "1.0.6"
    },
    "gateway": "ground_station_sn"
}
```

地面站 state（直播能力 `live_capacity` 变化，载荷含机场与飞行器的码流能力）：

```json
{
    "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "timestamp": 1790245175808,
    "data": {
        "live_capacity": {
            "available_video_number": 4,
            "coexist_video_number_max": 4,
            "device_list": [\
                {\
                    "sn": "ground_station_sn",\
                    "available_video_number": 1,\
                    "coexist_video_number_max": 1,\
                    "camera_list": [\
                        {\
                            "camera_index": "166-0-0",\
                            "sn": "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",\
                            "available_video_number": 1,\
                            "coexist_video_number_max": 1,\
                            "video_list": [\
                                {\
                                    "video_index": "normal-0",\
                                    "video_type": "normal",\
                                    "switchable_video_types": [\
                                        "normal"\
                                    ]\
                                }\
                            ],\
                            "ptz": {\
                                "supported": false,\
                                "pan_range": {\
                                    "minimum": 0,\
                                    "maximum": 0,\
                                    "current": 0\
                                },\
                                "tilt_range": {\
                                    "minimum": 0,\
                                    "maximum": 0,\
                                    "current": 0\
                                },\
                                "speed_range": {\
                                    "minimum": 0,\
                                    "maximum": 0,\
                                    "current": 0\
                                }\
                            },\
                            "zoom": {\
                                "supported": false,\
                                "zoom10_range": {\
                                    "minimum": 0,\
                                    "maximum": 0,\
                                    "current": 0\
                                }\
                            },\
                            "alert": {\
                                "supported": true\
                            }\
                        }\
                    ]\
                },\
                {\
                    "sn": "aircraft_sn",\
                    "available_video_number": 2,\
                    "coexist_video_number_max": 1,\
                    "camera_list": [\
                        {\
                            "camera_index": "122-0-0",\
                            "available_video_number": 1,\
                            "coexist_video_number_max": 1,\
                            "video_list": [\
                                {\
                                    "video_index": "normal-0",\
                                    "video_type": "zoom",\
                                    "switchable_video_types": [\
                                        "normal",\
                                        "wide",\
                                        "zoom",\
                                        "ir"\
                                    ]\
                                }\
                            ]\
                        },\
                        {\
                            "camera_index": "176-0-0",\
                            "available_video_number": 1,\
                            "coexist_video_number_max": 1,\
                            "video_list": [\
                                {\
                                    "video_index": "normal-0",\
                                    "video_type": "normal",\
                                    "switchable_video_types": [\
                                        "normal"\
                                    ]\
                                }\
                            ]\
                        }\
                    ]\
                },\
                {\
                    "sn": "dock_sn",\
                    "available_video_number": 1,\
                    "coexist_video_number_max": 1,\
                    "camera_list": [\
                        {\
                            "camera_index": "165-0-7",\
                            "available_video_number": 1,\
                            "coexist_video_number_max": 1,\
                            "video_list": [\
                                {\
                                    "video_index": "normal-0",\
                                    "video_type": "normal",\
                                    "switchable_video_types": [\
                                        "normal"\
                                    ]\
                                }\
                            ]\
                        }\
                    ]\
                }\
            ]
        }
    },
    "gateway": "ground_station_sn"
}
```

地面站 state（外设信息与能力集变化）：

```json
{
    "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "timestamp": 1757400927326,
    "data": {
        "peripherals_info": [\
            {\
                "device_sn": "peripheral_sn",\
                "name": "RID",\
                "port": 0,\
                "type": 7,\
                "ip_addr": "192.168.50.10",\
                "need_auth": false,\
                "main_device": true\
            }\
        ],
        "peripheral_list": [\
            {\
                "device_sn": "peripheral_sn",\
                "rid": {\
                    "supported": true,\
                    "version": "1.0.0"\
                },\
                "adsb": {\
                    "supported": true,\
                    "version": "1.0.0"\
                }\
            }\
        ]
    },
    "gateway": "ground_station_sn"
}
```

### 设备属性设置

**Topic:** thing/product/ _{gateway\_sn}_/property/set

**Direction:** down

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| data | 消息内容 | struct | 按属性字段组织 | 内容可参考设备的设备属性。该字段为 JSON 对象，请求体中不带 `method` |

**Example:**

```json
{
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "data": {
        "distance_limit_status": {"state": 1}
    },
    "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "timestamp": 1643268212187
}
```

**Topic:** thing/product/ _{gateway\_sn}_/property/set\_reply

**Direction:** up

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| data | 消息内容 | struct | {} | 内容可参考设备的设备属性。该字段为 JSON 对象 |
| »»result | 设置结果 | int | {} | 0 表示成功，1 表示失败，2 表示超时，其余为具体的错误原因码 |

**Example:**

```json
{
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "data": {
        "distance_limit_status": {
            "state": {
                "result": 0
            }
        }
    },
    "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "timestamp": 1643268212187
}
```

### 附录：视觉踏勘状态枚举

#### 一、踏勘阶段

对应字段 `visual_scout_task_info.visual_dxploration_stage`。

| 值 | 含义 |
| --- | --- |
| 0 | 空闲 |
| 1 | 起飞 |
| 2 | 手动控制 |
| 3 | 转移至离场点 |
| 4 | 离场点踏勘 |
| 5 | 转移至方形航线起点 |
| 6 | 执行方形航线 |
| 7 | 转移至返航起点 |
| 8 | 返航 |
| 9 | 生成进离场航线及离线地图数据中 |
| 10 | 下载中 |
| 11 | 下载完成 |
| 12 | 下载失败 |
| 65535 | 未知 |

#### 二、踏勘错误码

对应字段 `visual_scout_task_info.error_code`。

| 值 | 含义 |
| --- | --- |
| 0 | 无异常 |
| 1 | 未知指令 |
| 2 | 用户终止任务 |
| 3 | 用户暂停任务 |
| 4 | 用户切换档位 |
| 5 | 当前正在执行任务中 |
| 6 | 当前没有执行任务 |
| 7 | 飞行器电机启动 |
| 8 | 飞行器不在空中 |
| 9 | 靠近限高 |
| 10 | 靠近限远 |
| 11 | 遥控器档位错误 |
| 12 | 失控 |
| 13 | 姿态模式 |
| 16 | 注册回调失败 |
| 17 | 抽象层数据异常 |
| 18 | 环境光过暗 |
| 19 | 局部地图异常 |
| 20 | GNSS 初始化失败 |
| 21 | GPS 信号弱 |
| 22 | 定位未对齐 |
| 23 | RTK 未收敛 |
| 24 | 飞行器定位异常 |
| 25 | 飞行器速度过大 |
| 26 | 风速过大 |
| 27 | 代码逻辑异常 |
| 32 | 飞行器起飞失败 |
| 33 | 飞行器起飞中 |
| 34 | 飞行器执行异常任务 |
| 35 | 启动飞向目标点失败 |
| 36 | 飞向目标点失败 |
| 37 | 飞向目标点触发避障 |
| 38 | 与障碍物距离过近 |
| 39 | 返航降落失败 |
| 40 | 结果生成超时 |
| 41 | 结果生成中 |
| 42 | 结果生成失败 |
| 65 | 获取星历失败 |
| 66 | 解压星历失败 |
| 80 | 环境遮挡严重 |
| 81 | 发现障碍物 |
| 82 | 获取星轨结果超时 |
| 83 | 获取天空图失败 |
| 98 | 搜星失败 |
| 99 | 无搜星数据 |
| 100 | 单点定位可用率低 |
| 101 | 单点定位内符合精度低 |
| 102 | 单点定位参与定位的卫星少 |
| 103 | 单点定位 PDOP 高 |
| 104 | RTK 定向固定率低 |
| 105 | RTK 定向切换浮点解次数多 |
| 112 | RTK 定向精度低（含航向与俯仰） |
| 113 | RTK 定向参与定位的卫星少 |
| 114 | RTK 定位结果无可用数据 |
| 115 | RTK 定位结果出现多类异常 |
| 116 | 无可用事后星历 |
| 117 | 星历文件无效 |
| 118 | 观测数据卫星 SNR 低 |
| 119 | 观测数据周跳多 |
| 120 | 观测数据卫星少 |
| 121 | 时段内最少搜星少于 16 颗（开始测试 3 分钟后） |
| 122 | RTK 单点定位不可用 |
| 123 | 搜星初始化异常 |
| 124 | 搜星结果获取异常 |
| 125 | 等待搜星结果超时 |
| 126 | ETK 固定率低 |
| 65535 | 未知 |

请问您的文档阅读体验如何？

- [设备属性列表](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/properties.html#%E8%AE%BE%E5%A4%87%E5%B1%9E%E6%80%A7%E5%88%97%E8%A1%A8)
- [设备属性推送](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/properties.html#%E8%AE%BE%E5%A4%87%E5%B1%9E%E6%80%A7%E6%8E%A8%E9%80%81)
- [设备属性设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/properties.html#%E8%AE%BE%E5%A4%87%E5%B1%9E%E6%80%A7%E8%AE%BE%E7%BD%AE)
- [附录：视觉踏勘状态枚举](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/properties.html#%E9%99%84%E5%BD%95-%E8%A7%86%E8%A7%89%E8%B8%8F%E5%8B%98%E7%8A%B6%E6%80%81%E6%9E%9A%E4%B8%BE)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了