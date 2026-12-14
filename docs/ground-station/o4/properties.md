# 设备属性

2026-12-09

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/30.ground-station/00.o4/00.properties.md)

- [设备属性列表](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/properties.html#%E8%AE%BE%E5%A4%87%E5%B1%9E%E6%80%A7%E5%88%97%E8%A1%A8)
- [设备属性推送](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/properties.html#%E8%AE%BE%E5%A4%87%E5%B1%9E%E6%80%A7%E6%8E%A8%E9%80%81)
- [设备属性设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/properties.html#%E8%AE%BE%E5%A4%87%E5%B1%9E%E6%80%A7%E8%AE%BE%E7%BD%AE)

### 设备属性列表

- pushMode：
  - 0：设备推送定频数据（Topic：thing/product/ _{device\_sn}_/osd）
  - 1：设备状态变化时推送数据（Topic：thing/product/ _{device\_sn}_/state）
- accessMode：
  - r：属性只读
  - rw：属性可读写（Topic：thing/product/ _{device\_sn}_/property/set）

| Column | Name | Type | constraint | Description | accessMode | pushMode |
| --- | --- | --- | --- | --- | --- | --- |

> **说明：** 字段名即上报 JSON 中的 key，嵌套结构以 `»` 表示层级。下表 osd / state 属性均为设备 **单向上报** 的遥测量，因此 accessMode 全部为 **r（只读）**——这些字段无法通过 property/set 写入。`pushMode` 为 1 的属性（供电模式、标定源 `rtcm_info`、图传拓扑 `wireless_link_topo` 等）主要用于单站漫游组网时上报。

\|mode\_code\|地面站工作状态\|enum\_int\| {"0":"空闲中","1":"现场调试","2":"远程调试","3":"固件升级中","4":"作业中","5":"待标定","6":"低功耗","9":"日志上报中"} \|设备当前工作状态；进入低功耗模式时上报 6（低功耗）\|r\|0\| \|low\_power\_switch\_state\|低功耗开关状态\|enum\_int\| {"0":"关闭","1":"打开"} \|低功耗模式开关状态，0 关闭 / 1 打开（与 mode\_code=6 配合表示当前是否处于低功耗）\|r\|0\| \|acc\_time\|累计运行时长\|int\| {"unit\_name":"秒 / s"} \|\|r\|0\| \|longitude\|经度\|double\| {"max":"180","min":"-180"} \|当前位置经度\|r\|0\| \|latitude\|纬度\|double\| {"max":"90","min":"-90"} \|当前位置纬度\|r\|0\| \|height\|高度\|double\| {"unit\_name":"米 / m"} \|当前位置高度\|r\|0\| \|electric\_supply\_power\|供电功率\|int\| {"unit\_name":"瓦 / W"} \|\|r\|0\| \|electric\_supply\_voltage\|供电电压\|double\| {"unit\_name":"伏 / V"} \|\|r\|0\| \|power\_mode\|供电模式\|enum\_int\| {"0":"电池供电","1":"PD 供电","2":"POE 供电"} \|osd 高频上报的供电模式，语义同 state 通道的 electric\_supply\_mode（2=POE 供电）\|r\|0\| \|battery\_voltage\|电池电压\|int\| {"unit\_name":"毫伏 / mV"} \|osd 高频上报的电池电压，整数毫伏（mV），非伏特（V）\|r\|0\| \|position\_state\|定位状态\|struct\| \|\|r\|0\| \|»is\_calibration\|是否已标定\|enum\_int\| {"0":"未标定","1":"已标定"} \|\|r\|0\| \|»is\_fixed\|收敛状态\|enum\_int\| {"0":"未开始","1":"收敛中","2":"收敛成功","3":"收敛失败"} \|\|r\|0\| \|»quality\|定位质量\|int\| {"max":"5","min":"1","step":"1"} \|1~5\|r\|0\| \|»gps\_number\|GPS 卫星数量\|int\| \|\|r\|0\| \|»rtk\_number\|解算卫星数量\|int\| \|参与解算的卫星总数（GPS + GLONASS + 北斗 + Galileo）\|r\|0\| \|battery\|电池信息\|struct\| \|\|r\|0\| \|»capacity\_percent\|电池电量\|int\| {"max":"100","min":"0","unit\_name":"百分比 / %"} \|\|r\|0\| \|»voltage\|电压\|int\| {"unit\_name":"毫伏 / mV"} \|\|r\|0\| \|»current\|电流\|int\| {"unit\_name":"毫安 / mA"} \|\|r\|0\| \|»temperature\|电池温度\|double\| {"step":"0.1","unit\_name":"摄氏度 / ℃"} \|\|r\|0\| \|self\_converge\_coordinate\|自收敛坐标\|struct\| \|\|r\|0\| \|»longitude\|经度\|double\| \|\|r\|0\| \|»latitude\|纬度\|double\| \|\|r\|0\| \|»height\|高度\|double\| {"unit\_name":"米 / m"} \|\|r\|0\| \|tilt\_angle\|倾斜角度\|struct\| \|\|r\|0\| \|»value\|水平角\|double\| {"unit\_name":"度 / °"} \|\|r\|0\| \|»valid\|水平角有效标志\|int\| {"0":"无效","1":"有效"} \|0 无效 / 1 有效\|r\|0\| \|electric\_supply\_mode\|供电模式\|enum\_int\| {"0":"电池供电","1":"PD 供电","2":"POE 供电"} \|state 通道（供电模式变化时上报）的供电模式，语义同 osd 通道的 power\_mode（同一供电模式值，osd 定频 / state 变化各上报一份）\|r\|1\| \|is\_beidou\_version\|是否为北斗版\|bool\| \|\|r\|1\| \|home\_position\_is\_valid\|home 点有效性\|enum\_int\| {"0":"无效","1":"有效"} \|单站漫游组网时上报，标识经纬度 / 航向是否有效\|r\|1\| \|heading\|地面站朝向角\|double\| {"max":"360","min":"0","step":"","unit\_name":"度 / °"} \| **该字段已废弃**，不建议依赖其取值。以地理北方向为 0 度，顺时针计算\|r\|1\| \|rtcm\_info\|RTK 标定源\|struct\| \|单站漫游一致性检查用\|r\|1\| \|»mount\_point\|网络 RTK 挂载点信息\|text\| {"length":""} \|\|\|1\| \|»port\|网络端口信息\|text\| {"length":""} \|\|\|1\| \|»host\|网络 host 信息\|text\| {"length":""} \|\|\|1\| \|»rtcm\_device\_type\|设备类型\|enum\_int\| {"0":"遥控器","1":"机场","2":"中继"} \|地面站当前工作角色\|r\|1\| \|»source\_type\|标定类型\|enum\_int\| {"0":"未标定","1":"自收敛标定","2":"手动标定","3":"网络 RTK 标定"} \|\|\|1\| \|wireless\_link\_topo\|图传连接拓扑\|struct\| \|\|r\|1\| \|»secret\_code\|加密编码\|array\| {"size": 28, "item\_type": int} \|28 位扰码数组\|r\|1\| \|»center\_node\|飞行器对频信息\|struct\| \|当前图传 topo 下的飞行器对频信息\|r\|1\| \|»»sdr\_id\|扰码信息\|int\| \|\|r\|1\| \|»»sn\|设备 sn\|text\| {"length":""} \|\|\|1\| \|»»model\|机型编码\|int\| \|飞行器图传机型编码（图传拓扑内部编码）；无需关心其含义，下发单站漫游任务时按 osd / state 上报值原样回填至 multi\_device\_task 即可\|r\|1\| \|»»device\_type\|设备类型\|int\| \|设备类型标识（图传拓扑内部编码）；无需关心其含义，下发单站漫游任务时按 osd 上报值原样回填至 multi\_device\_task 即可\|r\|1\| \|»leaf\_nodes\|机场/基站对频信息\|array\| {"size": -, "item\_type": struct} \|机场类型一般上报一个，飞机类型可能上报两个\|r\|1\| \|»»sdr\_id\|扰码信息\|int\| \|\|r\|1\| \|»»sn\|设备 sn\|text\| {"length":""} \|\|\|1\| \|»»control\_source\_index\|控制源序号\|int\| {"max":"2","min":"1","step":"1"} \|1-A 槽，2-B 槽\|r\|1\| \|»»model\|机型编码\|int\| \|机场 / 基站图传机型编码（图传拓扑内部编码）；无需关心其含义，下发单站漫游任务时按 osd / state 上报值原样回填至 multi\_device\_task 即可\|r\|1\| \|»»device\_type\|设备类型\|int\| \|设备类型标识（图传拓扑内部编码）；无需关心其含义，下发单站漫游任务时按 osd 上报值原样回填至 multi\_device\_task 即可\|r\|1\| \|basestation\_work\_mode\|基站工作子模式\|enum\_int\| {"0":"漫游基站","1":"外置机场（连接机场）","2":"简易机场"} \|基站的工作子模式，标识当前地面站运行形态：0 漫游基站 / 1 外置机场（连接机场）/ 2 简易机场\|r\|0\| \|under\_work\_mode\|棚下部署状态\|enum\_int\| {"0":"非棚下部署","1":"棚下部署"} \|\|r\|0\| \|alternate\_land\_point\|备降点信息\|struct\| \|支持备降点上报时随 osd 上报\|r\|0\| \|»latitude\|备降点纬度\|double\| {"max":"90","min":"-90"} \|\|r\|0\| \|»longitude\|备降点经度\|double\| {"max":"180","min":"-180"} \|\|r\|0\| \|»height\|备降点高度\|double\| {"unit\_name":"米 / m"} \|\|r\|0\| \|»safe\_land\_height\|安全降落高度\|int\| \|\|r\|0\| \|»is\_configured\|备降点配置状态\|enum\_int\| {"0":"未配置","1":"已配置"} \|\|r\|0\| \|network\_state\|网络状态\|struct\| \|地面站网络状态，上报频率 0.5Hz\|r\|0\| \|»type\|网络类型\|enum\_int\| {"1":"4G","2":"以太网"} \|\|r\|0\| \|»quality\|网络质量\|enum\_int\| {"0":"差","1":"中","2":"好"} \|仅当网络类型为 4G 时具有网络质量信息\|r\|0\| \|»rate\|网络速率\|int\| {"unit\_name":"KB/秒"} \|\|r\|0\| \|lan\_status\|LAN 口连接状态\|enum\_int\| {"0":"未连接","1":"速率过低","2":"100M","3":"1000M","4":"不支持"} \|LAN 口以太网连接 / 协商速率状态，0 未连接 / 1 速率过低 / 2 100M / 3 1000M / 4 不支持\|r\|0\| \|poe\_status\|PoE 功率等级\|enum\_int\| {"0":"无 PoE","1":"PoE 功率过低，不支持充电","2":"25.5W","3":"51W","4":"71W"} \|PoE 供电功率等级；与 electric\_supply\_mode=2（POE 供电）配合使用\|r\|0\| \|storage\|存储容量\|struct\| \|地面站内部存储容量\|r\|0\| \|»total\|总容量\|int\| {"unit\_name":"千字节 / KB"} \|\|r\|0\| \|»used\|已使用容量\|int\| {"unit\_name":"千字节 / KB"} \|\|r\|0\| \|peripherals\_info\|外设信息列表\|array\| \|已接入三方外设（RID / 摄像头 等）的接入登记信息\|r\|1\| \|»device\_sn\|外设唯一 ID\|text\| \|外设序列号\|r\|1\| \|»name\|外设名称\|text\| \|外设显示名称，默认按品类命名（如 RID 外设为 `RID`、相机为 `CAMERA`）\|r\|1\| \|»port\|挂载端口\|enum\_int\| {"0":"LAN 口","1":"WAN 口"} \|外设接入地面站的网口\|r\|1\| \|»type\|外设品类\|enum\_int\| {"0":"其它","1":"相机","2":"DAA（感知与避让）","3":"雷达","4":"电源","5":"第三方机库","6":"边缘计算设备","7":"RID"} \|外设类型，区分不同品类外设\|r\|1\| \|»ip\_addr\|外设 IP 地址\|text\| \|外设在局域网 / 广域网中的 IP 地址\|r\|1\| \|»need\_auth\|是否需要鉴权\|bool\| \|外设接入是否需要鉴权\|r\|1\| \|»main\_device\|是否为主设备\|bool\| \|可选字段；同品类存在多个外设时，仅主设备上报为 `true`\|r\|1\| \|peripheral\_list\|外设能力列表\|array\| \|每项对应一个外设的支持能力与版本\|r\|1\| \|»sn\|外设 SN\|text\| \|\|r\|1\| \|»rid\|RID 能力\|struct\| \|\|r\|1\| \|»»supported\|是否支持 RID\|bool\| \|\|r\|1\| \|»»version\|RID 版本\|text\| \|\|r\|1\| \|»adsb\|ADS-B 能力\|struct\| \|\|r\|1\| \|»»supported\|是否支持 ADS-B\|bool\| \|\|r\|1\| \|»»version\|ADS-B 版本\|text\| \|\|r\|1\| \|»dock\_control\|第三方机库控制能力\|struct\| \|外设品类为第三方机库时上报\|r\|1\| \|»»supported\|是否支持第三方机库控制\|bool\| \|\|r\|1\| \|»»version\|第三方机库控制版本\|text\| \|\|r\|1\| \|sub\_device\|子设备状态\|struct\| \|单个子设备的连接 / 配对状态（连接 / 配对状态变化时随 state 上报）\|r\|1\| \|»device\_sn\|子设备序列号（SN）\|text\| \|子设备（飞行器等）SN\|r\|1\| \|»device\_model\_key\|子设备机型标识\|text\| \|格式为 `domain-type-sub_type`（如 `0-130-0`）；子设备离线时可能上报为空串\|r\|1\| \|»device\_online\_status\|子设备在线状态\|enum\_int\| {"0":"未连接 / 离线","1":"已连接 / 在线"} \|子设备与地面站之间是否已建立连接\|r\|1\| \|»device\_paired\|子设备配对状态\|enum\_int\| {"0":"未配对","1":"已配对"} \|子设备是否已与地面站完成对频 / 配对\|r\|1\|

### 设备属性推送

**Topic:** thing/product/ _{device\_sn}_/osd `定频数据：设备定时上报（pushMode 为 0 的属性）`

**Topic:** thing/product/ _{device\_sn}_/state `状态数据：设备在状态变化时上报（pushMode 为 1 的属性）`

**Direction:** up

**注意：** 设备拓扑更新（`update_topo`）的 Topic 为 `sys/product/{gateway_sn}/status`，与本节 osd / state 的 `thing/` 前缀不同，字段与示例见《 [设备管理open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/device.html)》；子设备（飞行器）的连接 / 配对状态经 `thing/product/{gateway_sn}/state` 的 `sub_device` 上报，已并入上方设备属性列表。

**API 说明：**

基站（网关）模式下，O4 地面站作为网关中心为飞行器构建远程链路，除上报自身属性外，还会 **透传所连接飞行器挂载负载的属性**（如相机的云台俯仰、偏航、横滚角度等）。一个负载由 **负载索引** 唯一确定：负载索引 = 产品类型-子类型-挂载位置 _{type-subtype-gimbalIndex}_，其中 type、subtype 取值请参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html)，gimbalIndex 的对应关系请查看 [航线文件格式open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dji-wpml/common-element.html) 中的 wpml:payloadPositionIndex。负载属性的结构体详见 [机场 3 设备属性open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock3/properties.html) 的负载属性 example。

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| data | 消息内容 | text | {} | 内容可参考设备的设备属性 |
| » _camera\_index_ | type-subtype-gimbalIndex | text | {} | 负载索引，gimbalIndex 为相机挂载位置，type、sub\_type 请参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |

**Example:**

**Topic: thing/product/ _{device\_sn}_/osd**

```json
{
    "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "timestamp": 1667220873846,
    "gateway": "8UUXXXXXXXXXXX",
    "data": {
        "mode_code": 0,
        "low_power_switch_state": 0,
        "acc_time": 185901,
        "longitude": 113.703482143,
        "latitude": 22.907809968,
        "height": 34.17,
        "electric_supply_power": 30,
        "electric_supply_voltage": 25.4,
        "power_mode": 2,
        "battery_voltage": 7470,
        "position_state": {
            "is_calibration": 1,
            "is_fixed": 2,
            "quality": 5,
            "gps_number": 12,
            "rtk_number": 25
        },
        "battery": {
            "capacity_percent": 100,
            "voltage": 26631,
            "current": 1120,
            "temperature": 27.9
        },
        "self_converge_coordinate": {
            "longitude": 113.703482143,
            "latitude": 22.907809968,
            "height": 34.17
        },
        "tilt_angle": {
            "value": 0.5,
            "valid": 1
        },
        "under_work_mode": 0,
        "alternate_land_point": {
            "latitude": 22.907812345,
            "longitude": 113.703488888,
            "height": 34.17,
            "safe_land_height": 30,
            "is_configured": 1
        },
        "network_state": {
            "type": 2,
            "quality": 2,
            "rate": 1000
        },
        "storage": {
            "total": 57931776,
            "used": 3416
        }
    }
}
```

**Topic: thing/product/ _{device\_sn}_/state**

```json
{
    "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "timestamp": 1598411295123,
    "gateway": "8UUXXXXXXXXXXX",
    "data": {
        "electric_supply_mode": 2,
        "peripherals_info": [\
            { "device_sn": "RIDXXXXXXXXXX", "name": "RID", "port": 0, "type": 7, "ip_addr": "192.168.50.10", "need_auth": false, "main_device": true }\
        ],
        "peripheral_list": [\
            { "sn": "RIDXXXXXXXXXX", "rid": { "supported": true, "version": "1.0.0" }, "adsb": { "supported": false, "version": "" } }\
        ],
        "sub_device": {
            "device_sn": "1581FBHUX265V00501AR",
            "device_model_key": "0-130-0",
            "device_online_status": 1,
            "device_paired": 1
        },
        "home_position_is_valid": 1,
        "heading": 20,
        "rtcm_info": {
            "mount_point": "192.168.0.1",
            "port": "1024",
            "host": "192.168.0.1",
            "rtcm_device_type": 2,
            "source_type": 3
        },
        "wireless_link_topo": {
            "secret_code": [1, 2, 3, "...", 28],
            "center_node": {
                "sdr_id": 123,
                "sn": "158xxx",
                "model": 47,
                "device_type": 0
            },
            "leaf_nodes": [\
                {\
                    "sdr_id": 123,\
                    "control_source_index": 1,\
                    "sn": "6Qxxx",\
                    "model": 5,\
                    "device_type": 0\
                }\
            ]
        }
    }
}
```

**注意：**`peripherals_info`（接入登记）与 `peripheral_list`（能力集）随地面站 `state` 上报，字段已并入上方设备属性列表；外设采集的空中目标数据及外设自身电量 / 供电状态随《 [空域安全open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/airspace-safety.html)》的 `rid_infos` / `adsb_infos` 事件上报。

### 设备属性设置

**注意：** 基站（网关）模式下，O4 地面站自身的 osd / state 属性均为只读，property/set 用于将可写属性透传给所连接的飞行器， _{gateway\_sn}_ 为地面站自身 SN；可写属性的完整清单详见 [机场 3 设备属性open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock3/properties.html)。

**Topic:** thing/product/ _{gateway\_sn}_/property/set

**Direction:** down

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| data | 消息内容 | text | {} | 内容可参考设备的设备属性 |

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
| data | 消息内容 | text | {} | 内容可参考设备的设备属性 |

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

请问您的文档阅读体验如何？

- [设备属性列表](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/properties.html#%E8%AE%BE%E5%A4%87%E5%B1%9E%E6%80%A7%E5%88%97%E8%A1%A8)
- [设备属性推送](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/properties.html#%E8%AE%BE%E5%A4%87%E5%B1%9E%E6%80%A7%E6%8E%A8%E9%80%81)
- [设备属性设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/properties.html#%E8%AE%BE%E5%A4%87%E5%B1%9E%E6%80%A7%E8%AE%BE%E7%BD%AE)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了