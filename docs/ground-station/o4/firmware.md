# 固件升级

2026-12-10

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/30.ground-station/00.o4/40.firmware.md)

- [固件升级进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/firmware.html#%E5%9B%BA%E4%BB%B6%E5%8D%87%E7%BA%A7%E8%BF%9B%E5%BA%A6)
- [固件升级](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/firmware.html#%E5%9B%BA%E4%BB%B6%E5%8D%87%E7%BA%A7)

# Event

## 固件升级进度

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** ota\_progress

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | `0` 表示升级过程正常，非 0 为升级失败的原因（`312xxx` 段），错误码见 [机场错误码open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/error-code.html) |
| output | 输出 | struct |  |  |
| »status | 任务状态 | enum\_string | {"ok":"执行成功","failed":"失败","in\_progress":"执行中","firmware\_downloading":"固件下载中"} |  |
| »progress | 进度 | struct |  |  |
| »»percent | 进度百分比 | int | {"max":"100","min":"0","step":"1","unit\_name":"百分比 / %"} | 单调不减 |
| »»current\_step | 当前步骤 | enum\_int | {"1":"下载阶段","2":"升级阶段"} |  |
| »ext | 扩展信息 | struct |  |  |
| »»rate | 固件下载速率 | int | {"unit\_name":"千字节每秒 / KB/s"} | 仅 `current_step` 为 1（下载阶段）时上报 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"output": {
			"progress": {
				"percent": 10,
				"current_step": 1
			},
			"status": "firmware_downloading",
			"ext": {
				"rate": 1024
			}
		},
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "ota_progress"
}
```

# Service

## 固件升级

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** ota\_create

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| devices | 固件升级设备集合 | array | {"size": -, "item\_type": struct} |  |
| »sn | 设备序列号（SN） | text | {"length":"10240"} | 必填。待升级的目标设备 SN |
| »product\_version | 固件版本 | text | {"length":"10240"} | 必填。格式为 `xx.xx.xx.xx` |
| »file\_url | 固件文件下载地址 | text | {"length":"10240"} | 必填。允许传空串 |
| »md5 | 固件文件 MD5 | text | {"length":"10240"} | 必填。32 位十六进制字符串 |
| »file\_size | 固件文件大小 | int |  | 必填。单位为字节 |
| »file\_name | 固件文件名称 | text |  | 必填。固件压缩包文件名，如 `upgrade_offline_Vxx_xx_xx_xx.zip` |
| »firmware\_upgrade\_type | 固件升级类型 | enum\_int | {"2":"一致性升级","3":"普通升级","4":"PSDK升级"} | 必填 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"devices": [\
			{\
				"sn": "ground_station_sn",\
				"product_version": "01.00.02.00",\
				"firmware_upgrade_type": 3,\
				"file_name": "upgrade_offline_V01_00_02_00.zip",\
				"file_size": 653467234,\
				"file_url": "https://s3.com/upgrade_offline_V01_00_02_00.zip",\
				"md5": "abcdefabcdefabcdefabcdefabcdef12"\
			}\
		]
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "ota_create"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** ota\_create

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 0 表示升级请求受理成功，非 0 为受理失败的原因（`312xxx` 段），错误码见 [机场错误码open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/error-code.html) |
| output | 输出 | struct |  |  |
| »status | 任务状态 | enum\_string | {"ok":"执行成功","failed":"失败","in\_progress":"执行中","firmware\_downloading":"固件下载中"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"output": {
			"status": "in_progress"
		},
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "ota_create"
}
```

请问您的文档阅读体验如何？

- [固件升级进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/firmware.html#%E5%9B%BA%E4%BB%B6%E5%8D%87%E7%BA%A7%E8%BF%9B%E5%BA%A6)
- [固件升级](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/firmware.html#%E5%9B%BA%E4%BB%B6%E5%8D%87%E7%BA%A7)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了