# 设备管理

2026-11-06

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/20.dock/30.dock4/10.device.md)

- [设备拓扑更新](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/device.html#%E8%AE%BE%E5%A4%87%E6%8B%93%E6%89%91%E6%9B%B4%E6%96%B0)

**注意：** 机场 4 的网关设备为地面站，文中所有 Topic 的 _{gateway\_sn}_ 均填写地面站 SN；机场、中继与飞行器的 SN 仅出现在报文 `data` 内容中。

# Status

## 设备拓扑更新

**Topic:** sys/product/ _{gateway\_sn}_/status

**Direction:** up

**Method:** update\_topo

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| domain | 网关设备的命名空间 | string |  | 机场 4 拓扑下网关为地面站，domain 为 8（基站类），参考： [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| type | 网关设备的产品类型 | int |  | 机场 4 拓扑下网关为地面站，type 为 135，参考： [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| sub\_type | 网关设备的产品子类型 | int |  | 参考： [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| device\_secret | 网关设备的密钥 | text |  |  |
| nonce | nonce | text |  |  |
| thing\_version | 网关设备的物模型版本 | text |  |  |
| base\_info | 设备基础信息 | struct |  |  |
| »product\_id | 产品标识 | text |  | 非必填。仅部分设备型号上报，地面站不上报该字段 |
| »country\_code | 国家码 | text |  | 国家码字符串，上报前经 AES-128-ECB 加密后再做 Base64 编码 |
| sub\_devices | 子设备列表 | array | {"size": -, "item\_type": struct} | 机场、中继、飞行器等挂在地面站下的设备。设备未接入时列表为空 |
| »sn | 子设备序列号（SN） | text |  |  |
| »domain | 子设备的命名空间 | string | {"0":"飞行器","6":"中继","7":"电源","9":"机场"} | 机场 4 拓扑下子设备的命名空间取值。`7` 为 DJI Power 移动电源，其 `type`、`sub_type` 取 262、1 |
| »type | 子设备的产品类型 | int |  | 机场 4 拓扑下飞行器取 130、机场取 131（`sub_type` 均为 0），其余参考： [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| »sub\_type | 子设备的产品子类型 | int |  | 参考： [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| »index | 连接网关设备的通道索引 | string |  | 非必填。多机场景下以 `A`、`B` 区分挂载序号；飞行器经 P2P 通道接入网关时上报 `P2P`。机场作为子设备时不上报该字段 |
| »device\_secret | 子设备的密钥 | text |  |  |
| »nonce | nonce | text |  |  |
| »thing\_version | 子设备的物模型版本 | text |  |  |
| »relation | 子设备与网关的拓扑关系 | enum\_int | {"1":"代理上云","2":"仅关联","3":"仅上报"} | 非必填。标识子设备在设备树中与网关的关系。机场作为子设备时不上报该字段 |

**Example:**

```json
{
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"method": "update_topo",
	"timestamp": 1757400927326,
	"data": {
		"domain": "8",
		"type": 135,
		"sub_type": 0,
		"device_secret": "a1b2c3...",
		"nonce": "d4e5f6...",
		"thing_version": "1.3.0",
		"base_info": {
			"country_code": "QXiT1OHU4YaHqGqZxCzzWz3aOFJkmeA7Nrmgr9njTt8="
		},
		"sub_devices": [\
			{\
				"sn": "1581FBHUX266200501NA",\
				"domain": "0",\
				"type": 130,\
				"sub_type": 0,\
				"index": "P2P",\
				"device_secret": "secret",\
				"nonce": "nonce",\
				"thing_version": "1.3.0",\
				"relation": 3\
			},\
			{\
				"sn": "CHPDNC10010117",\
				"domain": "9",\
				"type": 131,\
				"sub_type": 0,\
				"device_secret": "secret",\
				"nonce": "nonce",\
				"thing_version": "1.3.0"\
			}\
		]
	}
}
```

子设备全部离线时，`sub_devices` 上报为空数组：

```json
{
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"method": "update_topo",
	"timestamp": 1757400927326,
	"data": {
		"domain": "8",
		"type": 135,
		"sub_type": 0,
		"device_secret": "secret",
		"nonce": "nonce",
		"thing_version": "1.3.0",
		"base_info": {
			"country_code": "QXiT1OHU4YaHqGqZxCzzWz3aOFJkmeA7Nrmgr9njTt8="
		},
		"sub_devices": []
	}
}
```

**Topic:** sys/product/ _{gateway\_sn}_/status\_reply

**Direction:** down

**Method:** update\_topo

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | `0` 表示云端受理成功，网关据此将设备标记为在线；`212022` 表示云端忙（请求重复），网关稍后重发；其他非 0 值表示失败，网关按指数退避重试 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "update_topo"
}
```

请问您的文档阅读体验如何？

- [设备拓扑更新](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/device.html#%E8%AE%BE%E5%A4%87%E6%8B%93%E6%89%91%E6%9B%B4%E6%96%B0)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了