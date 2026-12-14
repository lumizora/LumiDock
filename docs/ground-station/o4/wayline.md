# 航线管理

2026-12-09

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/30.ground-station/00.o4/80.wayline.md)

- [上报航线任务进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E4%B8%8A%E6%8A%A5%E8%88%AA%E7%BA%BF%E4%BB%BB%E5%8A%A1%E8%BF%9B%E5%BA%A6)
- [任务就绪通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E4%BB%BB%E5%8A%A1%E5%B0%B1%E7%BB%AA%E9%80%9A%E7%9F%A5)
- [设备返航退出状态通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E8%AE%BE%E5%A4%87%E8%BF%94%E8%88%AA%E9%80%80%E5%87%BA%E7%8A%B6%E6%80%81%E9%80%9A%E7%9F%A5)
- [返航信息](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E8%BF%94%E8%88%AA%E4%BF%A1%E6%81%AF)
- [下发任务](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E4%B8%8B%E5%8F%91%E4%BB%BB%E5%8A%A1)
- [执行任务](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E6%89%A7%E8%A1%8C%E4%BB%BB%E5%8A%A1)
- [航线暂停](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E8%88%AA%E7%BA%BF%E6%9A%82%E5%81%9C)
- [航线恢复](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E8%88%AA%E7%BA%BF%E6%81%A2%E5%A4%8D)
- [一键返航](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E4%B8%80%E9%94%AE%E8%BF%94%E8%88%AA)
- [取消返航](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E5%8F%96%E6%B6%88%E8%BF%94%E8%88%AA)
- [取消任务](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E5%8F%96%E6%B6%88%E4%BB%BB%E5%8A%A1)
- [获取任务资源](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E8%8E%B7%E5%8F%96%E4%BB%BB%E5%8A%A1%E8%B5%84%E6%BA%90)
- [互查任务进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E4%BA%92%E6%9F%A5%E4%BB%BB%E5%8A%A1%E8%BF%9B%E5%BA%A6)

# Event

## 上报航线任务进度

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** flighttask\_progress

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| ext | 扩展内容 | struct |  |  |
| »current\_waypoint\_index | 当前执行到的航点数 | int |  |  |
| »wayline\_mission\_state | 航线任务状态 | enum\_int | {"0":"断连","1":"不支持该航点","2":"航线准备状态,可上传文件,可执行已有文件","3":"航线文件上传中","4":"触发开始命令，飞行器触发读航线等逻辑，还未开始任务，处于准备状态","5":"进入航线,到第一个航点","6":"航线执行","7":"航线中断，触发条件：1.用户主动暂停 2.飞控异常","8":"航线恢复","9":"航线停止"} |  |
| »media\_count | 本次航线任务执行产生的媒体文件数量 | int |  |  |
| »track\_id | 航迹 ID | text |  |  |
| »flight\_id | 任务 ID | text |  |  |
| »break\_point | 航线断点信息 | struct |  | 可选字段，用于告知云端本次航线任务断点信息 |
| »»index | 断点序号 | int | {"max":"","min":"","step":"","unit\_name":null} |  |
| »»state | 断点状态 | enum\_int | {"0":"在航段上","1":"在航点上"} |  |
| »»progress | 当前航段进度 | float | {"max":"1.0","min":"0","step":"","unit\_name":null} |  |
| »»wayline\_id | 航线 ID | int | {"max":"","min":"","step":"","unit\_name":null} |  |
| »»break\_reason | 中断原因 | enum\_int | {"0":"无异常","1":"Mission ID 不存在，该航线任务未执行","2":"不常见错误，建议联系技术支持","4":"请求开始/恢复航线任务时，航线文件加载出错，请重新尝试上传文件开始或联系技术支持","5":"请求查询断点信息时，查询断点文件失败。请求恢复航线任务时，解析断点类型失败","6":"请求开始/结束航线任务时，cmd参数有误，协议请求的指令有误。请求恢复航线任务时，解析断点类型失败","7":"请求开始/恢复航线任务时，解析 wpmz 文件超时，请重试","257":"航线已经开始，不能再次开始","258":"此状态下无法中断航线，只允许在航线执行状态时暂停航线","259":"航线未开始，不能结束航线","261":"飞行任务冲突，无法获取飞行器控制权，不允许在降落和返航中开始航线","262":"该状态下无法恢复航线，只允许在航线暂停状态时恢复航线","513":"飞行器超过限高高度","514":"飞行器超过限远距离","515":"航线穿过限飞区，机场无法执行飞行任务","516":"飞行器触发限低","517":"飞行器触发避障","518":"RTK 信号差","519":"接近禁飞区边界","521":"超过机场限飞区限高","522":"航线请求起飞失败","523":"起飞任务执行失败","524":"请求航线任务失败","526":"请求航线 RTK 收敛任务失败","527":"航线 RTK 收敛任务运行失败","769":"GPS 信号弱","770":"遥控器档位不在 N 档","771":"返航点未刷新","772":"当前电量过低无法开始任务","773":"低电量返航导致航线中断","775":"遥控器与飞行器失联","778":"飞行器在地面起桨，不允许开始航线","779":"实时仿地过程中，相机状态异常（如过亮，过暗，两侧亮度不一致）","780":"实时仿地用户设置的仿地高度不合法（大于 200 m 或者小于 30 m）","781":"实时仿地过程中全局地图计算出错","784":"大风返航导致航线中断","1281":"用户退出","1282":"用户中断","1283":"用户触发返航","1539":"开始信息（航点 index 或者 progress）错误","1540":"使用不支持的坐标系","1541":"使用不支持的高度模式","1542":"使用不支持的过渡航线模式","1543":"使用不支持的 yaw 模式","1544":"使用不支持的 yaw 方向调转模式","1545":"使用不支持的航点类型","1546":"首尾点不能使用协调转弯类型","1547":"航线全局速度超过合理范围","1548":"航点数量异常","1549":"经纬度数据异常","1550":"转弯截距异常","1551":"航段最大速度超过合理范围","1552":"航段目标速度超过合理范围","1553":"航点 yaw 角度超过合理范围","1555":"断点续飞的 mission\_id 输入错误","1556":"断点续飞的 progress 信息输入错误","1557":"断点续飞的任务状态异常","1558":"断点续飞的航点 index 信息输入错误","1559":"断点续飞的经纬度信息输入错误","1560":"断点续飞的航点 yaw 输入错误","1561":"断点续飞的标志位设置错误","1563":"航线生成失败","1564":"航线运行失败","1565":"航线避障紧急刹停","1588":"无法识别的动作类型","1595":"动作 ID 不能重复","1598":"动作 ID 值不能为 65535","1602":"动作组数量超过合理范围","1603":"动作组生效范围错误","1606":"断点续飞中动作 index 超过合理范围","1608":"断点信息中触发器运行结果异常","1609":"断点续飞中动作组 ID 信息不能重复","1610":"断点续飞中动作组位置不能重复","1611":"断点续飞中动作组位置超过合理范围","1612":"续飞中动作 ID 不在断点信息中","1613":"断点续飞中不能修改动作状态为中断","1614":"断点信息错误导致续飞失败","1634":"无法识别的动作类型","1649":"无法识别的触发器类型","65534":"未知内部错误","65535":"未知内部错误"} |  |
| »»latitude | 断点纬度 | float | {"max":"90","min":"-90","step":"","unit\_name":"度 / °"} |  |
| »»longitude | 断点经度 | float | {"max":"180","min":"-180","step":"","unit\_name":"度 / °"} |  |
| »»height | 断点相对地球椭球面高度 | float | {"max":"","min":"","step":"","unit\_name":"米 / m"} |  |
| »»attitude\_head | 断点偏航轴角度 | float | {"max":"","min":"","step":"","unit\_name":null} |  |
| »wayline\_id | 当前在作业的航线 ID | int |  | 包括进入航线的过渡阶段，例如0代表飞行器正在进入或者已经在执行第一条航线 |
| status | 任务状态 | enum\_string | {"canceled":"取消或终止","failed":"失败","in\_progress":"执行中","ok":"执行成功","partially\_done":"部分完成","paused":"暂停","rejected":"拒绝","sent":"已下发","timeout":"超时"} |  |
| progress | 进度 | struct |  |  |
| »current\_step | 执行步骤 | enum\_int | {"0":"初始状态","1":"启动前检查，飞行器是否在执行航线中","2":"启动前检查，机场是否退出工作模式","3":"启动前检查，航线执行中","4":"启动前检查，返航中","5":"航线执行进入准备状态，开始等待任务下发","6":"机场进入工作状态","7":"进入开机检查准备工作和开盖准备工作","8":"图传远程对频","9":"等待飞行系统准备就绪，推送连接建立","10":"等待 RTK 源监听有值上报","11":"检查 RTK 源是否是机场源，如果不是要重新设置","12":"等待飞行控制权通知","13":"机场无控制权，抢夺飞行器控制权","14":"自定义飞行区一致性检查","15":"离线地图一致性检查","16":"获取最新 KMZ URL","17":"下载 KMZ","18":"KMZ 上传中","19":"染色配置","20":"飞行器起飞参数设置，备降点设置，起飞高度设置，染色设置","21":"飞行器 flyto 起飞参数设置","22":"起飞机场检查降落机场准备状态","23":"Home 点设置","24":"触发执行航线","25":"航线执行中","26":"进入返航的检查准备工作","27":"飞行器降落机场","28":"降落以后的关盖","29":"机场退出工作模式","30":"机场异常恢复","31":"机场上传飞行系统日志","32":"相机录像状态检查","33":"获取媒体文件数量","34":"机场起飞开盖的异常恢复","35":"通知任务结果","36":"日志列表拉取 - 飞行器列表","37":"日志列表拉取 - 拉取机场列表","38":"日志列表拉取 - 上传日志列表结果","39":"日志拉取-拉取飞行器日志","40":"日志拉取-拉取机场日志","41":"日志拉取-压缩飞行器日志","42":"日志拉取-压缩机场日志","43":"日志拉取-上传飞行器日志","44":"日志拉取-上传机场日志","45":"日志拉取-通知结果","46":"自定义飞行区文件更新准备中","47":"自定义飞行区更新中","48":"离线地图更新准备中","49":"离线地图更新中","65533":"结束后等待服务回包","65534":"无具体状态","65535":"UNKNOWN"} |  |
| »percent | 进度值 | int | {"max":"100","min":"0","step":"1"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"output": {
			"ext": {
				"break_point": {
					"attitude_head": 30,
					"break_reason": 1,
					"height": 100.23,
					"index": 1,
					"latitude": 23.4,
					"longitude": 113.99,
					"progress": 0.34,
					"state": 0,
					"wayline_id": 0
				},
				"current_waypoint_index": 3,
				"flight_id": "flight_id",
				"media_count": 6,
				"track_id": "track_id",
				"wayline_id": 0,
				"wayline_mission_state": 9
			},
			"progress": {
				"current_step": 19,
				"percent": 100
			},
			"status": "ok"
		},
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "flighttask_progress"
}
```

## 任务就绪通知

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** flighttask\_ready

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| flight\_ids | 计划 ID | array | {"size": -, "item\_type": text} | 当前满足任务就绪条件的任务 ID 集合 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"flight_ids": [\
			"aaaaaaa",\
			"bbbbbbb"\
		]
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "flighttask_ready"
}
```

## 设备返航退出状态通知

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** device\_exit\_homing\_notify

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| sn | 机场 SN | text | {} |  |
| action | 退出返航通知消息类型 | enum\_int | {"0":"退出”返航退出状态“","1":"进入”返航退出状态“"} | 进入“返航退出状态”，指当机场处于返航模式时，由于 `reason` 字段中展示的原因，退出了返航过程。相似的，退出“返航退出状态”，指机场停止了退出返航这一过程。 |
| reason | 退出返航原因 | enum\_int | {"0":"操纵杆油门添加","1":"操纵杆间距添加","2":"行为树初始化失败","3":"被障碍物包围","4":"触发限飞限制","5":"障碍物距离太近","6":"无 GPS 信号","7":"GPS 和 VIO 位置输出标志为 false","8":"GPS 和 VIO 融合位置误差太大","9":"短距离回溯","10":"近距离触发返航"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"action": 1,
		"reason": "0",
		"sn": "机场 SN"
	},
	"need_reply": 1,
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "device_exit_homing_notify"
}
```

## 返航信息

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** return\_home\_info

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| planned\_path\_points | 规划的轨迹点列表 | array | {"size": -, "item\_type": struct} |  |
| »latitude | 轨迹点纬度(角度值) | double | {"max":90,"min":-90} | 轨迹点纬度，角度值，南纬是负，北纬是正，精度到小数点后6位 |
| »longitude | 轨迹点经度(角度值) | double | {"max":180,"min":-180} | 轨迹点经度，角度值，东经是正，西经是负，精度到小数点后6位 |
| »height | 轨迹点高度 | float | {"max":"","min":"","step":0.1,"unit\_name":"米 / m"} | 轨迹点高度，椭球高 |
| last\_point\_type | 返航路径最后一个点的类型 | enum\_int | {"0":"轨迹最后一个点在返航点的上空","1":"轨迹最后一个点不在返航点上空"} |  |
| flight\_id | 任务 ID | text | {"length":""} |  |
| home\_dock\_sn | home点机场sn | text | {"length":""} | 蛙跳任务中当前选择的机场home点SN，普通任务无该字段 |
| multi\_dock\_home\_info | 蛙跳任务机场返航信息 | array | {"size": 2, "item\_type": struct} | 普通任务无该字段 |
| »sn | 机场SN | text | {"length":""} |  |
| »plan\_status | 路径规划状态 | enum\_int | {"0":"规划失败或正在规划中","1":"规划路径不可达","2":"规划路径因电量不可达","3":"目标可达"} |  |
| »estimated\_battery\_consumption | 预估电量消耗 | int | {"max":"100","min":"0","step":"1","unit\_name":null} |  |
| »home\_distance | home点距离 | float | {"max":"","min":"","step":"","unit\_name":"米 / m"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"flight_id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
		"home_dock_sn": "6QCDL870020164",
		"last_point_type": 0,
		"multi_dock_home_info": [\
			{\
				"estimated_battery_consumption": 30,\
				"home_distance": 298.3277282714844,\
				"plan_status": 3,\
				"sn": "6QCDL870020164"\
			},\
			{\
				"estimated_battery_consumption": 30,\
				"home_distance": 298.289794921875,\
				"plan_status": 3,\
				"sn": "6QCDL820020041"\
			}\
		],
		"planned_path_points": [\
			{\
				"height": 60.285194396972656,\
				"latitude": 22.755022128112614,\
				"longitude": 114.89828051067889\
			},\
			{\
				"height": 88.22719192504883,\
				"latitude": 22.755022128112614,\
				"longitude": 114.89828051067889\
			},\
			{\
				"height": 88.22719192504883,\
				"latitude": 22.75721542071551,\
				"longitude": 114.89853624254465\
			},\
			{\
				"height": 88.22719192504883,\
				"latitude": 22.757445462048054,\
				"longitude": 114.89860304631293\
			},\
			{\
				"height": 78.30619430541992,\
				"latitude": 22.757531544193625,\
				"longitude": 114.89862810820341\
			}\
		]
	},
	"gateway": "6QCDL820020041",
	"method": "return_home_info",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1720000266772
}
```

# Service

## 下发任务

若用户的云服务无法访问外网，需实现 `配置更新` 功能，下发可被云服务访问的 NTP 服务的 URL，以实现时钟同步，否则航线任务将无法正常执行。

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** flighttask\_prepare

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| flight\_id | 计划 ID | text | {"length":""} |  |
| execute\_time | 开始执行时间 | int | {"max":"","min":"","step":"","unit\_name":null} | 任务开始执行时间毫秒时间戳。可选字段。当 `task_type` 为 0 或 1 时必填，为 2 时非必填。 |
| task\_type | 任务类型 | enum\_int | {"0":"立即任务","1":"定时任务","2":"条件任务"} | 立即任务和定时任务均由execute\_time指定执行时间；条件任务支持ready\_conditions字段指定任务就绪条件，设备可在指定时间段内满足就绪条件后即可执行；立即任务媒体上传优先级最高，定时任务和条件任务媒体上传优先级相同 |
| file | 航线文件对象 | struct |  |  |
| »url | 文件 URL | text |  |  |
| »fingerprint | 文件签名 | text |  | 文件内容 MD5 签名 |
| ready\_conditions | 任务就绪条件 | struct |  | 可选字段。条件任务（即 `task_type` 为2）时必填，其他类型任务会忽略该字段。下发条件任务后，设备会定频检查 `ready_conditions` 是否全部满足，若全部满足则会有 `flighttask_ready` 事件通知。且设备端接收 `flighttask_execute` 指令时，也会检查任务的 `ready_conditions` 是否已全部满足。 |
| »battery\_capacity | 电池容量 | int |  | 可执行任务的飞行器电池电量百分比阈值，任务开始执行时的飞行器电量必须大于 `battery_capacity`。 |
| »begin\_time | 任务可执行时段的开始时间 | int | {"length":13} | 任务可执行时段起始时间毫秒时间戳，任务开始执行的时间必须大于 `begin_time`。 |
| »end\_time | 任务可执行时段的结束时间 | int | {"length":13} | 任务可执行时段截止时间毫秒时间戳，任务开始执行的时间必须小于 `end_time`。 |
| executable\_conditions | 任务执行条件 | struct |  | 可选字段，用于在设备端增加任务执行的前置检查条件，存在任一条件不满足时会执行失败 |
| »storage\_capacity | 存储容量 | int |  | 可执行任务的机场或飞行器最低存储容量，机场或飞行器存储容量不满足 `storage_capacity` 时，任务执行失败。 |
| break\_point | 航线断点信息 | struct |  | 可选字段，用于断点续飞，若指定该字段，航线任务会从字段指定的断点位置开始执行。 |
| »index | 断点序号 | int |  |  |
| »state | 断点状态 | enum\_int | {"0":"在航段上","1":"在航点上"} |  |
| »progress | 当前航段进度 | float | {"max":"1.0","min":"0"} |  |
| »wayline\_id | 航线 ID | int |  |  |
| rth\_altitude | 返航高度 | int | {"max":1500,"min":20,"step":"","unit\_name":"米 / m"} |  |
| rth\_mode | 返航高度模式 | enum\_int | {"0":"智能高度","1":"设定高度"} | 智能返航模式下，飞行器将自动规划最佳返航高度。大疆机场当前不支持设置返航高度模式，只能选择'设定高度'模式。当环境，光线不满足视觉系统要求时（譬如傍晚阳光直射、夜间弱光无光），飞行器将使用您设定的返航高度进行直线返航 |
| out\_of\_control\_action | 遥控器失控动作 | enum\_int | {"0":"返航","1":"悬停","2":"降落"} | 失控动作，当前固定传的值是 0，即返航。注意该枚举值定义跟飞控跟机场定义的不一致，机场端会进行转换。 |
| exit\_wayline\_when\_rc\_lost | 航线失控动作 | enum\_int | {"0":"继续执行航线任务","1":"退出航线任务，执行遥控器失控动作"} | 保持跟 KMZ 文件一致 |
| wayline\_precision\_type | 航线精度类型 | enum\_int | {"0":"GPS 任务","1":"高精度 RTK 任务"} | 高精度 RTK 任务：飞行器起飞后会在空中等待 RTK 收敛后再执行任务，等待 RTK 收敛的过程中无法暂停任务。默认场景建议使用该模式。GPS 任务：飞行器无需等待 RTK 收敛便可以直接开始执行。精度要求不高的任务或对起飞时效性要求较高的任务建议使用该模式。 |
| simulate\_mission | 是否在模拟器中执行任务 | struct |  | 可选字段，用于在室内进行模拟任务调试。<br>**注意：进行模拟飞行前，请务必取下桨叶，以防舱盖关闭时夹断桨叶。** |
| »is\_enable | 是否开启模拟器任务 | enum\_int | {"0":"不开启","1":"开启"} | 当次任务打开或关闭模拟器 |
| »latitude | 纬度 | double | {"max":"90.0","min":"-90.0"} |  |
| »longitude | 经度 | double | {"max":"180.0","min":"-180.0"} |  |
| »altitude | 高度 | double | {"max":"9999.9","min":"-9999.9","unit\_name":"米 / m"} |  |
| flight\_safety\_advance\_check | 飞行安全预检查 | bool | {"0":"关闭","1":"开启"} | 设置一键起飞和航线任务中的飞行安全是否预先检查。此字段为可选，默认为0，值为0表示关闭，1表示开启。飞行安全预先检查表示: 飞行器执行任务前，检查自身作业区文件是否与云端一致，如果不一致则拉取文件更新，如果一致则不处理 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"break_point": {
			"index": 1,
			"progress": 0.34,
			"state": 0,
			"wayline_id": 0
		},
		"executable_conditions": {
			"storage_capacity": 1000
		},
		"execute_time": 1234567890123,
		"exit_wayline_when_rc_lost": 0,
		"file": {
			"fingerprint": "xxxx",
			"url": "https://xxx.com/xxxx"
		},
		"flight_id": "xxxxxxx",
		"flight_safety_advance_check": 1,
		"out_of_control_action": 0,
		"ready_conditions": {
			"battery_capacity": 90,
			"begin_time": 1234567890123,
			"end_time": 1234567890123
		},
		"rth_altitude": 100,
		"simulate_mission": {
			"is_enable": 1,
			"latitude": 22.1223,
			"longitude": 113.2222,
			"altitude": 66.6
		},
		"task_type": 2,
		"wayline_precision_type": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1234567890123,
	"method": "flighttask_prepare"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** flighttask\_prepare

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int | {"max":"","min":"","step":"","unit\_name":null} | 非 0 代表错误 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1234567890123,
	"method": "flighttask_prepare"
}
```

## 执行任务

**Topic:** thing/product/ _{gateway\_sn}_/services

**单站漫游场景新增字段 `multi_device_task`：** 在 `flighttask_execute` 的 `data` 中额外下发 `multi_device_task` 描述本次多机组网。普通单机场航线任务无需下发此参数，只下发 `flight_id` 即可。其中 `wireless_link_topo` 的 `model`、`device_type` 无需关心具体含义，按设备 osd 上报的对频信息（见 [设备属性open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/properties.html) 的 `wireless_link_topo`）原样回填即可。单站漫游的完整下发时序与下行指令路由详见 [单站漫游功能页open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/feature-set/dock-feature-set/multi-device.html)。

**Direction:** down

**Method:** flighttask\_execute

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| flight\_id | 计划 ID | text | {"length":""} |  |
| multi\_device\_task | 多机组网信息 | struct |  | 单站漫游场景下发，普通航线任务无需下发。组网时机场 / 基站通过 `state` 上报 `wireless_link_topo`、`rtcm_info`、`heading`、`home_position_is_valid`（见 [设备属性open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/properties.html) pushMode 为 1 的属性）；飞行器额外上报 `best_link_gateway`（图传质量最优的网关 SN），客户端据此对上行双份数据融合去重；飞行途中航线 / 指令飞行的指令（如返航）应发往当前持有 `best_link_gateway` 的网关，非 best\_link 的设备只处理白名单指令（`return_home`、`flighttask_stop`、`fly_to_point`、`topo_preset`、`topo_keep_del` 等），其余指令直接丢弃、不回包；远程控制类指令（DRC 杆量 / 急停等）以飞行器 SN 作为 Topic 中的网关 SN 下发。详见 [单站漫游功能页open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/feature-set/dock-feature-set/multi-device.html) |
| »take\_off\_device\_info | 起飞设备信息 | struct |  | 飞行器起飞所在的机场 |
| »»latitude | 纬度 | double | {"max":"90","min":"-90","step":"0.01"} | 飞机起飞位置纬度 |
| »»longitude | 经度 | double | {"max":"180","min":"-180","step":"0.01"} | 飞机起飞位置经度 |
| »»height | 高度 | double | {"unit\_name":"米 / m"} |  |
| »»heading | 朝向角 | double | {"max":"360","min":"0"} | 单位度，以地理北方向为 0 度，顺时针计算 |
| »»home\_position\_is\_valid | home 点有效性 | enum\_int | {"0":"无效","1":"有效"} |  |
| »»index | 机场任务唯一性标识 | int | {"max":"31","min":"1"} | 本次任务内唯一 |
| »»sn | 设备 SN | text | {"length":""} |  |
| »»basestation\_latitude | 基站位置纬度 | double | {"max":"90","min":"-90","step":"0.01"} | 连接机场模式下与飞机起飞位置一致 |
| »»basestation\_longitude | 基站位置经度 | double | {"max":"180","min":"-180","step":"0.01"} |  |
| »»basestation\_height | 基站位置高度 | double | {"unit\_name":"米 / m"} |  |
| »»rtcm\_info | RTK 标定源 | struct |  | 一致性检查用 |
| »»»mount\_point | 网络挂载点 | text | {"length":""} |  |
| »»»port | 网络端口 | text | {"length":""} |  |
| »»»host | 网络 host | text | {"length":""} |  |
| »»»rtcm\_device\_type | 设备类型 | enum\_int | {"0":"遥控器","1":"机场","2":"中继"} | 地面站当前工作角色 |
| »»»source\_type | 标定类型 | enum\_int | {"0":"未标定","1":"自收敛标定","2":"手动标定","3":"网络 RTK 标定"} |  |
| »»alternate\_land\_point | 备降点 | struct |  |  |
| »»»latitude | 纬度 | double | {"max":"90","min":"-90","step":"0.01"} |  |
| »»»longitude | 经度 | double | {"max":"180","min":"-180","step":"0.01"} |  |
| »»»safe\_land\_height | 安全降落高度 | double | {"unit\_name":"米 / m"} |  |
| »»»is\_configured | 是否已配置 | enum\_int | {"0":"未配置","1":"已配置"} |  |
| »landing\_device\_infos | 降落设备信息列表 | array | {"size": -, "item\_type": struct} | 单站漫游返回起飞机场降落，本字段固定下发 `null`（降落点即 `take_off_device_info`） |
| »connect\_device\_infos | 连接设备信息列表 | array | {"size": -, "item\_type": struct} | 单站漫游中沿途被连接的 O4 地面站 |
| »»index | 任务唯一性标识 | int | {"max":"31","min":"1"} |  |
| »»sn | 设备 SN | text | {"length":""} |  |
| »»basestation\_latitude | 基站位置纬度 | double | {"max":"90","min":"-90","step":"0.01"} |  |
| »»basestation\_longitude | 基站位置经度 | double | {"max":"180","min":"-180","step":"0.01"} |  |
| »»basestation\_height | 基站位置高度 | double | {"unit\_name":"米 / m"} |  |
| »»rtcm\_info | RTK 标定源 | struct |  | 结构同上，一致性检查用 |
| »wireless\_link\_topo | 图传连接拓扑 | struct |  |  |
| »»secret\_code | 加密编码 | array | {"size": 28, "item\_type": int} | 28 位扰码数组 |
| »»center\_node | 飞行器对频信息 | struct |  |  |
| »»»sdr\_id | 扰码信息 | int | {"max":"","min":"","step":"","unit\_name":null} |  |
| »»»sn | 设备 SN | text | {"length":""} |  |
| »»»model | 机型 model-key | int |  | 飞行器机型标识；无需关心其含义，按 osd 上报值原样回填 |
| »»»device\_type | 设备类型 | int |  | 设备类型标识；无需关心其含义，按 osd 上报值原样回填 |
| »»leaf\_nodes | 机场/基站对频信息 | array | {"size": -, "item\_type": struct} |  |
| »»»sdr\_id | 扰码信息 | int | {"max":"","min":"","step":"","unit\_name":null} |  |
| »»»control\_source\_index | 控制源序号 | int | {"1":"A 槽","2":"B 槽"} |  |
| »»»sn | 设备 SN | text | {"length":""} |  |
| »»»model | 机型 model-key | int |  | 机场 / 基站机型标识；无需关心其含义，按 osd 上报值原样回填 |
| »»»device\_type | 设备类型 | int |  | 设备类型标识；无需关心其含义，按 osd 上报值原样回填 |

**单站漫游场景 Example：**

```json
{
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "method": "flighttask_execute",
    "data": {
        "flight_id": "xxxxxxx",
        "multi_device_task": {
            "take_off_device_info": {
                "latitude": 22.11,
                "longitude": 113.11,
                "height": 11,
                "heading": 101,
                "home_position_is_valid": 1,
                "index": 1,
                "sn": "xx",
                "basestation_latitude": 22.11,
                "basestation_longitude": 113.11,
                "basestation_height": 11,
                "rtcm_info": {
                    "mount_point": "192.168.0.1",
                    "port": "9024",
                    "host": "192",
                    "rtcm_device_type": 0,
                    "source_type": 0
                },
                "alternate_land_point": {
                    "latitude": 22.11,
                    "longitude": 113.11,
                    "safe_land_height": 10,
                    "is_configured": 1
                }
            },
            "landing_device_infos": null,
            "connect_device_infos": [\
                {\
                    "index": 1,\
                    "sn": "xx",\
                    "basestation_latitude": 22.11,\
                    "basestation_longitude": 113.11,\
                    "basestation_height": 11,\
                    "rtcm_info": {\
                        "mount_point": "192.168.0.1",\
                        "port": "9024",\
                        "host": "192",\
                        "rtcm_device_type": 0,\
                        "source_type": 0\
                    }\
                }\
            ],
            "wireless_link_topo": {
                "secret_code": [0, 1, 2, "...", 28],
                "center_node": {
                    "sdr_id": 123,
                    "sn": "158xxx",
                    "model": 100,
                    "device_type": 0
                },
                "leaf_nodes": [\
                    { "sdr_id": 123, "control_source_index": 1, "sn": "xxx", "model": 3, "device_type": 0 },\
                    { "sdr_id": 123, "control_source_index": 2, "sn": "xxx", "model": 5, "device_type": 0 }\
                ]
            }
        }
    },
    "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "timestamp": 1234567890123
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** flighttask\_execute

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int | {"max":"","min":"","step":"","unit\_name":null} | 非 0 代表错误 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1234567890123,
	"method": "flighttask_execute"
}
```

## 航线暂停

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** flighttask\_pause

**Data:** null

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "flighttask_pause"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** flighttask\_pause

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
	"need_reply": 1,
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "flighttask_pause"
}
```

## 航线恢复

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** flighttask\_recovery

**Data:** null

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "flighttask_recovery"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** flighttask\_recovery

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
	"need_reply": 1,
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "flighttask_recovery"
}
```

## 一键返航

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** return\_home

**Data:** null

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** return\_home

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| output | 输出 | struct |  |  |
| »status | 任务状态 | enum\_string | {"canceled":"取消或终止","failed":"失败","in\_progress":"执行中","ok":"执行成功","paused":"暂停","rejected":"拒绝","sent":"已下发","timeout":"超时"} |  |

## 取消返航

返航后，飞行器会退出航线模式，此时取消返航，飞行器会悬停

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** return\_home\_cancel

**Data:** null

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "return_home_cancel"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** return\_home\_cancel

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
	"need_reply": 1,
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "return_home_cancel"
}
```

## 取消任务

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** flighttask\_undo

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| flight\_ids | 计划 ID | array | {"size": -, "item\_type": text} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"flight_ids": [\
			"aaaaaaa",\
			"bbbbbbb"\
		]
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1234567890123,
	"method": "flighttask_undo"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** flighttask\_undo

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
	"timestamp": 1234567890123,
	"method": "flighttask_undo"
}
```

# Requests

**注意：** 本节接口的方向是设备 -\> 云平台：设备在 `thing/product/*{gateway_sn}*/requests`（Direction `up`）上主动发起请求，云平台必须在 `thing/product/*{gateway_sn}*/requests_reply`（Direction `down`）上应答，`tid` / `bid` 与请求保持一致。云平台未实现应答时，`flighttask_execute` / `takeoff_to_point` 仍会返回成功，但设备会因请求超时中止任务，表现为“任务下发成功、飞行器却始终不起飞”，可对照本页《上报航线任务进度》的 `current_step` 枚举定位卡点。

## 获取任务资源

**注意：** 本接口对应任务进度 `current_step` 的 16「获取最新 KMZ URL」与 17「下载 KMZ」，云平台不应答时设备停在第 16 步。

**Topic:** thing/product/ _{gateway\_sn}_/requests

**Direction:** up

**Method:** flighttask\_resource\_get

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| flight\_id | 计划 ID | text |  |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"flight_id": "xxxxxxx"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1234567890123,
	"method": "flighttask_resource_get"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/requests\_reply

**Direction:** down

**Method:** flighttask\_resource\_get

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| output | 输出 | struct |  |  |
| »file | 航线文件对象 | struct |  |  |
| »»url | 文件 URL | text |  |  |
| »»fingerprint | 文件签名 | text |  | 文件内容 MD5 签名 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"output": {
			"file": {
				"fingerprint": "signxxxx",
				"url": "https://xxx.com/xxxx.kmz"
			}
		},
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1234567890123,
	"method": "flighttask_resource_get"
}
```

## 互查任务进度

**单站漫游场景下，机场与地面站互相发起。** 同一任务会同时下发给起飞机场与 O4 地面站，两台设备之间没有直连通道，需要经客户端互查对方的任务进度，机场才会开舱起飞。 **客户端必须回复该请求**，否则机场约 3 分钟后报 315016，地面站约 13 分钟后报 315017，飞行器不会起飞。一键起飞与航线任务都会用到。完整流程见最佳实践《 [用 O4 地面站搭配机场 3 实现单站漫游open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/best-practices/single-station-roaming.html)》步骤七-b。

客户端需要做三件事：

- **记录进度**：收到任一设备的 `takeoff_to_point_progress` 事件（Topic：`thing/product/{sn}/events`），按（设备 SN，`flight_id`）保存最新一条。
- **在发起方的 Topic 上应答**：即 `thing/product/{发起方 SN}/requests_reply`，而不是被查询设备的 Topic。
- **即时应答**：没有记录时也应回包（`result` 非 0），不能沉默。设备每 3 秒查询一次，建议 1 秒内回复。

**Topic:** thing/product/ _{gateway\_sn}_/requests

**Direction:** up

**Method:** takeoff\_to\_point\_progress\_get

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| flight\_id | 任务 ID | text | {"length":""} | 本次任务的 `flight_id`，机场与地面站相同 |
| target\_sn | 目标设备 sn | text | {"length":""} | 被查询设备的 SN |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"flight_id": "xxxxxxxx",
		"target_sn": "C9SXNCD00A000L"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1234567890123,
	"method": "takeoff_to_point_progress_get"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/requests\_reply

**Direction:** down

**Method:** takeoff\_to\_point\_progress\_get

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int | {"max":"","min":"","step":"","unit\_name":null} | 必须为 0；非 0 或不是数字时，设备当作没有数据，继续等待 |
| output | 输出 | struct |  |  |
| »flight\_id | 任务 ID | text | {"length":""} | 非空字符串 |
| »status | 任务状态 | text | {"length":""} | 非空字符串，取对方最近一次 `takeoff_to_point_progress` 事件里的 `status`，如 `task_ready`、`wayline_progress`、`wayline_ok`、`task_finish` |
| »current\_step | 执行步骤 | int | {"max":"","min":"","step":"","unit\_name":null} | 取对方最近一次事件里的 `current_step` |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"output": {
			"current_step": 22,
			"flight_id": "xxxxxxxx",
			"status": "task_ready"
		},
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1234567890123,
	"method": "takeoff_to_point_progress_get"
}
```

**设备判定规则：**

| 项 | 机场（查地面站） | 地面站（查机场） |
| --- | --- | --- |
| 通过条件 | 对方 `flight_id` 一致且 `current_step` 为 27 | 对方 `flight_id` 一致且 `current_step` 为 22 |
| 失败条件 | 对方 `status` 为 `task_finish`，返回 315004 | 对方 `status` 为 `task_finish`，返回 315018 |
| 超时 | 每 3 秒共 60 次，约 3 分钟，返回 315016 | 每 3 秒共 260 次，约 13 分钟，返回 315017 |
| 继续等待 | `flight_id` 不一致、没有数据、step 未到 | 同左 |

请问您的文档阅读体验如何？

- [上报航线任务进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E4%B8%8A%E6%8A%A5%E8%88%AA%E7%BA%BF%E4%BB%BB%E5%8A%A1%E8%BF%9B%E5%BA%A6)
- [任务就绪通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E4%BB%BB%E5%8A%A1%E5%B0%B1%E7%BB%AA%E9%80%9A%E7%9F%A5)
- [设备返航退出状态通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E8%AE%BE%E5%A4%87%E8%BF%94%E8%88%AA%E9%80%80%E5%87%BA%E7%8A%B6%E6%80%81%E9%80%9A%E7%9F%A5)
- [返航信息](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E8%BF%94%E8%88%AA%E4%BF%A1%E6%81%AF)
- [下发任务](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E4%B8%8B%E5%8F%91%E4%BB%BB%E5%8A%A1)
- [执行任务](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E6%89%A7%E8%A1%8C%E4%BB%BB%E5%8A%A1)
- [航线暂停](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E8%88%AA%E7%BA%BF%E6%9A%82%E5%81%9C)
- [航线恢复](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E8%88%AA%E7%BA%BF%E6%81%A2%E5%A4%8D)
- [一键返航](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E4%B8%80%E9%94%AE%E8%BF%94%E8%88%AA)
- [取消返航](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E5%8F%96%E6%B6%88%E8%BF%94%E8%88%AA)
- [取消任务](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E5%8F%96%E6%B6%88%E4%BB%BB%E5%8A%A1)
- [获取任务资源](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E8%8E%B7%E5%8F%96%E4%BB%BB%E5%8A%A1%E8%B5%84%E6%BA%90)
- [互查任务进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/wayline.html#%E4%BA%92%E6%9F%A5%E4%BB%BB%E5%8A%A1%E8%BF%9B%E5%BA%A6)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了