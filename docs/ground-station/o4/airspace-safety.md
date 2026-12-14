# 空域安全

2026-10-10

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/30.ground-station/00.o4/22.airspace-safety.md)

- [RID 数据推送](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/airspace-safety.html#rid-%E6%95%B0%E6%8D%AE%E6%8E%A8%E9%80%81)
- [ADS-B 数据推送](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/airspace-safety.html#ads-b-%E6%95%B0%E6%8D%AE%E6%8E%A8%E9%80%81)
- [AirSense 告警通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/airspace-safety.html#airsense-%E5%91%8A%E8%AD%A6%E9%80%9A%E7%9F%A5)

**注意：** 外设的接入登记、能力集上报与名称编辑见《 [设备管理open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/device.html)》的“外设接入与状态”。

# Event

## RID 数据推送

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** rid\_infos

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| capacity\_percent | 外设电量百分比 | int | {"max":"100","min":"0"} |  |
| power\_supply | 供电状态 | int |  |  |
| device\_sn | 外设 SN | text |  |  |
| gnss | 外设定位 | struct |  | `engine, flag, time, lat, lon, alt, satellite, hdop`；其中 `time` 为 `YYYYMMDD-HHmmss` 格式的字符串（如 `20250723-142355`），非毫秒时间戳 |
| rid | RID 目标列表 | array |  | 单次最多 50 条，字段见下 |
| »osid | 广播 ID | text |  |  |
| »rssi | 信号强度 | int |  |  |
| »fre | 频点 | int |  |  |
| »uatype | 无人机类型 | int |  |  |
| »status | 飞行状态 | int |  |  |
| »heading | 航向 | int |  |  |
| »speed | 速度 | float |  | ESDK RID 上报为带小数速度（如 5.4） |
| »uprate | 上报速率 | float |  | ESDK RID 上报为带小数速率（如 1.5） |
| »lon | 经度 | double | {"max":180,"min":-180} |  |
| »lat | 纬度 | double | {"max":90,"min":-90} |  |
| »altgeo | 椭球高 | double |  |  |
| »altbaro | 气压高 | double |  |  |
| »height | 相对高度 | double |  |  |
| »op\_lon | 操作员经度 | double | {"max":180,"min":-180} |  |
| »op\_lat | 操作员纬度 | double | {"max":90,"min":-90} |  |
| »op\_alt | 操作员高度 | double |  |  |
| »uatime | 时间戳 | int |  |  |

**Example:**

```json
{
    "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "timestamp": 1598411295123,
    "gateway": "8UUXXXXXXXXXXX",
    "method": "rid_infos",
    "data": {
        "capacity_percent": 90,
        "power_supply": 1,
        "device_sn": "RIDXXXXXXXXXX",
        "gnss": { "engine": 1, "flag": 1, "time": "20250723-142355", "lat": 22.5, "lon": 113.9, "alt": 50.0, "satellite": 12, "hdop": 0.8 },
        "rid": [\
            { "osid": "1581F6N8C243L0039TB9", "rssi": -60, "fre": 2437, "uatype": 1, "status": 2, "heading": 90, "speed": 5.4, "uprate": 1.5, "lon": 113.9, "lat": 22.5, "altgeo": 60.0, "altbaro": 58.0, "height": 30.0, "op_lon": 113.9, "op_lat": 22.5, "op_alt": 10.0, "uatime": 1598411295 }\
        ]
    }
}
```

## ADS-B 数据推送

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** adsb\_infos

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| capacity\_percent | 外设电量百分比 | int | {"max":"100","min":"0"} |  |
| device\_sn | 外设 SN | text |  |  |
| power\_supply | 供电状态 | int |  |  |
| gnss | 外设定位 | struct |  | 同 RID 的 gnss |
| adsb | ADS-B 目标列表 | array |  | 字段见下 |
| »icao | ICAO 地址 | text |  |  |
| »callsign | 呼号 | text |  |  |
| »height | 高度 | int |  |  |
| »lat | 纬度 | double | {"max":90,"min":-90} |  |
| »lon | 经度 | double | {"max":180,"min":-180} |  |
| »speed | 速度 | int |  |  |
| »heading | 航向 | int |  |  |
| »uprate | 上报速率 | int |  |  |

**Example:**

```json
{
    "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "timestamp": 1598411295123,
    "gateway": "8UUXXXXXXXXXXX",
    "method": "adsb_infos",
    "data": {
        "capacity_percent": 88,
        "device_sn": "ADSBXXXXXXXX",
        "power_supply": 1,
        "gnss": { "engine": 1, "flag": 1, "time": "20250723-142355", "lat": 22.5, "lon": 113.9, "alt": 50.0, "satellite": 12, "hdop": 0.8 },
        "adsb": [\
            { "icao": "7807A1", "callsign": "CES2158", "height": 3000, "lat": 22.6, "lon": 114.0, "speed": 220, "heading": 130, "uprate": 5 }\
        ]
    }
}
```

## AirSense 告警通知

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** airsense\_warning

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| icao | ICAO 飞机地址 | text | {"length":""} | ICAO 民用航空飞机地址 |
| warning\_level | 告警等级 | enum\_int | {"0":"无危险","1":"等级一","2":"等级二","3":"等级三","4":"等级四"} | 危险等级越高越危险，等级大于等于 3 建议无人机避让 |
| latitude | 纬度 | float | {"max":90,"min":-90} | 飞机所在位置点纬度，南纬为负，北纬为正，精度到小数点后 6 位 |
| longitude | 经度 | float | {"max":180,"min":-180} | 飞机所在位置点经度，东经为正，西经为负，精度到小数点后 6 位 |
| altitude | 绝对高度 | int | {"max":"","min":"","step":"","unit\_name":null} | 航班绝对高度，单位是米 |
| altitude\_type | 绝对高度类型 | enum\_int | {"0":"椭球高","1":"海拔高"} |  |
| heading | 航向 | float | {"max":"","min":"","step":"","unit\_name":null} | 航向角度，0 为正北方向，90 为正东方向，精度到小数点后 1 位 |
| relative\_altitude | 航班相对无人机高度 | int | {"max":"","min":"","step":"","unit\_name":null} | 单位是米 |
| vert\_trend | 相对高度变化趋势 | enum\_int | {"0":"相对高度不变","1":"相对高度上升","2":"相对高度下降"} |  |
| distance | 航班与无人机的水平距离 | int | {"unit\_name":"米 / m"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": [\
		{\
			"altitude": 100,\
			"altitude_type": 1,\
			"distance": 100,\
			"heading": 89.1,\
			"icao": "B-5931",\
			"latitude": 12.23,\
			"longitude": 12.23,\
			"relative_altitude": 80,\
			"vert_trend": 0,\
			"warning_level": 3\
		}\
	],
	"need_reply": 1,
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "airsense_warning"
}
```

请问您的文档阅读体验如何？

- [RID 数据推送](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/airspace-safety.html#rid-%E6%95%B0%E6%8D%AE%E6%8E%A8%E9%80%81)
- [ADS-B 数据推送](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/airspace-safety.html#ads-b-%E6%95%B0%E6%8D%AE%E6%8E%A8%E9%80%81)
- [AirSense 告警通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/airspace-safety.html#airsense-%E5%91%8A%E8%AD%A6%E9%80%9A%E7%9F%A5)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了