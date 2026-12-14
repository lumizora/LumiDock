# 远程日志

2026-10-09

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/20.dock/30.dock4/90.log.md)

- [文件上传进度通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/log.html#%E6%96%87%E4%BB%B6%E4%B8%8A%E4%BC%A0%E8%BF%9B%E5%BA%A6%E9%80%9A%E7%9F%A5)
- [精简日志上传进度通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/log.html#%E7%B2%BE%E7%AE%80%E6%97%A5%E5%BF%97%E4%B8%8A%E4%BC%A0%E8%BF%9B%E5%BA%A6%E9%80%9A%E7%9F%A5)
- [上传状态更新](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/log.html#%E4%B8%8A%E4%BC%A0%E7%8A%B6%E6%80%81%E6%9B%B4%E6%96%B0)
- [发起日志文件上传](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/log.html#%E5%8F%91%E8%B5%B7%E6%97%A5%E5%BF%97%E6%96%87%E4%BB%B6%E4%B8%8A%E4%BC%A0)
- [获取设备可上传的文件列表](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/log.html#%E8%8E%B7%E5%8F%96%E8%AE%BE%E5%A4%87%E5%8F%AF%E4%B8%8A%E4%BC%A0%E7%9A%84%E6%96%87%E4%BB%B6%E5%88%97%E8%A1%A8)
- [获取精简日志可上传列表](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/log.html#%E8%8E%B7%E5%8F%96%E7%B2%BE%E7%AE%80%E6%97%A5%E5%BF%97%E5%8F%AF%E4%B8%8A%E4%BC%A0%E5%88%97%E8%A1%A8)
- [发起精简日志上传](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/log.html#%E5%8F%91%E8%B5%B7%E7%B2%BE%E7%AE%80%E6%97%A5%E5%BF%97%E4%B8%8A%E4%BC%A0)

# Event

## 文件上传进度通知

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** fileupload\_progress

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int | {"max":"","min":"","step":"","unit\_name":null} |  |
| output | 输出 | struct |  |  |
| »status | 整体上传状态 | enum\_string | {"file\_pull":"从设备拉取文件","file\_zip":"打包压缩","file\_uploading":"上传至对象存储","ok":"成功","canceled":"已取消","timeout":"超时","failed":"失败"} | 本次任务的整体状态。`ok`、`canceled`、`timeout`、`failed` 为终态，收到终态后不会再有该任务的进度事件 |
| »ext | 扩展信息 | struct |  |  |
| »»files | 文件列表 | array | {"size": -, "item\_type": struct} | 本次任务涉及的每个模块一条记录。某个模块整体失败时该条记录仍会出现，错误码在该模块自己的 `progress.result` 中 |
| »»»module | 所属设备类型 | enum\_string | {"0":"飞行器","3":"机场","6":"中继","8":"基站","9":"机库"} | 以字符串形式上报 |
| »»»size | 文件大小 | int |  | byte |
| »»»device\_sn | 设备序列号（SN） | text |  |  |
| »»»key | 对象存储桶 Key | text |  |  |
| »»»fingerprint | 文件指纹 | text |  |  |
| »»»progress | 进度信息 | struct |  |  |
| »»»»progress | 进度百分比 | int | {"max":"100","min":"0","step":"1","unit\_name":"百分比 / %"} | 该模块自身的上传进度，不是整个任务的进度 |
| »»»»current\_step | 当前步骤序号 | int | {"max":"3","min":"1","step":"1","unit\_name":null} | 1 为从设备拉取文件，2 为打包压缩，3 为上传至对象存储，与 `status` 一一对应 |
| »»»»total\_step | 总步骤数 | int |  | 常规通道恒为 3 |
| »»»»status | 该模块上传状态 | enum\_string | {"file\_pull":"从设备拉取文件","file\_zip":"打包压缩","file\_uploading":"上传至对象存储","ok":"成功","canceled":"已取消","timeout":"超时","failed":"失败"} | 取值含义同 `output.status`，但只反映该模块 |
| »»»»result | 该模块返回码 | int |  | 0 为成功，非 0 为该模块的错误码。某个模块失败不影响其他模块继续上传 |
| »»»»upload\_rate | 上传速率 | int |  | byte/s |
| »»»»finish\_time | 上传完成时间 | int |  | 毫秒级时间戳，未完成时为 0 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"output": {
			"ext": {
				"files": [\
					{\
						"device_sn": "drone_sn",\
						"fingerprint": "4f65b891f3bc09bdb6d4c36a996b532d",\
						"key": "4bf0039f-6434-44a8-b891-8d7b6b7ff138/drone_sn/video_20220621_110830.log",\
						"module": "0",\
						"progress": {\
							"current_step": 3,\
							"finish_time": 1655781395926,\
							"progress": 100,\
							"result": 0,\
							"status": "ok",\
							"total_step": 3,\
							"upload_rate": 0\
						},\
						"size": 155232\
					},\
					{\
						"device_sn": "dock_sn",\
						"fingerprint": "4f65b891f3bc09bdb6d4c36a996b532d",\
						"key": "4bf0039f-6434-44a8-b891-8d7b6b7ff138/dock_sn/video_20220621_110830.log",\
						"module": "3",\
						"progress": {\
							"current_step": 3,\
							"finish_time": 1655781395926,\
							"progress": 100,\
							"result": 0,\
							"status": "ok",\
							"total_step": 3,\
							"upload_rate": 0\
						},\
						"size": 155232\
					}\
				]
			},
			"status": "ok"
		}
	},
	"gateway": "ground_station_sn",
	"need_reply": 0,
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1655781395926,
	"method": "fileupload_progress"
}
```

## 精简日志上传进度通知

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** streamlined\_log\_upload\_progress

**Data:** 字段结构同 `fileupload_progress`

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"output": {
			"ext": {
				"files": [\
					{\
						"device_sn": "drone_sn",\
						"fingerprint": "4f65b891f3bc09bdb6d4c36a996b532d",\
						"key": "4bf0039f-6434-44a8-b891-8d7b6b7ff138/aircraft.tar.gz",\
						"module": "0",\
						"progress": {\
							"current_step": 3,\
							"finish_time": 1655781395926,\
							"progress": 100,\
							"result": 0,\
							"status": "ok",\
							"total_step": 3,\
							"upload_rate": 0\
						},\
						"size": 155232\
					}\
				]
			},
			"status": "ok"
		}
	},
	"gateway": "ground_station_sn",
	"need_reply": 0,
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1655781395926,
	"method": "streamlined_log_upload_progress"
}
```

# Service

## 上传状态更新

设备端收到服务端下发的命令后，会直接返回执行结果状态

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** fileupload\_update

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| status | 上传状态 | enum\_string | {"cancel":"取消"} |  |
| module\_list | 日志所属模块列表 | array | {"size": -, "item\_type": text} | 取消操作对整个任务生效，不按模块区分，本字段当前不影响取消范围 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"module_list": [\
			"0",\
			"3"\
		],
		"status": "cancel"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"method": "fileupload_update"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** fileupload\_update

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
	"gateway": "",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1655781392412,
	"method": "fileupload_update"
}
```

## 发起日志文件上传

设备端收到服务端下发的命令后，会直接返回执行结果状态

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** fileupload\_start

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| bucket | 对象存储桶名称 | text |  |  |
| region | 数据中心所在的地域 | text |  |  |
| credentials | 凭证信息 | struct |  |  |
| »access\_key\_id | 访问密钥 ID | text |  |  |
| »access\_key\_secret | 秘密访问密钥 | text |  |  |
| »expire | 访问密钥过期时间 | int | {"step":"1","unit\_name":"秒 / s"} |  |
| »security\_token | 会话凭证 | text |  |  |
| endpoint | 对外服务的访问域名 | text |  |  |
| provider | 云厂商枚举值 | enum\_string | {"ali":"阿里云","aws":"亚马逊云","minio":"minio"} |  |
| params |  | struct |  |  |
| »files | 各模块文件列表 | array | {"size": -, "item\_type": struct} | 元素数至少 1。 **设备侧对本数组的 `object_key` 只保留最后一个元素的取值**，下发多个元素时前面元素的 `object_key` 会被覆盖，建议一次只填一个元素、按模块分多次下发 |
| »»object\_key | 文件在对象存储桶的 Key | text |  |  |
| »»module | 日志所属模块 | text |  | 取值同 `module`：飞行器 `0`、机场 `3`、中继 `6`、基站 `8`、机库 `9`。取值不在此范围内时返回解析错误；机场 `3` 与基站 `8` 不能同时下发 |
| »»log\_type | 日志粒度 | enum\_int | {"0":"全部日志","1":"精简日志"} | 仅飞行器模块（`module` 为 `0`）生效，不传时按全部日志处理 |
| »»list | 日志列表 | array | {"size": -, "item\_type": struct} |  |
| »»»boot\_index | 日志索引 | int |  |  |
| »»»size | 该段日志的字节数 | int |  | 可选，byte。用于设备侧预估上传耗时与空间占用；不传时由设备自行读取 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"bucket": "stg-dji-service-hz-ksd7",
		"credentials": {
			"access_key_id": "STS.access_key_id",
			"access_key_secret": "access_key_secret",
			"expire": 1659432522000,
			"security_token": "security_token"
		},
		"endpoint": "https://oss-cn-hangzhou.aliyuncs.com",
		"params": {
			"files": [\
				{\
					"list": [\
						{\
							"boot_index": 321\
						},\
						{\
							"boot_index": 322\
						}\
					],\
					"module": "3",\
					"object_key": "object_key"\
				}\
			]
		},
		"provider": "ali",
		"region": "hz"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1659429523120,
	"method": "fileupload_start"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** fileupload\_start

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误。常见取值：325001 报文解析失败，325002 本地持久化失败，324016 设备存储空间不足，325005 当前状态不允许发起上传 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"gateway": "",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1655781392412,
	"method": "fileupload_start"
}
```

## 获取设备可上传的文件列表

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** fileupload\_list

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| module\_list | 文件所属过滤列表 | array | {"size": -, "item\_type": text} | 元素为模块字符串，取值同 `module`：飞行器 `0`、机场 `3`、中继 `6`、基站 `8`、机库 `9`。未识别的取值被静默忽略；机场 `3` 与基站 `8` 不能同时下发 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"module_list": [\
			"0",\
			"3"\
		]
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "fileupload_list"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** fileupload\_list

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| files |  | array | {"size": 2, "item\_type": struct} |  |
| »device\_sn | 设备序列号（SN） | text |  |  |
| »result | 该模块的返回码 | int |  | 非 0 代表该模块获取失败。常见取值：324012 获取超时，324015 飞行器未连接，324022 中继未连接，324023 机库未连接，325005 当前繁忙 |
| »module | 所属设备类型 | enum\_string | {"0":"飞行器","3":"机场","6":"中继","8":"基站","9":"机库"} |  |
| »list | 文件索引列表 | array | {"size": -, "item\_type": struct} |  |
| »»boot\_index | 文件索引 | int |  |  |
| »»start\_time | 日志开始时间 | int | {"unit\_name":"毫秒 / ms"} |  |
| »»end\_time | 日志结束时间 | int | {"unit\_name":"毫秒 / ms"} |  |
| »»size | 日志文件大小 | int |  | byte |
| »»tag | 日志标记 | int |  | 日志的标记位，默认 `0`；非 0 取值的含义由设备侧定义，云端透传即可 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"files": [\
			{\
				"device_sn": "xxxxxxxxx",\
				"list": [\
					{\
						"boot_index": 1111,\
						"end_time": 1659427398806,\
						"size": 33789,\
						"start_time": 1654070968655\
					},\
					{\
						"boot_index": 22222,\
						"end_time": 1659427398806,\
						"size": 33789,\
						"start_time": 1659427398806\
					}\
				],\
				"module": "0",\
				"result": 0\
			},\
			{\
				"device_sn": "device_sn",\
				"list": [\
					{\
						"boot_index": 11111,\
						"end_time": 1659427398806,\
						"size": 36772,\
						"start_time": 1659427398806\
					},\
					{\
						"boot_index": 22222,\
						"end_time": 1659427398806,\
						"size": 33789,\
						"start_time": 1659427398806\
					}\
				],\
				"module": "3",\
				"result": 0\
			}\
		],
		"result": 0
	},
	"gateway": "",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "fileupload_list"
}
```

## 获取精简日志可上传列表

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** streamlined\_log\_upload\_list

**Data:** 无请求字段

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "streamlined_log_upload_list"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** streamlined\_log\_upload\_list

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| output | 输出 | struct |  |  |
| »complete\_streamlined\_logs | 完整精简日志 | struct |  | 本地无此类文件时不上报 |
| »»list | 文件列表 | array | {"size": -, "item\_type": struct} |  |
| »»»md5 | 文件 MD5 | text |  | 发起上传时用于引用该文件 |
| »»»size | 文件大小 | double |  | byte |
| »»»start\_time | 日志开始时间 | double | {"unit\_name":"毫秒 / ms"} |  |
| »»»end\_time | 日志结束时间 | double | {"unit\_name":"毫秒 / ms"} |  |
| »»»tag | 标记位 | int |  |  |
| »simplify\_streamlined\_logs | 流式精简日志 | struct |  | 本地无此类文件时不上报 |
| »»list | 文件列表 | array | {"size": -, "item\_type": struct} | 字段结构同上 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0,
		"output": {
			"complete_streamlined_logs": {
				"list": [\
					{\
						"md5": "4f65b891f3bc09bdb6d4c36a996b532d",\
						"size": 155232,\
						"start_time": 1654070968655,\
						"end_time": 1659427398806,\
						"tag": 0\
					}\
				]
			},
			"simplify_streamlined_logs": {
				"list": [\
					{\
						"md5": "9bdb6d4c36a996b532d4f65b891f3bc0",\
						"size": 33789,\
						"start_time": 1659427398806,\
						"end_time": 1659427498806,\
						"tag": 0\
					}\
				]
			}
		}
	},
	"gateway": "",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "streamlined_log_upload_list"
}
```

## 发起精简日志上传

**注意：**`complete_streamlined_md5_list` 与 `simplify_streamlined_md5_list` 二选一，不能同时下发；`params.files` 下发多个元素时只有最后一个 `object_key` 生效，建议只填一个元素。

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** streamlined\_log\_upload\_start

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| bucket | 对象存储桶名称 | text |  |  |
| region | 数据中心所在的地域 | text |  |  |
| credentials | 凭证信息 | struct |  | 字段结构同 `fileupload_start` |
| endpoint | 对外服务的访问域名 | text |  |  |
| provider | 云厂商枚举值 | enum\_string | {"ali":"阿里云","aws":"亚马逊云","minio":"minio"} |  |
| params |  | struct |  |  |
| »files |  | array | {"size": -, "item\_type": struct} | 建议只填一个元素 |
| »»object\_key | 文件在对象存储桶的 Key 前缀 | text |  | 不能缺失 |
| »»complete\_streamlined\_md5\_list | 完整精简日志 MD5 列表 | array | {"size": -, "item\_type": struct} | 与 `simplify_streamlined_md5_list` 二选一 |
| »»»md5 | 文件 MD5 | text |  | 取自 `streamlined_log_upload_list` 的返回结果 |
| »»simplify\_streamlined\_md5\_list | 流式精简日志 MD5 列表 | array | {"size": -, "item\_type": struct} | 与 `complete_streamlined_md5_list` 二选一 |
| »»»md5 | 文件 MD5 | text |  |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"bucket": "stg-dji-service-hz-ksd7",
		"credentials": {
			"access_key_id": "STS.access_key_id",
			"access_key_secret": "access_key_secret",
			"expire": 1659432522000,
			"security_token": "security_token"
		},
		"endpoint": "https://oss-cn-hangzhou.aliyuncs.com",
		"provider": "ali",
		"region": "hz",
		"params": {
			"files": [\
				{\
					"object_key": "log/2026-09-06/case-1234/",\
					"complete_streamlined_md5_list": [\
						{\
							"md5": "4f65b891f3bc09bdb6d4c36a996b532d"\
						}\
					]\
				}\
			]
		}
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1659429523120,
	"method": "streamlined_log_upload_start"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** streamlined\_log\_upload\_start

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
	"gateway": "",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1655781392412,
	"method": "streamlined_log_upload_start"
}
```

请问您的文档阅读体验如何？

- [文件上传进度通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/log.html#%E6%96%87%E4%BB%B6%E4%B8%8A%E4%BC%A0%E8%BF%9B%E5%BA%A6%E9%80%9A%E7%9F%A5)
- [精简日志上传进度通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/log.html#%E7%B2%BE%E7%AE%80%E6%97%A5%E5%BF%97%E4%B8%8A%E4%BC%A0%E8%BF%9B%E5%BA%A6%E9%80%9A%E7%9F%A5)
- [上传状态更新](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/log.html#%E4%B8%8A%E4%BC%A0%E7%8A%B6%E6%80%81%E6%9B%B4%E6%96%B0)
- [发起日志文件上传](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/log.html#%E5%8F%91%E8%B5%B7%E6%97%A5%E5%BF%97%E6%96%87%E4%BB%B6%E4%B8%8A%E4%BC%A0)
- [获取设备可上传的文件列表](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/log.html#%E8%8E%B7%E5%8F%96%E8%AE%BE%E5%A4%87%E5%8F%AF%E4%B8%8A%E4%BC%A0%E7%9A%84%E6%96%87%E4%BB%B6%E5%88%97%E8%A1%A8)
- [获取精简日志可上传列表](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/log.html#%E8%8E%B7%E5%8F%96%E7%B2%BE%E7%AE%80%E6%97%A5%E5%BF%97%E5%8F%AF%E4%B8%8A%E4%BC%A0%E5%88%97%E8%A1%A8)
- [发起精简日志上传](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/log.html#%E5%8F%91%E8%B5%B7%E7%B2%BE%E7%AE%80%E6%97%A5%E5%BF%97%E4%B8%8A%E4%BC%A0)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了