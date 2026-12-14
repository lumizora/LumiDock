# 设备管理

2026-10-10

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/30.ground-station/00.o4/10.device.md)

- [设备拓扑更新](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/device.html#%E8%AE%BE%E5%A4%87%E6%8B%93%E6%89%91%E6%9B%B4%E6%96%B0)

**注意：** 外设（RID / 摄像头 / DJI Power 等）的接入登记与能力集（`peripherals_info` / `peripheral_list`）、子设备（飞行器）的连接 / 配对状态（`sub_device`）随 state 上报，见《 [设备属性open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/properties.html)》；外设采集的空中目标数据见《 [空域安全open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/airspace-safety.html)》，外设摄像头的远程调试见《 [远程调试open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html)》。

# Status

## 设备拓扑更新

**Topic:** sys/product/{gateway\_sn}/status

**Direction:** up

**Method:** update\_topo

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| domain | 网关设备的命名空间 | string |  | 地面站 domain=8，参考： [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| type | 网关设备的产品类型 | int |  | 地面站 type=135，参考： [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| sub\_type | 网关子设备的产品子类型 | int |  | 地面站 sub\_type=0 |
| device\_secret | 网关设备的密钥 | text |  |  |
| nonce | nonce | text |  |  |
| thing\_version | 网关设备的物模型版本 | text |  |  |
| base\_info | 设备基础信息 | struct |  | 设备上报的基础信息 |
| »country\_code | 国家码 | text |  | 国家码字符串；上报前经 **AES-128-ECB 加密后再做 Base64 编码**（如 `QXiT1OHU4YaHqGqZxCzzWz3aOFJkmeA7Nrmgr9njTt8=`） |
| sub\_devices | 子设备列表 | array | {"size": 1, "item\_type": struct} | 组网时挂载的飞行器等子设备，基站独立上云时可为空 |
| »sn | 子设备序列号（SN） | text |  |  |
| »domain | 子设备的命名空间 | string |  | 参考： [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| »type | 子设备的产品类型 | int |  | 参考： [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| »sub\_type | 子设备的产品子类型 | int |  |  |
| »index | 连接网关设备的通道索引 | string |  |  |
| »device\_secret | 子设备的密钥 | text |  |  |
| »nonce | nonce | text |  |  |
| »thing\_version | 子设备的物模型版本 | text |  |  |

**Example:**

```json
{
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"method": "update_topo",
	"timestamp": 1234567890123,
	"data": {
		"domain": "8",
		"type": 135,
		"sub_type": 0,
		"device_secret": "secret",
		"nonce": "nonce",
		"thing_version": "1.0.0",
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
	"method": "update_topo"
}
```

请问您的文档阅读体验如何？

- [设备拓扑更新](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/device.html#%E8%AE%BE%E5%A4%87%E6%8B%93%E6%89%91%E6%9B%B4%E6%96%B0)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了