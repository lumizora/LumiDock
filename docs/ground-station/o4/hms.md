# HMS 管理

2026-10-10

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/30.ground-station/00.o4/85.hms.md)

- [健康告警](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/hms.html#%E5%81%A5%E5%BA%B7%E5%91%8A%E8%AD%A6)

# Event

## 健康告警

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** hms

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| list | 健康告警列表 | array | {"size": 20, "item\_type": struct} |  |
| »level | 告警等级 | enum\_int | {"0":"通知","1":"提醒","2":"警告"} |  |
| »module | 事件模块 | enum\_int | {"0":"飞行任务","1":"设备管理","2":"媒体","3":"hms"} |  |
| »in\_the\_sky | 是否飞行 | enum\_int | {"0":"在地上","1":"在天上"} |  |
| »code | 告警码 | text | {"length":"10240"} |  |
| »device\_type | 设备类型 | text |  | 格式为 _{domain-type-subtype}_，可以根据 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) 查询 |
| »imminent | 是否为及时性的 | enum\_int | {"0":"否","1":"是"} | 代表是否为及时性的告警码。比如风过大，会随着风力减小而自动消失。 |
| »args | 参数 | struct |  |  |
| »»component\_index | 文案变量 | int | {"length":"10240"} | 需要填充在 '告警文案查询 json 文件'， [hms.jsonopen in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/feature-set/dock-feature-set/hms.html) 中的变量 |
| »»sensor\_index | 文案变量 | int | {"length":"10240"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"list": [\
			{\
				"args": {\
					"component_index": 0,\
					"sensor_index": 0\
				},\
				"code": "0x16100083",\
				"device_type": "0-130-0",\
				"imminent": 1,\
				"in_the_sky": 0,\
				"level": 2,\
				"module": 3\
			}\
		]
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "hms"
}
```

**注意：** 飞行器自身的 `hms_inner` 内部健康事件以飞行器 SN 上报（`thing/product/{drone_sn}/events`，method 为 `hms_inner`），请参考对应机型的飞行器上云 API 文档。

请问您的文档阅读体验如何？

- [健康告警](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/hms.html#%E5%81%A5%E5%BA%B7%E5%91%8A%E8%AD%A6)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了