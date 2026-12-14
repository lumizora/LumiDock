# 远程日志

2026-10-10

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/30.ground-station/00.o4/45.log.md)

- [文件上传进度通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/log.html#%E6%96%87%E4%BB%B6%E4%B8%8A%E4%BC%A0%E8%BF%9B%E5%BA%A6%E9%80%9A%E7%9F%A5)
- [获取设备可上传的文件列表](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/log.html#%E8%8E%B7%E5%8F%96%E8%AE%BE%E5%A4%87%E5%8F%AF%E4%B8%8A%E4%BC%A0%E7%9A%84%E6%96%87%E4%BB%B6%E5%88%97%E8%A1%A8)
- [发起日志文件上传](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/log.html#%E5%8F%91%E8%B5%B7%E6%97%A5%E5%BF%97%E6%96%87%E4%BB%B6%E4%B8%8A%E4%BC%A0)
- [上传状态更新](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/log.html#%E4%B8%8A%E4%BC%A0%E7%8A%B6%E6%80%81%E6%9B%B4%E6%96%B0)

# Event

## 文件上传进度通知

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** fileupload\_progress

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| output | 输出 | struct |  |  |
| »ext | 扩展信息 | struct |  |  |
| »»files | 文件列表 | array | {"size": -, "item\_type": struct} |  |
| »»»module | 所属设备类型 | enum\_int | {"0":"飞行器","3":"机场","6":"中继","8":"基站","9":"机库"} | O4 地面站自身上报 8（基站） |
| »»»size | 文件大小 | int |  | byte |
| »»»device\_sn | 设备序列号（SN） | text |  |  |
| »»»key | 对象存储桶 Key | text |  |  |
| »»»fingerprint | 文件指纹 | text |  |  |
| »»»progress | 进度信息 | struct |  |  |
| »»»»progress | 进度值 | int |  |  |
| »»»»finish\_time | 上传完成时间 | int |  |  |
| »»»»upload\_rate | 上传速率 | int |  |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"output": {
			"ext": {
				"files": [\
					{\
						"device_sn": "ground_station_sn",\
						"fingerprint": "4f65b891f3bc09bdb6d4c36a996b532d",\
						"key": "4bf0039f-6434-44a8-b891-8d7b6b7ff138/ground_station_sn/log_20220621_110830.log",\
						"module": "3",\
						"progress": {\
							"current_step": 19,\
							"finish_time": 1655781395926,\
							"progress": 100,\
							"result": 0,\
							"status": "ok",\
							"total_step": 30,\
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

# Service

## 获取设备可上传的文件列表

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** fileupload\_list

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| module\_list | 文件所属过滤列表 | array | {"size": -, "item\_type": enum\_int} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"module_list": [\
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
| files |  | array | {"size": -, "item\_type": struct} |  |
| »device\_sn | 设备序列号（SN） | text |  |  |
| »result | 返回码 | int |  | 非 0 代表错误 |
| »module | 所属设备类型 | enum\_int | {"0":"飞行器","3":"机场","6":"中继","8":"基站","9":"机库"} | O4 地面站自身上报 8（基站） |
| »list | 文件索引列表 | array | {"size": -, "item\_type": struct} |  |
| »»boot\_index | 文件索引 | int |  |  |
| »»start\_time | 日志开始时间 | int | {"unit\_name":"秒 / s"} |  |
| »»end\_time | 日志结束时间 | int | {"unit\_name":"秒 / s"} |  |
| »»size | 日志文件大小 | int |  | byte |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"files": [\
			{\
				"device_sn": "ground_station_sn",\
				"list": [\
					{\
						"boot_index": 1111,\
						"end_time": 1786334124,\
						"size": 33789,\
						"start_time": 1786332324\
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

## 发起日志文件上传

设备端收到服务端下发的命令后，会直接返回执行结果状态。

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
| »expire | 访问密钥过期时间 | int | {"unit\_name":"毫秒 / ms"} | 绝对时间戳（Unix 毫秒），服务端按“当前系统时间 + (STS 有效期 − 60s)”换算下发，示例 1659432522000 即为 13 位毫秒 |
| »security\_token | 会话凭证 | text |  |  |
| endpoint | 对外服务的访问域名 | text |  |  |
| file\_store\_dir | 日志文件存储目录 / 前缀 | text |  |  |
| file\_type | 日志文件类型 | text |  | 固定值 text\_log（由服务端下发） |
| provider | 云厂商枚举值 | enum\_string | {"ali":"阿里云","aws":"亚马逊云","minio":"minio"} |  |
| params |  | struct |  |  |
| »files |  | array | {"size": -, "item\_type": struct} |  |
| »»device\_sn | 日志来源设备 SN | text |  |  |
| »»object\_key | 文件在对象存储桶的 Key | text |  |  |
| »»module | 日志所属模块 | text |  | 0 飞行器 / 3 机场 / 6 中继 / 8 基站 / 9 机库 |
| »»result | 该文件结果码 | int |  | 0 表示正常 |
| »»list | 日志列表 | array | {"size": -, "item\_type": struct} |  |
| »»»boot\_index | 日志索引 | int |  |  |
| »»»start\_time | 日志起始时间 | int | {"unit\_name":"秒 / s"} | Unix 时间戳（秒） |
| »»»end\_time | 日志结束时间 | int | {"unit\_name":"秒 / s"} | Unix 时间戳（秒） |
| »»»size | 日志文件大小 | int | {"unit\_name":"字节 / Byte"} |  |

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
		"file_store_dir": "device_logs/141ca058-e017-4263-8624-3e1e6eeb8671/",
		"file_type": "text_log",
		"params": {
			"files": [\
				{\
					"device_sn": "BMGDNAB0010137",\
					"list": [\
						{ "boot_index": 8025, "start_time": 1787137449, "end_time": 1787138974, "size": 1675400097 }\
					],\
					"module": "8",\
					"object_key": "device_logs/141ca058-e017-4263-8624-3e1e6eeb8671/BMGDNAB0010137_base_station_log.tar.gz",\
					"result": 0\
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
	"method": "fileupload_start"
}
```

## 上传状态更新

设备端收到服务端下发的命令后，会直接返回执行结果状态。

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** fileupload\_update

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| status | 上传状态 | enum\_string | {"cancel":"取消"} |  |
| module\_list | 日志所属模块列表 | array | {"size": -, "item\_type": text} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"module_list": [\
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

请问您的文档阅读体验如何？

- [文件上传进度通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/log.html#%E6%96%87%E4%BB%B6%E4%B8%8A%E4%BC%A0%E8%BF%9B%E5%BA%A6%E9%80%9A%E7%9F%A5)
- [获取设备可上传的文件列表](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/log.html#%E8%8E%B7%E5%8F%96%E8%AE%BE%E5%A4%87%E5%8F%AF%E4%B8%8A%E4%BC%A0%E7%9A%84%E6%96%87%E4%BB%B6%E5%88%97%E8%A1%A8)
- [发起日志文件上传](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/log.html#%E5%8F%91%E8%B5%B7%E6%97%A5%E5%BF%97%E6%96%87%E4%BB%B6%E4%B8%8A%E4%BC%A0)
- [上传状态更新](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/log.html#%E4%B8%8A%E4%BC%A0%E7%8A%B6%E6%80%81%E6%9B%B4%E6%96%B0)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了