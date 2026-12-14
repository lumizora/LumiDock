# 媒体管理

2026-11-05

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/20.dock/30.dock4/40.media.md)

- [媒体文件上传优先级上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/media.html#%E5%AA%92%E4%BD%93%E6%96%87%E4%BB%B6%E4%B8%8A%E4%BC%A0%E4%BC%98%E5%85%88%E7%BA%A7%E4%B8%8A%E6%8A%A5)
- [文件上传结果上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/media.html#%E6%96%87%E4%BB%B6%E4%B8%8A%E4%BC%A0%E7%BB%93%E6%9E%9C%E4%B8%8A%E6%8A%A5)
- [调整上传的文件为最高优先级](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/media.html#%E8%B0%83%E6%95%B4%E4%B8%8A%E4%BC%A0%E7%9A%84%E6%96%87%E4%BB%B6%E4%B8%BA%E6%9C%80%E9%AB%98%E4%BC%98%E5%85%88%E7%BA%A7)
- [获取上传临时凭证](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/media.html#%E8%8E%B7%E5%8F%96%E4%B8%8A%E4%BC%A0%E4%B8%B4%E6%97%B6%E5%87%AD%E8%AF%81)

# Event

## 媒体文件上传优先级上报

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** highest\_priority\_upload\_flighttask\_media

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| flight\_id | 任务 ID | text |  | 目前优先级最高的任务 ID |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"flight_id": "xxx"
	},
	"gateway": "xxx",
	"need_reply": 1,
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "highest_priority_upload_flighttask_media"
}
```

## 文件上传结果上报

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** file\_upload\_callback

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| module | 文件类型 | enum\_int | {"0":"媒体","2":"飞行记录","3":"进离场航线"} | 非必填 |
| file | 文件信息 | struct |  |  |
| »object\_key | 文件在对象存储桶的 Key | text |  |  |
| »path | 文件的业务路径 | text |  | `module` 为 2 时上报空字符串 |
| »name | 文件名称 | text |  |  |
| »cloud\_to\_cloud\_id | 云到云同步 ID | text |  | `module` 为 2 时上报空字符串 |
| »is\_support\_a\_to\_b | 是否支持 A→B 航线 | bool |  |  |
| »ext | 文件扩展内容 | struct |  | `module` 为 0、2 时上报，`module` 为 3 时不上报 |
| »»flight\_id | 任务 ID | text |  | `module` 为 0 时为拍摄该媒体对应的飞行任务 ID；`module` 为 2 时为该飞行记录关联的飞行任务 ID |
| »»drone\_model\_key | 飞行器产品枚举值 | text |  | 格式为 x-y-z。`module` 为 2 时上报空字符串 |
| »»payload\_model\_key | 负载产品枚举值 | text |  | 格式为 x-y-z。`module` 为 2 时上报空字符串 |
| »»is\_original | 是否为原图 | bool | {"0":"否","1":"是"} | `module` 为 2 时固定上报 `false` |
| »»media\_index | 媒体序号 | int | {"min":"0"} | `module` 为 2 时固定上报 `0` |
| »»fast\_reconstruction\_media\_type | 快速重建媒体类型 | enum\_int | {"0":"原图","1":"缩略图","2":"XMP"} |  |
| »»wayline\_id | 航线 UUID | text |  |  |
| »metadata | 媒体元数据 | struct |  | `module` 为 0、2 时上报，`module` 为 3 时不上报。`module` 为 2 时各字段均为占位值 |
| »»gimbal\_yaw\_degree | 云台偏航角 | float |  |  |
| »»absolute\_altitude | 拍摄绝对高度 | float |  | 单位为米 |
| »»relative\_altitude | 拍摄相对高度 | float |  | 单位为米 |
| »»created\_time | 媒体拍摄时间 | date | {"format":"iso8601"} |  |
| »»shoot\_position | 拍摄位置 | struct |  | `module` 为 2 时固定上报 `{"lat":0,"lng":0}` |
| »»»lat | 拍摄位置纬度 | float |  |  |
| »»»lng | 拍摄位置经度 | float |  |  |
| flight\_task | 飞行任务统计 | struct |  | `module` 为 0、2 时上报。`module` 为 2 时各字段均固定上报 `0` |
| »expected\_file\_count | 期望上传文件数 | int | {"min":"0"} | 本任务预期总共要上传的文件数，含尚未上传的 |
| »uploaded\_file\_count | 已上传文件数 | int | {"min":"0"} |  |
| »flight\_type | 飞行任务类型 | int |  |  |
| progress | 上传进度 | int | {"max":"100","min":"0"} |  |
| result | 本次上传结果码 | int |  | `0` 表示成功 |

**Example（媒体）:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"module": 0,
		"file": {
			"cloud_to_cloud_id": "DEFAULT",
			"ext": {
				"drone_model_key": "0-67-0",
				"flight_id": "xxx",
				"is_original": true,
				"media_index": 0,
				"payload_model_key": "0-67-0",
				"fast_reconstruction_media_type": 0,
				"wayline_id": "xxx"
			},
			"metadata": {
				"absolute_altitude": 56.311,
				"created_time": "2021-05-10T16:04:20+00:00",
				"gimbal_yaw_degree": -91.40,
				"relative_altitude": 41.124,
				"shoot_position": {
					"lat": 22.1,
					"lng": 122.5
				}
			},
			"name": "dog.jpeg",
			"object_key": "object_key",
			"path": "xxx"
		},
		"flight_task": {
			"expected_file_count": 10,
			"uploaded_file_count": 1,
			"flight_type": 0
		},
		"progress": 0,
		"result": 0
	},
	"gateway": "xxx",
	"method": "file_upload_callback",
	"need_reply": 1,
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655
}
```

**Example（进离场航线）:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"module": 3,
		"file": {
			"is_support_a_to_b": true,
			"name": "departure_wayline.kmz",
			"object_key": "object_key"
		},
		"result": 0
	},
	"gateway": "xxx",
	"method": "file_upload_callback",
	"need_reply": 1,
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655
}
```

# Service

## 调整上传的文件为最高优先级

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** upload\_flighttask\_media\_prioritize

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| flight\_id | 任务 ID | text |  | 需要最高优先级上传的任务 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"flight_id": "xxx"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "upload_flighttask_media_prioritize"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** upload\_flighttask\_media\_prioritize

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
	"method": "upload_flighttask_media_prioritize"
}
```

# Requests

## 获取上传临时凭证

**Topic:** thing/product/ _{gateway\_sn}_/requests

**Direction:** up

**Method:** storage\_config\_get

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| module | 模块枚举值 | enum\_int | {"0":"媒体","2":"飞行记录","3":"进离场航线"} |  |
| device\_sn | 设备序列号（SN） | text |  | 仅 `module` 为 2、3 时携带 |
| flight\_id | 任务 ID | text |  | 仅 `module` 为 2 时携带 |
| country\_code | 国家/地区代码 | text |  | 可选，仅 `module` 为 2 时携带 |
| sns\_to\_encrypted | 待加密序列号列表 | array | {"size": -, "item\_type": text} | 可选，仅 `module` 为 2 时携带 |

**Example（飞行记录，携带完整参数）:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"module": 2,
		"device_sn": "dock_sn",
		"flight_id": "xxx",
		"country_code": "CN",
		"sns_to_encrypted": [\
			"sn_a",\
			"sn_b"\
		]
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "storage_config_get"
}
```

**Example（媒体）:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"module": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "storage_config_get"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/requests\_reply

**Direction:** down

**Method:** storage\_config\_get

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| output | 输出 | struct |  | `result` 为 0 时必须携带 |
| »bucket | 对象存储桶名称 | text |  | 缺失会导致设备侧解析失败 |
| »credentials | 凭证信息 | struct |  |  |
| »»access\_key\_id | 访问密钥 ID | text |  |  |
| »»access\_key\_secret | 秘密访问密钥 | text |  |  |
| »»expire | 访问密钥过期时间 | int | {"step":"1","unit\_name":"秒 / s"} |  |
| »»security\_token | 会话凭证 | text |  |  |
| »endpoint | 对外服务的访问域名 | text |  |  |
| »provider | 云厂商枚举值 | enum\_string | {"ali":"阿里云","aws":"亚马逊云","minio":"minio"} | 设备按取值是否为 `ali` 选择客户端实现，其余取值统一按 S3 兼容协议处理 |
| »region | 数据中心所在的地域 | text |  | `provider` 为 `aws` 时必填，其余情况可选 |
| »object\_key\_prefix | 对象存储桶的 Key 的前缀 | text |  |  |
| »cloud\_to\_cloud\_id | 上传凭证标识 | text |  | 可选。飞行记录与进离场航线场景使用，设备在后续 `file_upload_callback` 中原样回填；媒体场景不读取该字段，改用下方的 `ext.cloud_to_cloud_configs` |
| »sn\_encrypted | 序列号加密映射 | struct |  | 请求携带 `sns_to_encrypted` 时必须返回，结构为 `{原始SN: 加密SN}`，与请求列表一一对应。缺失会导致设备侧解析失败 |
| »ext | 扩展信息 | struct |  | 仅媒体场景读取 |
| »»cloud\_to\_cloud\_configs | 多目的地凭证列表 | array | {"size": -, "item\_type": struct} | 每个元素是一份独立的凭证配置，字段与 `output` 中的 `bucket` / `credentials` / `endpoint` / `object_key_prefix` / `provider` / `region` / `cloud_to_cloud_id` 相同，用于按不同任务上传到不同目的地。数组中任一元素解析失败会导致整个 `ext` 解析失败 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"output": {
			"bucket": "bucket_name",
			"credentials": {
				"access_key_id": "access_key_id",
				"access_key_secret": "access_key_secret",
				"expire": 3600,
				"security_token": "security_token"
			},
			"endpoint": "https://oss-cn-hangzhou.aliyuncs.com",
			"object_key_prefix": "b4cfaae6-bd9d-4cd0-8472-63b608c3c581",
			"provider": "ali",
			"region": "hz",
			"cloud_to_cloud_id": "DEFAULT",
			"sn_encrypted": {
				"sn_a": "encrypted_sn_a",
				"sn_b": "encrypted_sn_b"
			}
		},
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "storage_config_get"
}
```

请问您的文档阅读体验如何？

- [媒体文件上传优先级上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/media.html#%E5%AA%92%E4%BD%93%E6%96%87%E4%BB%B6%E4%B8%8A%E4%BC%A0%E4%BC%98%E5%85%88%E7%BA%A7%E4%B8%8A%E6%8A%A5)
- [文件上传结果上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/media.html#%E6%96%87%E4%BB%B6%E4%B8%8A%E4%BC%A0%E7%BB%93%E6%9E%9C%E4%B8%8A%E6%8A%A5)
- [调整上传的文件为最高优先级](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/media.html#%E8%B0%83%E6%95%B4%E4%B8%8A%E4%BC%A0%E7%9A%84%E6%96%87%E4%BB%B6%E4%B8%BA%E6%9C%80%E9%AB%98%E4%BC%98%E5%85%88%E7%BA%A7)
- [获取上传临时凭证](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/media.html#%E8%8E%B7%E5%8F%96%E4%B8%8A%E4%BC%A0%E4%B8%B4%E6%97%B6%E5%87%AD%E8%AF%81)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了