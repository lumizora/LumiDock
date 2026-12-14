# 直播功能

2026-10-13
4 分
7 用户已评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/20.dock/20.dock3/30.live.md)

- [直播相机切换](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock3/live.html#%E7%9B%B4%E6%92%AD%E7%9B%B8%E6%9C%BA%E5%88%87%E6%8D%A2)
- [设置直播镜头](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock3/live.html#%E8%AE%BE%E7%BD%AE%E7%9B%B4%E6%92%AD%E9%95%9C%E5%A4%B4)
- [设置直播清晰度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock3/live.html#%E8%AE%BE%E7%BD%AE%E7%9B%B4%E6%92%AD%E6%B8%85%E6%99%B0%E5%BA%A6)
- [停止直播](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock3/live.html#%E5%81%9C%E6%AD%A2%E7%9B%B4%E6%92%AD)
- [开始直播](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock3/live.html#%E5%BC%80%E5%A7%8B%E7%9B%B4%E6%92%AD)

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
| video\_type | 直播视频流镜头类型 | enum\_string | {"ir":"红外","normal":"默认","wide":"广角","zoom":"变焦"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"video_type": "zoom"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "live_lens_change"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** live\_lens\_change

**Data:** null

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

## 设置直播清晰度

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
		"video_id": "1ZNDH1D0010098/39-0-7/normal-0",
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
| video\_id | 直播视频流的 ID | text |  | 某路在推视频码流的标识符，格式为 _{sn}/{camera\_index}/{video\_index}_。其中 _{sn}_ 为视频源设备序列号。 _{camera\_index}_ 为相机索引，使用 _{type-subtype-gimbalindex}_ 的格式。 _{video\_index}_ 为该相机级别的视频源可以选择的码流索引。 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"video_id": "1ZNDH1D0010098/42-0-0/zoom-0"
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
| url\_type | 直播协议类型 | enum\_int | {"0":"声网 Agora","1":"RTMP","3":"GB28181","4":"WebRTC"} | WebRTC 只支持 WHIP 协议的信令交互。目前提供的WHIP暂未支持标准 Bearer Token 鉴权和STUN/TURN 服务器配置，推荐使用已验证过的流媒体 SRS 和 ZLM 来快速集成和使用。 |
| url | 直播参数 | text | {"length":""} | RTMP：（rtmp://xxxxxxx，示例：rtmp://192.168.1.1:8080/live），GB28181：（serverIP&serverPort&serverID&agentID&agentPassword&localPort&channel，示例： serverIP=192.168.1.1&serverPort=8080&serverID=34000000000000000000&agentID=300000000010000000000&agentPassword=0000000&localPort=7060&channel=340000000000000000000），声网Agora：（channel&sn&token&uid，示例： channel=1ZNDH1D0010098\_39-0-7&sn=1ZNDH1D0010098&token=006dca67721582a48768ec4d817b7b25a86IAB4cw2JgN6iX8BpTPdc3e4S1Iendz94IFJ56aSXKvzAJei27MqF2zyCIgCLIIoBt41+YAQAAQC3jX5gAgC3jX5gAwC3jX5gBAC3jX5g&uid=50000）。注意：声网生成的 token 可能带有如 '+' 的特殊字符，需要做一次 url encode，否则可能出现解析错误。WebRTC：（示例：http://192.168.1.1:8080/rtc/v1/whip/?app=live&stream=livestream） |
| video\_id | 直播视频流的 ID | text | {"length":""} | 某路在推视频码流的标识符，格式为 _{sn}/{camera\_index}/{video\_index}_。其中 _{sn}_ 为视频源设备序列号。 _{camera\_index}_ 为相机索引，使用 _{type-subtype-gimbalindex}_ 的格式。 _{video\_index}_ 为该相机级别的视频源可以选择的码流索引。 |
| video\_quality | 直播质量 | enum\_int | {"0":"自适应","1":"流畅","2":"标清","3":"高清","4":"超清"} | 不同清晰度的分辨率与码率分别为，流畅：960 \* 540、512Kbps，标清：1280 \* 720、1Mbps，高清：1280 \* 720、1.5Mbps，超清：1920 \* 1080、3Mbps |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"url": "channel=1ZNDH1D0010098_39-0-7&sn=1ZNDH1D0010098&token=006dca67721582a48768ec4d817b7b25a86IADk%2Fcm%2Fdv%2BHY6qT%2FAKM6y7TcUe4lXNvZpycH7vUMAlM6pFALUKF2zyCIgA82pQE8cCoYAQAAQDxwKhgAgDxwKhgAwDxwKhgBADxwKhg&uid=50000",
		"url_type": 0,
		"video_id": "1ZNDH1D0010098/39-0-7/normal-0",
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
	"method": "live_start_push"
}
```

请问您的文档阅读体验如何？

- [直播相机切换](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock3/live.html#%E7%9B%B4%E6%92%AD%E7%9B%B8%E6%9C%BA%E5%88%87%E6%8D%A2)
- [设置直播镜头](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock3/live.html#%E8%AE%BE%E7%BD%AE%E7%9B%B4%E6%92%AD%E9%95%9C%E5%A4%B4)
- [设置直播清晰度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock3/live.html#%E8%AE%BE%E7%BD%AE%E7%9B%B4%E6%92%AD%E6%B8%85%E6%99%B0%E5%BA%A6)
- [停止直播](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock3/live.html#%E5%81%9C%E6%AD%A2%E7%9B%B4%E6%92%AD)
- [开始直播](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock3/live.html#%E5%BC%80%E5%A7%8B%E7%9B%B4%E6%92%AD)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了