# 远程调试

2026-10-13

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/30.ground-station/00.o4/12.cmd.md)

- [一键标定结果](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E4%B8%80%E9%94%AE%E6%A0%87%E5%AE%9A%E7%BB%93%E6%9E%9C)
- [地面站存储格式化进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%9C%B0%E9%9D%A2%E7%AB%99%E5%AD%98%E5%82%A8%E6%A0%BC%E5%BC%8F%E5%8C%96%E8%BF%9B%E5%BA%A6)
- [飞行器数据格式化进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E9%A3%9E%E8%A1%8C%E5%99%A8%E6%95%B0%E6%8D%AE%E6%A0%BC%E5%BC%8F%E5%8C%96%E8%BF%9B%E5%BA%A6)
- [eSIM 激活进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#esim-%E6%BF%80%E6%B4%BB%E8%BF%9B%E5%BA%A6)
- [eSIM 的运营商切换进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#esim-%E7%9A%84%E8%BF%90%E8%90%A5%E5%95%86%E5%88%87%E6%8D%A2%E8%BF%9B%E5%BA%A6)
- [基站重启进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%9F%BA%E7%AB%99%E9%87%8D%E5%90%AF%E8%BF%9B%E5%BA%A6)
- [调试模式开启](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E8%B0%83%E8%AF%95%E6%A8%A1%E5%BC%8F%E5%BC%80%E5%90%AF)
- [调试模式关闭](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E8%B0%83%E8%AF%95%E6%A8%A1%E5%BC%8F%E5%85%B3%E9%97%AD)
- [一键标定](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E4%B8%80%E9%94%AE%E6%A0%87%E5%AE%9A)
- [低功耗开关](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E4%BD%8E%E5%8A%9F%E8%80%97%E5%BC%80%E5%85%B3)
- [增强图传开关](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A2%9E%E5%BC%BA%E5%9B%BE%E4%BC%A0%E5%BC%80%E5%85%B3)
- [eSIM 和 SIM 切换](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#esim-%E5%92%8C-sim-%E5%88%87%E6%8D%A2)
- [eSIM 的运营商切换](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#esim-%E7%9A%84%E8%BF%90%E8%90%A5%E5%95%86%E5%88%87%E6%8D%A2)
- [eSIM 激活](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#esim-%E6%BF%80%E6%B4%BB)
- [基站重启](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%9F%BA%E7%AB%99%E9%87%8D%E5%90%AF)
- [地面站存储格式化](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%9C%B0%E9%9D%A2%E7%AB%99%E5%AD%98%E5%82%A8%E6%A0%BC%E5%BC%8F%E5%8C%96)
- [外设直播开启](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E7%9B%B4%E6%92%AD%E5%BC%80%E5%90%AF)
- [外设直播相机切换](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E7%9B%B4%E6%92%AD%E7%9B%B8%E6%9C%BA%E5%88%87%E6%8D%A2)
- [外设直播镜头切换](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E7%9B%B4%E6%92%AD%E9%95%9C%E5%A4%B4%E5%88%87%E6%8D%A2)
- [外设直播画质设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E7%9B%B4%E6%92%AD%E7%94%BB%E8%B4%A8%E8%AE%BE%E7%BD%AE)
- [外设直播停止](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E7%9B%B4%E6%92%AD%E5%81%9C%E6%AD%A2)
- [外设云台控制—瞄准（双击 AIM）](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E4%BA%91%E5%8F%B0%E6%8E%A7%E5%88%B6%E2%80%94%E7%9E%84%E5%87%86-%E5%8F%8C%E5%87%BB-aim)
- [外设云台控制—看向指定点（Look At）](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E4%BA%91%E5%8F%B0%E6%8E%A7%E5%88%B6%E2%80%94%E7%9C%8B%E5%90%91%E6%8C%87%E5%AE%9A%E7%82%B9-look-at)
- [外设云台控制—框选变焦](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E4%BA%91%E5%8F%B0%E6%8E%A7%E5%88%B6%E2%80%94%E6%A1%86%E9%80%89%E5%8F%98%E7%84%A6)
- [外设拍照 / 录像模式切换](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E6%8B%8D%E7%85%A7-%E5%BD%95%E5%83%8F%E6%A8%A1%E5%BC%8F%E5%88%87%E6%8D%A2)
- [外设拍照](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E6%8B%8D%E7%85%A7)
- [外设停止拍照](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E5%81%9C%E6%AD%A2%E6%8B%8D%E7%85%A7)
- [外设拍照进度上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E6%8B%8D%E7%85%A7%E8%BF%9B%E5%BA%A6%E4%B8%8A%E6%8A%A5)
- [外设开始录像](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E5%BC%80%E5%A7%8B%E5%BD%95%E5%83%8F)
- [外设停止录像](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E5%81%9C%E6%AD%A2%E5%BD%95%E5%83%8F)
- [外设画面分屏](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E7%94%BB%E9%9D%A2%E5%88%86%E5%B1%8F)
- [外设画面拖动](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E7%94%BB%E9%9D%A2%E6%8B%96%E5%8A%A8)

**注意：** 对飞行器的调试（开机 / 关机、电池运行模式 / 电池保养状态切换、补光灯等）下发 SN 为飞行器 SN，请参考对应机型的飞行器上云 API 文档。

# Event

## 一键标定结果

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** rtk\_calibration

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| output | 输出 | struct |  | 标定执行输出信息 |
| »ext | 附加信息 | struct |  | 附加信息 |
| »»devices | 标定设备集合 | array |  | 标定设备结果列表 |
| »»»sn | 设备序列号 | string |  | 设备序列号（SN） |
| »»»type | 标定类型 | int | {"1":"手动标定"} | 标定类型 |
| »»»module | 模块 | string | {"3":"机场","6":"中继"} | 设备所属模块 |
| »»»result | 结果码 | int |  | 标定结果码（0 表示成功，非 0 表示错误） |
| »»»status | 设备状态 | string | {"canceled":"取消或终止","failed":"失败","in\_progress":"执行中","ok":"执行成功","paused":"暂停","rejected":"拒绝","sent":"已下发","timeout":"超时"} | 设备标定状态 |
| »»version | 标定版本 | int |  | 标定版本号 |
| »progress | 进度 | struct |  | 标定整体进度，设备仅在有结果时推送 |
| »»percent | 进度百分比 | int | {"max":"100","min":"0","step":"1","unit\_name":"百分比 / %"} | 仅含两个值，ok 时为 100，failed 时为 0 |
| »»current\_step | 当前步骤 | int |  | 固定值 1 |
| »status | 任务状态 | enum\_string | {"failed":"失败","ok":"执行成功"} | 所有设备都标定成功时返回 ok，任一设备失败返回 failed |
| result | 返回码 | int |  | 固定为 0，具体标定设备的错误码到标定结果列表中查看 |

## 地面站存储格式化进度

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** device\_format

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| output | 输出 | struct |  |  |
| »status | 任务状态 | enum\_string | {"canceled":"取消或终止","failed":"失败","in\_progress":"执行中","ok":"执行成功","paused":"暂停","rejected":"拒绝","sent":"已下发","timeout":"超时"} |  |
| »progress | 进度 | struct |  |  |
| »»percent | 进度百分比 | int | {"max":"100","min":"0","step":"1","unit\_name":"百分比 / %"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"output": {
			"progress": { "percent": 80 },
			"status": "in_progress"
		},
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "device_format"
}
```

## 飞行器数据格式化进度

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** drone\_format

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| output | 输出 | struct |  |  |
| »status | 任务状态 | enum\_string | {"canceled":"取消或终止","failed":"失败","in\_progress":"执行中","ok":"执行成功","paused":"暂停","rejected":"拒绝","sent":"已下发","timeout":"超时"} |  |
| »progress | 进度 | struct |  |  |
| »»percent | 进度百分比 | int | {"max":"100","min":"0","step":"1","unit\_name":"百分比 / %"} |  |

## eSIM 激活进度

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** esim\_activate

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  |  |
| output | 输出 | struct |  |  |
| »status | 任务状态 | enum\_string | {"canceled":"取消或终止","failed":"失败","in\_progress":"执行中","ok":"执行成功","paused":"暂停","rejected":"拒绝","sent":"已下发","timeout":"超时"} |  |
| »progress | 进度 | struct |  |  |
| »»percent | 进度百分比 | int | {"max":"100","min":"0","step":"1","unit\_name":"百分比 / %"} |  |

## eSIM 的运营商切换进度

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** esim\_operator\_switch

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  |  |
| output | 输出 | struct |  |  |
| »status | 任务状态 | enum\_string | {"canceled":"取消或终止","failed":"失败","in\_progress":"执行中","ok":"执行成功","paused":"暂停","rejected":"拒绝","sent":"已下发","timeout":"超时"} |  |
| »progress | 进度 | struct |  |  |
| »»percent | 进度百分比 | int | {"max":"100","min":"0","step":"1","unit\_name":"百分比 / %"} |  |

## 基站重启进度

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** device\_reboot

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| output | 输出 | struct |  |  |
| »status | 任务状态 | enum\_string | {"canceled":"取消或终止","failed":"失败","in\_progress":"执行中","ok":"执行成功","paused":"暂停","rejected":"拒绝","sent":"已下发","timeout":"超时"} |  |
| »progress | 进度 | struct |  |  |
| »»percent | 进度百分比 | int | {"max":"100","min":"0","step":"1","unit\_name":"百分比 / %"} |  |
| »»step\_key | 当前步骤 | enum\_string | {"get\_bid":"获取bid","check\_ac\_input\_state":"检查市电供电状态","upgrading\_prevent\_reboot":"检查工作模式是否在升级","check\_work\_mode":"检查工作模式是否远程调试","check\_task\_state":"检查调试模式任务互斥状态","write\_reboot\_param\_file":"写入重启标志位"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"output": {
			"progress": {
				"percent": 20,
				"step_key": "write_reboot_param_file"
			},
			"status": "in_progress"
		},
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "device_reboot"
}
```

# Service

## 调试模式开启

**注意：** 远程调试类命令需先开启调试模式后再下发。

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** debug\_mode\_open

**Data:** null

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** debug\_mode\_open

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| output | 输出 | struct |  |  |
| »status | 任务状态 | enum\_string | {"canceled":"取消或终止","failed":"失败","in\_progress":"执行中","ok":"执行成功","paused":"暂停","rejected":"拒绝","sent":"已下发","timeout":"超时"} |  |

## 调试模式关闭

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** debug\_mode\_close

**Data:** null

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** debug\_mode\_close

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| output | 输出 | struct |  |  |
| »status | 任务状态 | enum\_string | {"canceled":"取消或终止","failed":"失败","in\_progress":"执行中","ok":"执行成功","paused":"暂停","rejected":"拒绝","sent":"已下发","timeout":"超时"} |  |

## 一键标定

**注意：** 标定进度与结果通过《一键标定结果》（`rtk_calibration` events）上报。

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** rtk\_calibration

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| devices | 标定设备集合 | array | {"size":"-","item\_type":"struct"} |  |
| »sn | 设备序列号（SN） | text | {"length":"10240"} |  |
| »type | 标定类型 | enum\_int | {"1":"手动标定"} |  |
| »module | 模块枚举值 | enum\_string | {"3":"机场","6":"中继"} |  |
| »data | 标定数据 | struct |  |  |
| »»longitude | 经度 | double | {"max":"180","min":"-180"} |  |
| »»latitude | 纬度 | double | {"max":"90","min":"-90"} |  |
| »»height | 高度 | double |  | 椭球高 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "rtk_calibration",
	"data": {
		"devices": [\
			{\
				"sn": "string",\
				"type": 1,\
				"module": "3",\
				"data": {\
					"height": 60.285194396972656,\
					"latitude": 22.755022128112614,\
					"longitude": 114.89828051067889\
				}\
			}\
		]
	}
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** rtk\_calibration

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| output | 输出 | struct |  |  |
| »status | 任务状态 | enum\_string | {"canceled":"取消或终止","failed":"失败","in\_progress":"执行中","ok":"执行成功","paused":"暂停","rejected":"拒绝","sent":"已下发","timeout":"超时"} |  |

## 低功耗开关

开启低功耗模式后，设备在空闲时自动进入 / 退出低功耗，用户无感知；设备在执行任务（一键起飞、远程调试、升级等）时会自动退出低功耗，因涉及重新上电、启动约 5~10s 会有明显感知，故提供本开关供用户在空闲时自行开启 / 关闭。开关状态与是否处于低功耗通过 osd 的 `low_power_switch_state` 与 `mode_code`（6 低功耗）上报。

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** low\_power\_switch

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| action | 低功耗开关 | enum\_int | {"0":"关闭","1":"打开"} | 0 关闭低功耗，1 打开低功耗 |

**Example:**

```json
{
	"bid": "e7aaf877-3628-41a5-bb87-bc82588d84c4",
	"tid": "ed1d62c5-f0ae-47d8-8494-2bf34aefa135",
	"timestamp": 1753326819034,
	"method": "low_power_switch",
	"data": {
		"action": 0
	}
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** low\_power\_switch

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| output | 输出 | struct |  |  |
| »status | 任务状态 | text |  | 执行状态，如 "ok" |

**Example:**

```json
{
	"bid": "e7aaf877-3628-41a5-bb87-bc82588d84c4",
	"tid": "ed1d62c5-f0ae-47d8-8494-2bf34aefa135",
	"timestamp": 1753298018149,
	"method": "low_power_switch",
	"data": {
		"result": 0,
		"output": {
			"status": "ok"
		}
	}
}
```

## 增强图传开关

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** sdr\_workmode\_switch

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| link\_workmode | 图传模式 | enum\_int | {"0":"仅使用 SDR","1":"4G 增强模式"} | 在 4G 增强模式下，SDR 与 4G 会同时使用 |

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** sdr\_workmode\_switch

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

## eSIM 和 SIM 切换

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** sim\_slot\_switch

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| imei | dongle imei | text |  | 标识要操作的 Dongle |
| device\_type | 目标设备类型 | enum\_string | {"dock":"设置机场 Dongle","drone":"设置飞行器 Dongle"} | 标识要操作的目标设备 |
| sim\_slot | 切换的目标卡槽 | enum\_int | {"1":"实体 SIM 卡","2":"eSIM"} | 在使用实体 SIM 卡和使用 eSIM 之间切换 |

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** sim\_slot\_switch

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  |  |

## eSIM 的运营商切换

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** esim\_operator\_switch

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| imei | dongle imei | text |  | 标识要操作的 Dongle |
| device\_type | 目标设备类型 | enum\_string | {"dock":"设置机场 Dongle","drone":"设置飞行器 Dongle"} | 标识要操作的目标设备 |
| esim\_operator | 切换的目标运营商 | enum\_int | {"1":"移动","2":"联通","3":"电信"} |  |

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** esim\_operator\_switch

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  |  |

## eSIM 激活

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** esim\_activate

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| imei | dongle imei | text |  | 标识要操作的 Dongle |
| device\_type | 目标设备类型 | enum\_string | {"dock":"设置机场 Dongle","drone":"设置飞行器 Dongle"} | 标识要操作的目标设备 |

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** esim\_activate

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  |  |
| output | 输出 | struct |  |  |
| »status | 任务状态 | enum\_string | {"canceled":"取消或终止","failed":"失败","in\_progress":"执行中","ok":"执行成功","paused":"暂停","rejected":"拒绝","sent":"已下发","timeout":"超时"} |  |

## 基站重启

**注意：** 重启进度通过《基站重启进度》（`device_reboot` events）上报。

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** device\_reboot

**Data:** null

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** device\_reboot

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| output | 输出 | struct |  |  |
| »status | 任务状态 | enum\_string | {"canceled":"取消或终止","failed":"失败","in\_progress":"执行中","ok":"执行成功","paused":"暂停","rejected":"拒绝","sent":"已下发","timeout":"超时"} |  |

## 地面站存储格式化

**注意：** 格式化进度通过《地面站存储格式化进度》（`device_format` events）上报。

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** device\_format

**Data:** null

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** device\_format

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| output | 输出 | struct |  |  |
| »status | 任务状态 | enum\_string | {"canceled":"取消或终止","failed":"失败","in\_progress":"执行中","ok":"执行成功","paused":"暂停","rejected":"拒绝","sent":"已下发","timeout":"超时"} |  |

# 摄像头外设远程调试

## 外设直播开启

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** live\_start\_push

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| url\_type | 直播协议类型 | enum\_int | {"0":"声网 Agora","1":"RTMP","3":"GB28181","4":"WebRTC"} | WebRTC 只支持 WHIP 协议的信令交互 |
| url | 直播参数 | text | {"length":""} | RTMP：（rtmp://xxxxxxx，示例：rtmp://192.168.1.1:8080/live），GB28181：（serverIP&serverPort&serverID&agentID&agentPassword&localPort&channel，示例： serverIP=192.168.1.1&serverPort=8080&serverID=34000000000000000000&agentID=300000000010000000000&agentPassword=0000000&localPort=7060&channel=340000000000000000000），WebRTC：（示例：http://192.168.1.1:8080/rtc/v1/whip/?app=live&stream=livestream） |
| video\_id | 直播视频流的 ID | text | {"length":""} | 某路在推视频码流的标识符，格式为 _{sn}/{camera\_index}/{video\_index}_ |
| video\_quality | 直播质量 | enum\_int | {"0":"自适应","1":"流畅","2":"标清","3":"高清","4":"超清"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"url": "rtmp://192.168.1.1:8080/live",
		"url_type": 1,
		"video_id": "8UUXXXXXXXXXXX/39-0-7/normal-0",
		"video_quality": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "live_start_push"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** live\_start\_push

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

## 外设直播相机切换

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** live\_camera\_change

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| video\_id | 直播视频流的 ID | text | {"length":""} | 格式为 _{sn}/{camera\_index}/{video\_index}_ |
| camera\_position | 相机位置 | enum\_int | {"0":"舱内","1":"舱外"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"camera_position": 0,
		"video_id": "1ZNDH1D0010098/165-0-7/normal-0"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "live_camera_change"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** live\_camera\_change

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

## 外设直播镜头切换

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** live\_lens\_change

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| video\_type | 直播视频流镜头类型 | enum\_string | {"ir":"红外","normal":"默认","wide":"广角","zoom":"变焦"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": { "video_type": "zoom" },
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "live_lens_change"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** live\_lens\_change

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

## 外设直播画质设置

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** live\_set\_quality

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| video\_id | 直播视频流的 ID | text |  | 格式为 _{sn}/{camera\_index}/{video\_index}_ |
| video\_quality | 直播质量 | enum\_int | {"0":"自适应","1":"流畅","2":"标清","3":"高清","4":"超清"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"video_id": "8UUXXXXXXXXXXX/39-0-7/normal-0",
		"video_quality": 4
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "live_set_quality"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** live\_set\_quality

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

## 外设直播停止

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** live\_stop\_push

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| video\_id | 直播视频流的 ID | text |  | 格式为 _{sn}/{camera\_index}/{video\_index}_ |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": { "video_id": "8UUXXXXXXXXXXX/42-0-0/zoom-0" },
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "live_stop_push"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** live\_stop\_push

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

## 外设云台控制—瞄准（双击 AIM）

在相机镜头视野范围内，双击镜头中的目标点，该目标点将成为镜头视野中心。

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_aim

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 格式为 _{type-subtype-gimbalindex}_，参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| camera\_type | 相机类型 | enum\_string | {"ir":"红外","wide":"广角","zoom":"变焦"} |  |
| locked | 机头和云台的相对关系是否锁定 | bool | {"false":"仅云台转，机身不转","true":"锁定机头，云台和机身一起转"} |  |
| x | 目标坐标 x | double | {"max":"1","min":"0"} | 以镜头左上角为坐标中心，水平方向为 x |
| y | 目标坐标 y | double | {"max":"1","min":"0"} | 以镜头左上角为坐标中心，竖直方向为 y |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"camera_type": "zoom",
		"locked": true,
		"payload_index": "39-0-7",
		"x": 0.5,
		"y": 0.5
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_aim"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_aim

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

## 外设云台控制—看向指定点（Look At）

飞行器 / 云台从当前朝向转向指定经纬高度的点。

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_look\_at

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 格式为 _{type-subtype-gimbalindex}_ |
| locked | 机头和云台的相对关系是否锁定 | bool | {"false":"仅云台转，机身不转","true":"锁定机头，云台和机身一起转"} |  |
| latitude | 目标点纬度 | double | {"max":"90","min":"-90"} | 南纬为负，北纬为正，精度到小数点后 6 位 |
| longitude | 目标点经度 | double | {"max":"180","min":"-180"} | 东经为正，西经为负，精度到小数点后 6 位 |
| height | 目标点高度 | float | {"max":"10000","min":"2","step":"0.1","unit\_name":"米 / m"} | 椭球高 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"height": 100,
		"latitude": 12.23,
		"locked": true,
		"longitude": 12.23,
		"payload_index": "39-0-7"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_look_at"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_look\_at

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

## 外设云台控制—框选变焦

在相机镜头视野范围内框选目标区域，画面将自动切换并变焦 \+ 转云台。

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_frame\_zoom

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 格式为 _{type-subtype-gimbalindex}_ |
| camera\_type | 相机类型 | enum\_string | {"ir":"红外","wide":"广角","zoom":"变焦"} |  |
| locked | 机头和云台的相对关系是否锁定 | bool | {"0":"仅云台转，机身不转","1":"锁定机头，云台和机身一起转"} |  |
| x | 目标框左上角点坐标 x | float | {"max":"1","min":"0","step":"0.000001"} |  |
| y | 目标框左上角点坐标 y | float | {"max":"1","min":"0","step":"0.000001"} |  |
| width | 目标框宽度 | float | {"max":"1","min":"0","step":"0.000001"} |  |
| height | 目标框高度 | float | {"max":"1","min":"0","step":"0.000001"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"camera_type": "zoom",
		"height": 0.2,
		"locked": true,
		"payload_index": "39-0-7",
		"width": 0.2,
		"x": 0.5,
		"y": 0.5
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_frame_zoom"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_frame\_zoom

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

## 外设拍照 / 录像模式切换

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_mode\_switch

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 格式为 _{type-subtype-gimbalindex}_ |
| camera\_mode | 相机模式 | enum\_int | {"0":"拍照","1":"录像","2":"智能低光","3":"全景拍照"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": { "camera_mode": 0, "payload_index": "39-0-7" },
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_mode_switch"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_mode\_switch

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

## 外设拍照

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_photo\_take

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 格式为 _{type-subtype-gimbalindex}_ |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": { "payload_index": "39-0-7" },
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_photo_take"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_photo\_take

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| output | 输出 | struct |  |  |
| »status | 任务状态 | enum\_string | {"in\_progress":"执行中"} | 全景拍照等持续性拍照时上报，表示后续会有持续进度事件，详见 `camera_photo_take_progress` |

## 外设停止拍照

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_photo\_stop

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 格式为 _{type-subtype-gimbalindex}_ |

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_photo\_stop

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

## 外设拍照进度上报

当拍照行为需持续进行时（目前仅全景拍照模式）通过该事件上报进度。

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** camera\_photo\_take\_progress

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| output | 输出 | struct |  |  |
| »status | 拍照状态 | enum\_string | {"fail":"失败","in\_progress":"执行中","ok":"完成"} |  |
| »progress | 进度 | struct |  |  |
| »»current\_step | 执行步骤 | enum\_int | {"3000":"全景图拍摄未开始或已结束","3002":"全景图正在拍摄","3005":"全景图合成中"} |  |
| »»percent | 进度值 | int | {"max":"100","min":"0","step":"1"} |  |
| »ext | 扩展内容 | struct |  |  |
| »»camera\_mode | 当前相机模式 | enum\_int | {"3":"全景拍照"} |  |
| result | 返回码 | int |  | 非 0 代表错误 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"output": {
			"ext": { "camera_mode": 3 },
			"progress": { "current_step": 3005, "percent": 100 },
			"status": "ok"
		},
		"result": 0
	},
	"need_reply": 1,
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_photo_take_progress"
}
```

## 外设开始录像

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_recording\_start

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 格式为 _{type-subtype-gimbalindex}_ |

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_recording\_start

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

## 外设停止录像

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_recording\_stop

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 格式为 _{type-subtype-gimbalindex}_ |

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_recording\_stop

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

## 外设画面分屏

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_screen\_split

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 格式为 _{type-subtype-gimbalindex}_ |
| enable | 是否使能分屏 | bool |  | 开启或关闭分屏 |

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_screen\_split

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

## 外设画面拖动

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_screen\_drag

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 格式为 _{type-subtype-gimbalindex}_ |
| locked | 机头和云台的相对关系是否锁定 | bool | {"false":"仅云台转，机身不转","true":"锁定机头，云台和机身一起转"} |  |
| pitch\_speed | 云台 pitch 速度 | double | {"unit\_name":"度每秒 / degree/s"} |  |
| yaw\_speed | 云台 yaw 速度 | double | {"unit\_name":"度每秒 / degree/s"} | 仅不锁机头时才生效 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"locked": true,
		"payload_index": "39-0-7",
		"pitch_speed": 0.1,
		"yaw_speed": 0.1
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_screen_drag"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_screen\_drag

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

**注意：** 直播录制当前版本暂不开放。

请问您的文档阅读体验如何？

- [一键标定结果](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E4%B8%80%E9%94%AE%E6%A0%87%E5%AE%9A%E7%BB%93%E6%9E%9C)
- [地面站存储格式化进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%9C%B0%E9%9D%A2%E7%AB%99%E5%AD%98%E5%82%A8%E6%A0%BC%E5%BC%8F%E5%8C%96%E8%BF%9B%E5%BA%A6)
- [飞行器数据格式化进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E9%A3%9E%E8%A1%8C%E5%99%A8%E6%95%B0%E6%8D%AE%E6%A0%BC%E5%BC%8F%E5%8C%96%E8%BF%9B%E5%BA%A6)
- [eSIM 激活进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#esim-%E6%BF%80%E6%B4%BB%E8%BF%9B%E5%BA%A6)
- [eSIM 的运营商切换进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#esim-%E7%9A%84%E8%BF%90%E8%90%A5%E5%95%86%E5%88%87%E6%8D%A2%E8%BF%9B%E5%BA%A6)
- [基站重启进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%9F%BA%E7%AB%99%E9%87%8D%E5%90%AF%E8%BF%9B%E5%BA%A6)
- [调试模式开启](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E8%B0%83%E8%AF%95%E6%A8%A1%E5%BC%8F%E5%BC%80%E5%90%AF)
- [调试模式关闭](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E8%B0%83%E8%AF%95%E6%A8%A1%E5%BC%8F%E5%85%B3%E9%97%AD)
- [一键标定](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E4%B8%80%E9%94%AE%E6%A0%87%E5%AE%9A)
- [低功耗开关](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E4%BD%8E%E5%8A%9F%E8%80%97%E5%BC%80%E5%85%B3)
- [增强图传开关](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A2%9E%E5%BC%BA%E5%9B%BE%E4%BC%A0%E5%BC%80%E5%85%B3)
- [eSIM 和 SIM 切换](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#esim-%E5%92%8C-sim-%E5%88%87%E6%8D%A2)
- [eSIM 的运营商切换](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#esim-%E7%9A%84%E8%BF%90%E8%90%A5%E5%95%86%E5%88%87%E6%8D%A2)
- [eSIM 激活](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#esim-%E6%BF%80%E6%B4%BB)
- [基站重启](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%9F%BA%E7%AB%99%E9%87%8D%E5%90%AF)
- [地面站存储格式化](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%9C%B0%E9%9D%A2%E7%AB%99%E5%AD%98%E5%82%A8%E6%A0%BC%E5%BC%8F%E5%8C%96)
- [外设直播开启](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E7%9B%B4%E6%92%AD%E5%BC%80%E5%90%AF)
- [外设直播相机切换](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E7%9B%B4%E6%92%AD%E7%9B%B8%E6%9C%BA%E5%88%87%E6%8D%A2)
- [外设直播镜头切换](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E7%9B%B4%E6%92%AD%E9%95%9C%E5%A4%B4%E5%88%87%E6%8D%A2)
- [外设直播画质设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E7%9B%B4%E6%92%AD%E7%94%BB%E8%B4%A8%E8%AE%BE%E7%BD%AE)
- [外设直播停止](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E7%9B%B4%E6%92%AD%E5%81%9C%E6%AD%A2)
- [外设云台控制—瞄准（双击 AIM）](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E4%BA%91%E5%8F%B0%E6%8E%A7%E5%88%B6%E2%80%94%E7%9E%84%E5%87%86-%E5%8F%8C%E5%87%BB-aim)
- [外设云台控制—看向指定点（Look At）](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E4%BA%91%E5%8F%B0%E6%8E%A7%E5%88%B6%E2%80%94%E7%9C%8B%E5%90%91%E6%8C%87%E5%AE%9A%E7%82%B9-look-at)
- [外设云台控制—框选变焦](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E4%BA%91%E5%8F%B0%E6%8E%A7%E5%88%B6%E2%80%94%E6%A1%86%E9%80%89%E5%8F%98%E7%84%A6)
- [外设拍照 / 录像模式切换](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E6%8B%8D%E7%85%A7-%E5%BD%95%E5%83%8F%E6%A8%A1%E5%BC%8F%E5%88%87%E6%8D%A2)
- [外设拍照](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E6%8B%8D%E7%85%A7)
- [外设停止拍照](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E5%81%9C%E6%AD%A2%E6%8B%8D%E7%85%A7)
- [外设拍照进度上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E6%8B%8D%E7%85%A7%E8%BF%9B%E5%BA%A6%E4%B8%8A%E6%8A%A5)
- [外设开始录像](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E5%BC%80%E5%A7%8B%E5%BD%95%E5%83%8F)
- [外设停止录像](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E5%81%9C%E6%AD%A2%E5%BD%95%E5%83%8F)
- [外设画面分屏](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E7%94%BB%E9%9D%A2%E5%88%86%E5%B1%8F)
- [外设画面拖动](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/cmd.html#%E5%A4%96%E8%AE%BE%E7%94%BB%E9%9D%A2%E6%8B%96%E5%8A%A8)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了