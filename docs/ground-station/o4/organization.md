# 组织管理

2026-10-10

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/30.ground-station/00.o4/11.organization.md)

- [设备绑定到组织](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/organization.html#%E8%AE%BE%E5%A4%87%E7%BB%91%E5%AE%9A%E5%88%B0%E7%BB%84%E7%BB%87)
- [查询设备绑定对应的组织信息](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/organization.html#%E6%9F%A5%E8%AF%A2%E8%AE%BE%E5%A4%87%E7%BB%91%E5%AE%9A%E5%AF%B9%E5%BA%94%E7%9A%84%E7%BB%84%E7%BB%87%E4%BF%A1%E6%81%AF)
- [获取设备绑定信息](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/organization.html#%E8%8E%B7%E5%8F%96%E8%AE%BE%E5%A4%87%E7%BB%91%E5%AE%9A%E4%BF%A1%E6%81%AF)

**注意：** 地面站 `device_model_key` 为 `8-135-0`，取值参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html)。

# Requests

## 设备绑定到组织

**Topic:** thing/product/ _{gateway\_sn}_/requests

**Direction:** up

**Method:** airport\_organization\_bind

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| bind\_devices | 绑定参数列表 | array | {"size": 2, "item\_type": struct} |  |
| »device\_binding\_code | 设备绑定码 | text |  |  |
| »organization\_id | 组织 ID | text |  |  |
| »device\_callsign | 设备在组织中的名称 | text |  |  |
| »sn | 设备序列号（SN） | text |  |  |
| »device\_model\_key | 产品枚举值 | text |  | 参考： [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"bind_devices": [\
			{\
				"device_binding_code": "device_binding_code",\
				"device_callsign": "ground-station-callsign",\
				"device_model_key": "8-135-0",\
				"organization_id": "organization_id",\
				"sn": "ground-station-sn"\
			},\
			{\
				"device_binding_code": "device_binding_code",\
				"device_callsign": "drone-device-callsign",\
				"device_model_key": "0-130-0",\
				"organization_id": "organization_id",\
				"sn": "drone-sn"\
			}\
		]
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "airport_organization_bind"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/requests\_reply

**Direction:** down

**Method:** airport\_organization\_bind

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| output | 输出 | struct |  |  |
| »err\_infos | 错误信息 | array | {"size": 2, "item\_type": struct} |  |
| »»sn | 设备序列号（SN） | text |  |  |
| »»err\_code | 错误码 | int |  |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"output": {
			"err_infos": [\
				{\
					"err_code": 210231,\
					"sn": "ground-station-sn"\
				},\
				{\
					"err_code": 210231,\
					"sn": "drone-sn"\
				}\
			]
		},
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "airport_organization_bind"
}
```

## 查询设备绑定对应的组织信息

**Topic:** thing/product/ _{gateway\_sn}_/requests

**Direction:** up

**Method:** airport\_organization\_get

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| device\_binding\_code | 设备绑定码 | text |  |  |
| organization\_id | 组织 ID | text |  |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"device_binding_code": "device_binding_code",
		"organization_id": "organization_id"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "airport_organization_get"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/requests\_reply

**Direction:** down

**Method:** airport\_organization\_get

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| output | 输出 | struct |  |  |
| »organization\_name | 组织名称 | text |  |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"output": {
			"organization_name": "organization_name"
		},
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "airport_organization_get"
}
```

## 获取设备绑定信息

**Topic:** thing/product/ _{gateway\_sn}_/requests

**Direction:** up

**Method:** airport\_bind\_status

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| devices | 设备对象集合 | array | {"size": 2, "item\_type": struct} |  |
| »sn | 设备序列号（SN） | text |  |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"devices": [\
			{\
				"sn": "drone-sn"\
			},\
			{\
				"sn": "ground-station-sn"\
			}\
		]
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "airport_bind_status"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/requests\_reply

**Direction:** down

**Method:** airport\_bind\_status

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| output | 输出 | struct |  |  |
| »bind\_status | 绑定信息 | array | {"size": 2, "item\_type": struct} |  |
| »»sn | 设备序列号（SN） | text |  |  |
| »»is\_device\_bind\_organization | 设备是否绑定到组织 | bool | {"false":"否","true":"是"} |  |
| »»organization\_id | 组织 ID | text |  |  |
| »»organization\_name | 组织名称 | text |  |  |
| »»device\_callsign | 设备在组织中的名称 | text |  |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"output": {
			"bind_status": [\
				{\
					"device_callsign": "设备组织 callsign",\
					"is_device_bind_organization": true,\
					"organization_id": "12345678",\
					"organization_name": "12345",\
					"sn": "12345"\
				},\
				{\
					"device_callsign": "设备组织 callsign",\
					"is_device_bind_organization": true,\
					"organization_id": "12345678",\
					"organization_name": "12345",\
					"sn": "12345"\
				}\
			]
		},
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "airport_bind_status"
}
```

请问您的文档阅读体验如何？

- [设备绑定到组织](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/organization.html#%E8%AE%BE%E5%A4%87%E7%BB%91%E5%AE%9A%E5%88%B0%E7%BB%84%E7%BB%87)
- [查询设备绑定对应的组织信息](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/organization.html#%E6%9F%A5%E8%AF%A2%E8%AE%BE%E5%A4%87%E7%BB%91%E5%AE%9A%E5%AF%B9%E5%BA%94%E7%9A%84%E7%BB%84%E7%BB%87%E4%BF%A1%E6%81%AF)
- [获取设备绑定信息](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/organization.html#%E8%8E%B7%E5%8F%96%E8%AE%BE%E5%A4%87%E7%BB%91%E5%AE%9A%E4%BF%A1%E6%81%AF)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了