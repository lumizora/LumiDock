# FTS 飞行终止系统

2026-10-10

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/20.dock/20.dock3/200.fts.md)

- [设置 FTS 服务器配置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock3/fts.html#%E8%AE%BE%E7%BD%AE-fts-%E6%9C%8D%E5%8A%A1%E5%99%A8%E9%85%8D%E7%BD%AE)
- [触发 FTS 停桨](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock3/fts.html#%E8%A7%A6%E5%8F%91-fts-%E5%81%9C%E6%A1%A8)

# Service

## 设置 FTS 服务器配置

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** fts\_config

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| fts\_server\_type | FTS 服务器类型 | enum\_int | {"0":"DJI FTS 服务器","1":"自定义 FTS 服务器"} | 飞行器连接的 FTS 服务器类型 |
| mqtt\_broker | MQTT 服务器配置 | struct |  | 当 fts\_server\_type 为 1（自定义）时必填 |
| »address | 服务器地址 | text |  | 自定义 FTS 服务器的 MQTT Broker 地址，如 mqtt.example.com:8883 |
| »username | 用户名 | text |  | 连接 MQTT Broker 的用户名 |
| »password | 密码 | text |  | 连接 MQTT Broker 的密码 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"fts_server_type": 1,
		"mqtt_broker": {
			"address": "mqtt.example.com:8883",
			"username": "fts_user",
			"password": "******"
		}
	},
	"method": "fts_config",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** fts\_config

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
	"method": "fts_config",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1234567890123
}
```

## 触发 FTS 停桨

**注意：** FTS 触发需飞行器接入 4G 图传，仅 SDR 链路无法触发；验证码默认每 120 分钟更新一次，在单个飞行架次内有效。

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** drone\_propeller\_stop\_v1

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| fts\_verification\_code | FTS 验证码 | text |  | 从飞行器 OSD 的 fts\_info.fts\_verification\_code 中获取的验证码，包含数字和大写字母，共 8 位 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"fts_verification_code": "ABCD1234"
	},
	"method": "drone_propeller_stop_v1",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** drone\_propeller\_stop\_v1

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
	"method": "drone_propeller_stop_v1",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1234567890123
}
```

请问您的文档阅读体验如何？

- [设置 FTS 服务器配置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock3/fts.html#%E8%AE%BE%E7%BD%AE-fts-%E6%9C%8D%E5%8A%A1%E5%99%A8%E9%85%8D%E7%BD%AE)
- [触发 FTS 停桨](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock3/fts.html#%E8%A7%A6%E5%8F%91-fts-%E5%81%9C%E6%A1%A8)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了