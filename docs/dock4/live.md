# 直播功能

2026-11-06

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/20.dock/30.dock4/30.live.md)

- [直播相机切换](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/live.html#%E7%9B%B4%E6%92%AD%E7%9B%B8%E6%9C%BA%E5%88%87%E6%8D%A2)
- [设置直播镜头](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/live.html#%E8%AE%BE%E7%BD%AE%E7%9B%B4%E6%92%AD%E9%95%9C%E5%A4%B4)
- [DRC 通道切换直播镜头](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/live.html#drc-%E9%80%9A%E9%81%93%E5%88%87%E6%8D%A2%E7%9B%B4%E6%92%AD%E9%95%9C%E5%A4%B4)
- [DRC 通道直播时间戳同步](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/live.html#drc-%E9%80%9A%E9%81%93%E7%9B%B4%E6%92%AD%E6%97%B6%E9%97%B4%E6%88%B3%E5%90%8C%E6%AD%A5)
- [设置直播清晰度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/live.html#%E8%AE%BE%E7%BD%AE%E7%9B%B4%E6%92%AD%E6%B8%85%E6%99%B0%E5%BA%A6)
- [停止直播](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/live.html#%E5%81%9C%E6%AD%A2%E7%9B%B4%E6%92%AD)
- [开始直播](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/live.html#%E5%BC%80%E5%A7%8B%E7%9B%B4%E6%92%AD)
- [直播时间戳同步](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/live.html#%E7%9B%B4%E6%92%AD%E6%97%B6%E9%97%B4%E6%88%B3%E5%90%8C%E6%AD%A5)

# Service

## 直播相机切换

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** live\_camera\_change

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| video\_id | 直播视频流的 ID | text | {"length":""} | 格式：{sn}/{camera\_index}/{video\_index} |
| camera\_position | FPV 位置 | enum\_int | {"0":"舱内","1":"舱外"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"camera_position": 0,
		"video_id": "1ZNDH1D0010098/165-0-7/normal-0"
	},
	"method": "live_camera_change",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** live\_camera\_change

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int | {"max":"","min":"","step":"","unit\_name":null} | 非 0 代表错误 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "live_camera_change"
}
```

## 设置直播镜头

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** live\_lens\_change

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| video\_type | 直播视频流镜头类型 | enum\_string | {"ir":"红外","normal":"默认","wide":"广角","zoom":"变焦"} | 必须为字符串，镜头的实际可用范围随机型与负载而变 |
| payload\_index | 负载索引 | text | {"length":""} | 格式为 _{type-subtype-gimbalindex}_，用于指定要切换镜头的相机，不携带时设备无法确定目标相机 |
| video\_id | 直播视频流的 ID | text | {"length":""} | 格式：{sn}/{camera\_index}/{video\_index}，用于指定要切换镜头的那一路码流 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"video_type": "zoom",
		"payload_index": "122-0-0",
		"video_id": "1ZNDH1D0010098/122-0-0/normal-0"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "live_lens_change"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** live\_lens\_change

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "live_lens_change"
}
```

## DRC 通道切换直播镜头

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_live\_lens\_change

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| video\_type | 直播视频流镜头类型 | enum\_string | {"ir":"红外","normal":"默认","wide":"广角","zoom":"变焦"} | 镜头的实际可用范围随机型与负载而变。取值不在枚举范围内时返回镜头类型非法的错误码 |

**Example:**

```json
{
	"seq": 2,
	"data": {
		"video_type": "zoom"
	},
	"method": "drc_live_lens_change"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_live\_lens\_change

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

**Example:**

```json
{
	"seq": 2,
	"data": {
		"result": 0
	},
	"method": "drc_live_lens_change"
}
```

## DRC 通道直播时间戳同步

**注意：**`device_recv_timestamp` 与 `device_send_timestamp` 取自设备高分辨率时钟的同一次采样，不规定时钟起点，不能与消息头 `timestamp` 或云端时间相减求绝对时差。

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** sync\_live\_view\_timestamp

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| web\_send\_timestamp | 云端发送时间戳 | double | {"unit\_name":"毫秒 / ms"} | 必须为 JSON 数值类型，成功时原值回传 |

**Example:**

```json
{
	"seq": 3,
	"data": {
		"web_send_timestamp": 1790553600000
	},
	"method": "sync_live_view_timestamp"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** sync\_live\_view\_timestamp

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误。请求参数不符合要求时返回参数解析失败的错误码 |
| web\_send\_timestamp | 云端发送时间戳 | double | {"unit\_name":"毫秒 / ms"} | 回显请求中的同名字段；参数解析失败时为 0 |
| device\_recv\_timestamp | 设备接收时间戳 | double | {"unit\_name":"毫秒 / ms"} | 设备收到本条报文时的时钟采样；参数解析失败时为 0 |
| device\_send\_timestamp | 设备发送时间戳 | double | {"unit\_name":"毫秒 / ms"} | 设备发出本条应答时的时钟采样；参数解析失败时为 0。当前与 `device_recv_timestamp` 取自同一次采样，两者相等 |

**Example:**

```json
{
	"seq": 3,
	"data": {
		"result": 0,
		"web_send_timestamp": 1790553600000,
		"device_recv_timestamp": 123456789,
		"device_send_timestamp": 123456789
	},
	"method": "sync_live_view_timestamp"
}
```

## 设置直播清晰度

**注意：** 机场相机不支持设置直播清晰度，对机场相机的码流下发该指令设备不会回执。

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** live\_set\_quality

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| video\_id | 直播视频流的 ID | text |  | 某路在推视频码流的标识符，格式为 _{sn}/{camera\_index}/{video\_index}_。其中 _{sn}_ 为视频源设备序列号。 _{camera\_index}_ 为相机索引，使用 _{type-subtype-gimbalindex}_ 的格式。 _{video\_index}_ 为该相机级别的视频源可以选择的码流索引。 |
| video\_quality | 直播质量 | enum\_int | {"0":"自适应","1":"流畅","2":"标清","3":"高清","4":"超清"} | 不同清晰度的分辨率与码率分别为，流畅：960 \* 540、512Kbps，标清：1280 \* 720、1Mbps，高清：1280 \* 720、1.5Mbps，超清：1920 \* 1080、8Mbps |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"video_id": "1ZNDH1D0010098/122-0-0/normal-0",
		"video_quality": 4
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "live_set_quality"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** live\_set\_quality

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "live_set_quality"
}
```

## 停止直播

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** live\_stop\_push

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| device\_sn | 目标设备序列号（SN） | text |  | 向网关下挂载的机场或飞行器下发该指令时需填写 |
| video\_id | 直播视频流的 ID | text |  | 某路在推视频码流的标识符，格式为 _{sn}/{camera\_index}/{video\_index}_。其中 _{sn}_ 为视频源设备序列号。 _{camera\_index}_ 为相机索引，使用 _{type-subtype-gimbalindex}_ 的格式。 _{video\_index}_ 为该相机级别的视频源可以选择的码流索引。 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"device_sn": "1ZNDH1D0010098",
		"video_id": "1ZNDH1D0010098/122-0-0/normal-0"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "live_stop_push"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** live\_stop\_push

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "live_stop_push"
}
```

## 开始直播

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** live\_start\_push

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| device\_sn | 目标设备序列号（SN） | text |  | 为网关下挂载的机场或飞行器开启直播时需填写；未携带该字段时，设备可能不返回 `services_reply` |
| url\_type | 直播协议类型 | enum\_int | {"1":"RTMP","3":"GB28181","4":"WebRTC"} | WebRTC 只支持 WHIP 协议的信令交互。目前提供的WHIP暂未支持标准 Bearer Token 鉴权和STUN/TURN 服务器配置，推荐使用已验证过的流媒体 SRS 和 ZLM 来快速集成和使用。 |
| url | 直播参数 | text | {"length":""} | RTMP：（rtmp://xxxxxxx，示例：rtmp://192.168.1.1:8080/live），GB28181：（serverIP&serverPort&serverID&agentID&agentPassword&localPort&channel，示例： serverIP=192.168.1.1&serverPort=8080&serverID=34000000000000000000&agentID=300000000010000000000&agentPassword=0000000&localPort=7060&channel=340000000000000000000），WebRTC：（示例：http://192.168.1.1:8080/rtc/v1/whip/?app=live&stream=livestream） |
| video\_id | 直播视频流的 ID | text | {"length":""} | 某路在推视频码流的标识符，格式为 _{sn}/{camera\_index}/{video\_index}_。其中 _{sn}_ 为视频源设备序列号。 _{camera\_index}_ 为相机索引，使用 _{type-subtype-gimbalindex}_ 的格式。 _{video\_index}_ 为该相机级别的视频源可以选择的码流索引。 |
| video\_quality | 直播质量 | enum\_int | {"0":"自适应","1":"流畅","2":"标清","3":"高清","4":"超清"} | 不同清晰度的分辨率与码率分别为，流畅：960 \* 540、512Kbps，标清：1280 \* 720、1Mbps，高清：1280 \* 720、1.5Mbps，超清：1920 \* 1080、3Mbps |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"device_sn": "1ZNDH1D0010098",
		"url": "rtmp://192.168.1.1:8080/live",
		"url_type": 1,
		"video_id": "1ZNDH1D0010098/165-0-7/normal-0",
		"video_quality": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "live_start_push"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** live\_start\_push

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| device\_sn | 目标设备序列号（SN） | text |  | 执行该指令的目标设备 SN。报文根级同时携带该字段 |
| result | 返回码 | int | {"max":"","min":"","step":"","unit\_name":null} | 非 0 代表错误。常见取值：513001 飞行器序列号不存在，513002 相机不存在，513003 同一路码流已在以相同配置推流，513005 `video_quality` 不支持，513006 无直播能力，513013 `url_type` 取值越界或不支持，513014 `url` 参数解析失败，513099 报文解析失败或设备内部异常 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"device_sn": "1ZNDH1D0010098",
	"data": {
		"device_sn": "1ZNDH1D0010098",
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "live_start_push"
}
```

## 直播时间戳同步

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** sync\_live\_view\_timestamp

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| web\_send\_timestamp | 云端发送时间戳 | double | {"unit\_name":"毫秒 / ms"} | 必须为 JSON 数值类型，成功时原值回传 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"web_send_timestamp": 1790553600000
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1790553600000,
	"method": "sync_live_view_timestamp"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** sync\_live\_view\_timestamp

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误。`web_send_timestamp` 缺失或不是数值类型时返回参数解析失败的错误码 |
| web\_send\_timestamp | 云端发送时间戳 | double | {"unit\_name":"毫秒 / ms"} | 回显请求中的同名字段；参数解析失败时为 0 |
| device\_recv\_timestamp | 设备接收时间戳 | double | {"unit\_name":"毫秒 / ms"} | 设备收到本条报文时的时钟采样；参数解析失败时为 0 |
| device\_send\_timestamp | 设备发送时间戳 | double | {"unit\_name":"毫秒 / ms"} | 设备发出本条应答时的时钟采样；参数解析失败时为 0。当前与 `device_recv_timestamp` 取自同一次采样，两者相等 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0,
		"web_send_timestamp": 1790553600000,
		"device_recv_timestamp": 123456789,
		"device_send_timestamp": 123456789
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1790553600020,
	"method": "sync_live_view_timestamp"
}
```

请问您的文档阅读体验如何？

- [直播相机切换](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/live.html#%E7%9B%B4%E6%92%AD%E7%9B%B8%E6%9C%BA%E5%88%87%E6%8D%A2)
- [设置直播镜头](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/live.html#%E8%AE%BE%E7%BD%AE%E7%9B%B4%E6%92%AD%E9%95%9C%E5%A4%B4)
- [DRC 通道切换直播镜头](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/live.html#drc-%E9%80%9A%E9%81%93%E5%88%87%E6%8D%A2%E7%9B%B4%E6%92%AD%E9%95%9C%E5%A4%B4)
- [DRC 通道直播时间戳同步](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/live.html#drc-%E9%80%9A%E9%81%93%E7%9B%B4%E6%92%AD%E6%97%B6%E9%97%B4%E6%88%B3%E5%90%8C%E6%AD%A5)
- [设置直播清晰度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/live.html#%E8%AE%BE%E7%BD%AE%E7%9B%B4%E6%92%AD%E6%B8%85%E6%99%B0%E5%BA%A6)
- [停止直播](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/live.html#%E5%81%9C%E6%AD%A2%E7%9B%B4%E6%92%AD)
- [开始直播](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/live.html#%E5%BC%80%E5%A7%8B%E7%9B%B4%E6%92%AD)
- [直播时间戳同步](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/live.html#%E7%9B%B4%E6%92%AD%E6%97%B6%E9%97%B4%E6%88%B3%E5%90%8C%E6%AD%A5)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了