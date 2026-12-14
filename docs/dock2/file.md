# 媒体管理

2026-03-19
2.3 分
9 用户已评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/20.dock/10.dock2/40.file.md)

- [媒体文件上传优先级上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock2/file.html#%E5%AA%92%E4%BD%93%E6%96%87%E4%BB%B6%E4%B8%8A%E4%BC%A0%E4%BC%98%E5%85%88%E7%BA%A7%E4%B8%8A%E6%8A%A5)
- [媒体文件上传结果上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock2/file.html#%E5%AA%92%E4%BD%93%E6%96%87%E4%BB%B6%E4%B8%8A%E4%BC%A0%E7%BB%93%E6%9E%9C%E4%B8%8A%E6%8A%A5)
- [调整上传的文件为最高优先级](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock2/file.html#%E8%B0%83%E6%95%B4%E4%B8%8A%E4%BC%A0%E7%9A%84%E6%96%87%E4%BB%B6%E4%B8%BA%E6%9C%80%E9%AB%98%E4%BC%98%E5%85%88%E7%BA%A7)
- [获取上传临时凭证](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock2/file.html#%E8%8E%B7%E5%8F%96%E4%B8%8A%E4%BC%A0%E4%B8%B4%E6%97%B6%E5%87%AD%E8%AF%81)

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

## 媒体文件上传结果上报

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** file\_upload\_callback

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| file | 文件信息 | struct |  |  |
| »object\_key | 文件在对象存储桶的 Key | text |  |  |
| »path | 文件的业务路径 | text |  |  |
| »name | 文件名称 | text |  |  |
| »ext | 文件扩展内容 | struct |  |  |
| »»flight\_id | 任务 ID | text |  |  |
| »»drone\_model\_key | 飞行器产品枚举值 | text |  |  |
| »»payload\_model\_key | 负载产品枚举值 | text |  |  |
| »»is\_original | 是否为原图 | bool | {"0":"否","1":"是"} |  |
| »metadata | 媒体元数据 | struct |  |  |
| »»gimbal\_yaw\_degree | 云台偏航角 | float |  |  |
| »»absolute\_altitude | 拍摄绝对高度 | float |  |  |
| »»relative\_altitude | 拍摄相对高度 | float |  |  |
| »»create\_time | 媒体拍摄时间 | date | {"format":"iso8601"} |  |
| »»shoot\_position | 拍摄位置 | struct |  |  |
| »»»lat | 拍摄位置纬度 | float |  |  |
| »»»lng | 拍摄位置经度 | float |  |  |

**Example:**

```json
{
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "data": {
        "file": {
            "cloud_to_cloud_id": "DEFAULT",
            "ext": {
                "drone_model_key": "0-67-0",
                "flight_id": "xxx",
                "is_original": true,
                "payload_model_key": "0-67-0"
            },
            "metadata": {
                "absolute_altitude": 56.311,
                "create_time": "2021-05-10 16:04:20",
                "gimbal_yaw_degree": "-91.40",
                "relative_altitude": 41.124,
                "shoot_position": {
                    "lat": 22.1,
                    "lng": 122.5
                }
            },
            "name": "dog.jpeg",
            "object_key": "object_key",
            "path": "xxx"
        }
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
| module | 模块枚举值 | enum\_int | {"0":"媒体"} |  |

**Example:**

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
| output | 输出 | struct |  |  |
| »bucket | 对象存储桶名称 | text |  |  |
| »credentials | 凭证信息 | struct |  |  |
| »»access\_key\_id | 访问密钥 ID | text |  |  |
| »»access\_key\_secret | 秘密访问密钥 | text |  |  |
| »»expire | 访问密钥过期时间 | int | {"step":"1","unit\_name":"秒 / s"} |  |
| »»security\_token | 会话凭证 | text |  |  |
| »endpoint | 对外服务的访问域名 | text |  |  |
| »provider | 云厂商枚举值 | enum\_string | {"ali":"阿里云","aws":"亚马逊云","minio":"minio"} |  |
| »region | 数据中心所在的地域 | text |  |  |
| »object\_key\_prefix | 对象存储桶的 Key 的前缀 | text |  |  |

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
			"region": "hz"
		},
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "storage_config_get"
}
```

请问您的文档阅读体验如何？

- [媒体文件上传优先级上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock2/file.html#%E5%AA%92%E4%BD%93%E6%96%87%E4%BB%B6%E4%B8%8A%E4%BC%A0%E4%BC%98%E5%85%88%E7%BA%A7%E4%B8%8A%E6%8A%A5)
- [媒体文件上传结果上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock2/file.html#%E5%AA%92%E4%BD%93%E6%96%87%E4%BB%B6%E4%B8%8A%E4%BC%A0%E7%BB%93%E6%9E%9C%E4%B8%8A%E6%8A%A5)
- [调整上传的文件为最高优先级](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock2/file.html#%E8%B0%83%E6%95%B4%E4%B8%8A%E4%BC%A0%E7%9A%84%E6%96%87%E4%BB%B6%E4%B8%BA%E6%9C%80%E9%AB%98%E4%BC%98%E5%85%88%E7%BA%A7)
- [获取上传临时凭证](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock2/file.html#%E8%8E%B7%E5%8F%96%E4%B8%8A%E4%BC%A0%E4%B8%B4%E6%97%B6%E5%87%AD%E8%AF%81)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了