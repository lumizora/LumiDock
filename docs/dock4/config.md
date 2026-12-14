# 配置更新

2026-10-26

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/20.dock/30.dock4/100.config.md)

- [获取配置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/config.html#%E8%8E%B7%E5%8F%96%E9%85%8D%E7%BD%AE)
- [设置 NTP 服务](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/config.html#%E8%AE%BE%E7%BD%AE-ntp-%E6%9C%8D%E5%8A%A1)

# Requests

## 获取配置

**Topic:** thing/product/ _{gateway\_sn}_/requests

**Direction:** up

**Method:** config

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| config\_type | 配置类型 | enum\_string | {"json":"json 格式"} |  |
| config\_scope | 配置范围 | enum\_string | {"product":"产品维度"} |  |

**Example:**

```json
{
	"bid": "42a19f36-5117-4520-bd13-fd61d818d52e",
	"data": {
		"config_scope": "product",
		"config_type": "json"
	},
	"gateway": "sn",
	"tid": "6a7bfe89-c386-4043-b600-b518e10096cc",
	"timestamp": 1667803298000,
	"method": "config"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/requests\_reply

**Direction:** down

**Method:** config

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| ntp\_server\_host | NTP 服务 Host | text | {"length":""} |  |
| app\_id | 在 [开发者网站open in new window](https://developer.dji.com/user/apps/#all) 创建的 App 的 ID | text | {"length":""} |  |
| app\_key | 在 [开发者网站open in new window](https://developer.dji.com/user/apps/#all) 创建的 App 的 Key | text | {"length":""} |  |
| app\_license | 在 [开发者网站open in new window](https://developer.dji.com/user/apps/#all) 创建的 App 的 License | text | {"length":""} |  |
| ntp\_server\_port | NTP 服务端口号 | int | {"max":"","min":"","step":"","unit\_name":null} | 若请求中没有本字段，NTP 默认端口号为 123 |

**Example:**

```json
{
	"bid": "42a19f36-5117-4520-bd13-fd61d818d52e",
	"data": {
		"app_id": "123456",
		"app_key": "app_key",
		"app_license": "app_license",
		"ntp_server_host": "host_url",
		"ntp_server_port": 456
	},
	"gateway": "sn",
	"tid": "6a7bfe89-c386-4043-b600-b518e10096cc",
	"timestamp": 1667803298000,
	"method": "config"
}
```

# Service

## 设置 NTP 服务

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** set\_ntp\_conf

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| ntp\_mode | NTP 模式 | enum\_string | {"DEFAULT":"默认","CUSTOM":"自定义"} |  |
| ntp\_server | NTP 服务器 | text |  | `ntp_mode` 为 `CUSTOM` 时填写，取值为 NTP 服务器的 IP 地址或域名；`ntp_mode` 为 `DEFAULT` 时无需填写 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"ntp_mode": "CUSTOM",
		"ntp_server": "192.168.1.1"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "set_ntp_conf"
}
```

请问您的文档阅读体验如何？

- [获取配置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/config.html#%E8%8E%B7%E5%8F%96%E9%85%8D%E7%BD%AE)
- [设置 NTP 服务](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/config.html#%E8%AE%BE%E7%BD%AE-ntp-%E6%9C%8D%E5%8A%A1)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了