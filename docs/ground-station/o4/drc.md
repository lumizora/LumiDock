# 指令飞行

2026-12-09

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/30.ground-station/00.o4/50.drc.md)

- [flyto 执行结果事件通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#flyto-%E6%89%A7%E8%A1%8C%E7%BB%93%E6%9E%9C%E4%BA%8B%E4%BB%B6%E9%80%9A%E7%9F%A5)
- [DRC-飞行控制无效原因通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#drc-%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E6%97%A0%E6%95%88%E5%8E%9F%E5%9B%A0%E9%80%9A%E7%9F%A5)
- [避障记录上报事件通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E9%81%BF%E9%9A%9C%E8%AE%B0%E5%BD%95%E4%B8%8A%E6%8A%A5%E4%BA%8B%E4%BB%B6%E9%80%9A%E7%9F%A5)
- [飞行控制—POI 环绕状态信息通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E2%80%94poi-%E7%8E%AF%E7%BB%95%E7%8A%B6%E6%80%81%E4%BF%A1%E6%81%AF%E9%80%9A%E7%9F%A5)
- [一键起飞结果事件通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E4%B8%80%E9%94%AE%E8%B5%B7%E9%A3%9E%E7%BB%93%E6%9E%9C%E4%BA%8B%E4%BB%B6%E9%80%9A%E7%9F%A5)
- [上报拍照进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E4%B8%8A%E6%8A%A5%E6%8B%8D%E7%85%A7%E8%BF%9B%E5%BA%A6)
- [喊话器-音频播放进度通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E9%9F%B3%E9%A2%91%E6%92%AD%E6%94%BE%E8%BF%9B%E5%BA%A6%E9%80%9A%E7%9F%A5)
- [喊话器-tts播放进度通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E5%96%8A%E8%AF%9D%E5%99%A8-tts%E6%92%AD%E6%94%BE%E8%BF%9B%E5%BA%A6%E9%80%9A%E7%9F%A5)
- [进入指令飞行控制模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%BF%9B%E5%85%A5%E6%8C%87%E4%BB%A4%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E6%A8%A1%E5%BC%8F)
- [飞行控制权抢夺](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E6%9D%83%E6%8A%A2%E5%A4%BA)
- [flyto 飞向目标点](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#flyto-%E9%A3%9E%E5%90%91%E7%9B%AE%E6%A0%87%E7%82%B9)
- [结束 flyto 飞向目标点任务](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E7%BB%93%E6%9D%9F-flyto-%E9%A3%9E%E5%90%91%E7%9B%AE%E6%A0%87%E7%82%B9%E4%BB%BB%E5%8A%A1)
- [更新 flyto 目标点](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E6%9B%B4%E6%96%B0-flyto-%E7%9B%AE%E6%A0%87%E7%82%B9)
- [负载控制权抢夺](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E6%9D%83%E6%8A%A2%E5%A4%BA)
- [飞行控制—POI 环绕速度设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E2%80%94poi-%E7%8E%AF%E7%BB%95%E9%80%9F%E5%BA%A6%E8%AE%BE%E7%BD%AE)
- [飞行控制—进入 POI 环绕模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E2%80%94%E8%BF%9B%E5%85%A5-poi-%E7%8E%AF%E7%BB%95%E6%A8%A1%E5%BC%8F)
- [飞行控制—退出 POI 环绕模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E2%80%94%E9%80%80%E5%87%BA-poi-%E7%8E%AF%E7%BB%95%E6%A8%A1%E5%BC%8F)
- [一键起飞](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E4%B8%80%E9%94%AE%E8%B5%B7%E9%A3%9E)
- [fly\_to 任务信息查询（多机场景）](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#fly-to-%E4%BB%BB%E5%8A%A1%E4%BF%A1%E6%81%AF%E6%9F%A5%E8%AF%A2-%E5%A4%9A%E6%9C%BA%E5%9C%BA%E6%99%AF)
- [负载控制—视频存储设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E8%A7%86%E9%A2%91%E5%AD%98%E5%82%A8%E8%AE%BE%E7%BD%AE)
- [负载控制—双击成为 AIM](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%8F%8C%E5%87%BB%E6%88%90%E4%B8%BA-aim)
- [负载控制—相机曝光模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E6%9B%9D%E5%85%89%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)
- [负载控制—相机曝光值调节](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E6%9B%9D%E5%85%89%E5%80%BC%E8%B0%83%E8%8A%82)
- [负载控制—变焦](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%8F%98%E7%84%A6)
- [负载控制—相机对焦模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E5%AF%B9%E7%84%A6%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)
- [负载控制—相机对焦值设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E5%AF%B9%E7%84%A6%E5%80%BC%E8%AE%BE%E7%BD%AE)
- [负载控制-框选变焦](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6-%E6%A1%86%E9%80%89%E5%8F%98%E7%84%A6)
- [负载控制—Look At](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94look-at)
- [负载控制—切换相机模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%88%87%E6%8D%A2%E7%9B%B8%E6%9C%BA%E6%A8%A1%E5%BC%8F)
- [负载控制—停止拍照](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%81%9C%E6%AD%A2%E6%8B%8D%E7%85%A7)
- [负载控制—开始拍照](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%BC%80%E5%A7%8B%E6%8B%8D%E7%85%A7)
- [负载控制—点对焦](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%82%B9%E5%AF%B9%E7%84%A6)
- [负载控制—开始录像](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%BC%80%E5%A7%8B%E5%BD%95%E5%83%8F)
- [负载控制—停止录像](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%81%9C%E6%AD%A2%E5%BD%95%E5%83%8F)
- [负载控制—画面拖动控制](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%94%BB%E9%9D%A2%E6%8B%96%E5%8A%A8%E6%8E%A7%E5%88%B6)
- [负载控制—分屏](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%88%86%E5%B1%8F)
- [负载控制—重置云台](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E9%87%8D%E7%BD%AE%E4%BA%91%E5%8F%B0)
- [负载控制—照片存储设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%85%A7%E7%89%87%E5%AD%98%E5%82%A8%E8%AE%BE%E7%BD%AE)
- [负载控制—红外测温区域设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E6%B5%8B%E6%B8%A9%E5%8C%BA%E5%9F%9F%E8%AE%BE%E7%BD%AE)
- [负载控制—红外测温模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E6%B5%8B%E6%B8%A9%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)
- [负载控制—红外测温点设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E6%B5%8B%E6%B8%A9%E7%82%B9%E8%AE%BE%E7%BD%AE)
- [喊话器-开始播放音频](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E5%BC%80%E5%A7%8B%E6%92%AD%E6%94%BE%E9%9F%B3%E9%A2%91)
- [喊话器-设置播放模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E8%AE%BE%E7%BD%AE%E6%92%AD%E6%94%BE%E6%A8%A1%E5%BC%8F)
- [喊话器-停止播放](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E5%81%9C%E6%AD%A2%E6%92%AD%E6%94%BE)
- [喊话器-设置音量](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E8%AE%BE%E7%BD%AE%E9%9F%B3%E9%87%8F)
- [喊话器-重新播放](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E9%87%8D%E6%96%B0%E6%92%AD%E6%94%BE)
- [喊话器-开始播放TTS文本](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E5%BC%80%E5%A7%8B%E6%92%AD%E6%94%BEtts%E6%96%87%E6%9C%AC)

**注意：** DRC 实时链路指令（`/drc/down`、`/drc/up`）见《 [远程控制open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/remote-control.html)》。

# Event

## flyto 执行结果事件通知

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** fly\_to\_point\_progress

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| fly\_to\_id | 飞向目标点 ID | text |  |  |
| status | 状态 | enum\_string | {"wayline\_cancel":"取消飞向目标点","wayline\_failed":"执行失败","wayline\_ok":"执行成功，已飞向目标点","wayline\_progress":"执行中"} |  |
| result | 返回码 | int |  | 非 0 代表错误 |
| way\_point\_index | 当前执行到第几个航点 | int |  |  |
| remaining\_distance | 剩余任务距离 | float | {"step":0.1,"unit\_name":"米 / m"} |  |
| remaining\_time | 剩余任务时间 | float | {"step":0.1,"unit\_name":"秒 / s"} |  |
| planned\_path\_points | 规划的轨迹点列表 | array | {"size": -, "item\_type": struct} |  |
| »latitude | 轨迹点纬度 | double | {"max":90,"min":-90} | 轨迹点纬度，角度值，南纬是负，北纬是正，精度到小数点后6位 |
| »longitude | 轨迹点经度 | double | {"max":180,"min":-180} | 轨迹点经度，角度值，东经是正，西经是负，精度到小数点后6位 |
| »height | 轨迹点高度 | float | {"step":0.1,"unit\_name":"米 / m"} | 轨迹点高度，椭球高 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"fly_to_id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
		"planned_path_points": [\
			{\
				"height": 123.234,\
				"latitude": 13.23,\
				"longitude": 123.234\
			}\
		],
		"remaining_distance": 0,
		"remaining_time": 0,
		"result": 0,
		"status": "wayline_progress",
		"way_point_index": 0
	},
	"need_reply": 1,
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "fly_to_point_progress"
}
```

## DRC-飞行控制无效原因通知

DRC-飞行控制是一个无人机综合控制功能，若不可用，则无法使用飞行控制能力

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** joystick\_invalid\_notify

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| reason | 任务状态 | int | {"0":"遥控器失联","1":"低电量返航","2":"低电量降落","3":"靠近限飞区","4":"遥控器夺权（例如：触发了返航，B控夺权）"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"reason": 0
	},
	"need_reply": 1,
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "joystick_invalid_notify"
}
```

## 避障记录上报事件通知

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** obstacle\_avoidance\_notify

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| wayline\_uuid | 航线 ID | text |  | 航线任务 ID |
| flight\_id | 任务 ID | text |  | 指令飞行 / 航线任务 ID |
| obstacles | 避障记录列表 | array | {"size": -, "item\_type": struct} | 避障事件记录列表 |
| »id | 障碍物 ID | int |  | 在当架次中的唯一索引 |
| »type | 避障点类型 | enum\_int | {0:"绕行开始（飞控映射到航线上）",1:"绕行结束（飞控映射到航线上）",2:"避障刹停（真实物理坐标）"} | 避障点类型 |
| »timestamp | 发生时间戳 | int64 |  | 避障发生时间戳（ms） |
| »latitude | 纬度 | double | {"max":90,"min":-90} | 避障发生位置纬度 |
| »longitude | 经度 | double | {"max":180,"min":-180} | 避障发生位置经度 |
| »height | 高度 | double | {"unit\_name":"米 / m"} | 避障发生位置 WGS84 椭球高 |
| »wayline\_id | 航段 ID | int |  | 避障所在航段（多航线任务区分使用） |
| »waypoint\_index | 航点索引 | int |  | 避障所在航段航点索引（首航点所在航段为 0） |
| is\_final\_report | 是否最后一条避障记录 | boolean |  | 标识该条消息是否为当前避障记录组的最后一条消息。true 表示该避障事件组已上报完成。 |

**Example:**

```json
{
  "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
  "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
  "need_reply": 1,
  "data": {
    "wayline_uuid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "flight_id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "obstacles": [\
      {\
        "id": 0,\
        "type": 0,\
        "timestamp": 1654070968655,\
        "latitude": 39.9042,\
        "longitude": 116.4074,\
        "height": 100,\
        "wayline_id": 0,\
        "waypoint_index": 1\
      },\
      {\
        "id": 1,\
        "type": 1,\
        "timestamp": 1654070968655,\
        "latitude": 39.9042,\
        "longitude": 116.4074,\
        "height": 100,\
        "wayline_id": 0,\
        "waypoint_index": 2\
      }\
    ],
    "is_final_report": true
  },
  "method": "obstacle_avoidance_notify",
  "timestamp": 1654070968655
}
```

## 飞行控制—POI 环绕状态信息通知

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** poi\_status\_notify

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| status | 状态 | enum\_string | {"failed":"执行失败","in\_progress":"执行中","ok":"执行成功"} |  |
| reason | 结果返回码 | int | {"0":"正常","1":"未适配负载","2":"不支持该相机模式","3":"非法命令","4":"定位失败","5":"飞行器未起飞","6":"飞行模式错误","7":"该模式下不可用（返航、降落、姿态）","8":"丢失遥控器或图传信号"} |  |
| circle\_radius | 环绕半径 | float | {"unit\_name":"米 / m"} |  |
| circle\_speed | 环绕速度 | float | {"unit\_name":"米每秒 / m/s"} |  |
| max\_circle\_speed | 最大环绕速度 | float | {"unit\_name":"米每秒 / m/s"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"circle_radius": 10.1,
		"circle_speed": 100.1,
		"max_circle_speed": 200.2,
		"reason": 0,
		"status": "in_progress"
	},
	"need_reply": 1,
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "poi_status_notify"
}
```

## 一键起飞结果事件通知

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** takeoff\_to\_point\_progress

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| status | 任务状态 | enum\_string | {"task\_finish":"一键起飞任务完成","task\_ready":"准备起飞","wayline\_cancel":"取消飞向目标点","wayline\_failed":"执行失败","wayline\_ok":"执行成功，已飞向目标点","wayline\_progress":"执行中"} |  |
| result | 返回码 | int |  | 非 0 代表错误 |
| flight\_id | 一键起飞任务 UUID | text |  |  |
| track\_id | 航迹 ID | text |  |  |
| way\_point\_index | 当前执行到第几个航点 | int |  |  |
| remaining\_distance | 剩余任务距离 | float | {"step":0.1,"unit\_name":"米 / m"} |  |
| remaining\_time | 剩余任务时间 | float | {"step":0.1,"unit\_name":"秒 / s"} |  |
| planned\_path\_points | 规划的轨迹点列表 | array | {"size": -, "item\_type": struct} |  |
| »latitude | 轨迹点纬度 | double | {"max":90,"min":-90} | 轨迹点纬度，角度值，南纬是负，北纬是正，精度到小数点后6位 |
| »longitude | 轨迹点经度 | double | {"max":180,"min":-180} | 轨迹点经度，角度值，东经是正，西经是负，精度到小数点后6位 |
| »height | 轨迹点高度 | float | {"step":0.1,"unit\_name":"米 / m"} | 轨迹点高度，椭球高 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"flight_id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
		"planned_path_points": [\
			{\
				"height": 123.234,\
				"latitude": 13.23,\
				"longitude": 123.234\
			}\
		],
		"remaining_distance": 0,
		"remaining_time": 0,
		"result": 0,
		"status": "wayline_ok",
		"track_id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
		"way_point_index": 1
	},
	"need_reply": 1,
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "takeoff_to_point_progress"
}
```

## 上报拍照进度

当拍照行为需持续进行时会通过该事件上报进度。目前仅支持：全景拍照模式

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** camera\_photo\_take\_progress

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| output | 输出 | struct |  |  |
| »status | 拍照状态 | enum\_string | {"fail":"失败","in\_progress":"执行中","ok":"完成"} |  |
| »progress | 进度 | struct |  |  |
| »»current\_step | 执行步骤 | enum\_int | {"3000":"全景图拍摄未开始或者已结束","3002":"全景图正在拍摄","3005":"全景图合成中"} |  |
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
			"ext": {
				"camera_mode": 3
			},
			"progress": {
				"current_step": 0,
				"percent": 100
			},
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

# Service

## 喊话器-音频播放进度通知

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** speaker\_audio\_play\_start\_progress

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  |  |
| output | 输出 | struct |  |  |
| »psdk\_index | psdk 负载设备索引 | int | {"min":0} |  |
| »status | 当前所处阶段 | enum\_string | {"in\_progress":"处理中","ok":"播放成功"} |  |
| »md5 | 文件内容的md5校验和, 用作机场唯一标识 | text |  |  |
| »progress | 进度 | struct |  |  |
| »»percent | 进度百分比 | int | {"max":"100","min":"0","step":"1","unit\_name":"百分比 / %"} |  |
| »»step\_key | 当前步骤 | enum\_string | {"change\_work\_mode":"切换工作模式","download":"从云端下载音频文件到机场","encoding":"编码pcm为opus","play":"开始播放","upload":"机场上传音频到psdk"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
	"data": {
		"output": {
			"md5": "e0ecd29bb44d9e08107aaccecdc6cae2",
			"progress": {
				"percent": 89,
				"step_key": "upload"
			},
			"psdk_index": 2,
			"status": "in_progress"
		},
		"result": 0
	},
	"gateway": "4TADKAQ000002J",
	"method": "speaker_audio_play_start_progress",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
	"timestamp": 1689868551258
}
```

## 喊话器-tts播放进度通知

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** speaker\_tts\_play\_start\_progress

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  |  |
| output | 输出 | struct |  |  |
| »psdk\_index | psdk 负载设备索引 | int | {"min":0} |  |
| »status | 当前所处阶段 | enum\_string | {"in\_progress":"处理中","ok":"播放成功"} |  |
| »md5 | 文件内容的md5校验和, 用作机场唯一标识 | text |  |  |
| »progress | 进度 | struct |  |  |
| »»percent | 进度百分比 | int | {"max":"100","min":"0","step":"1","unit\_name":"百分比 / %"} |  |
| »»step\_key | 当前步骤 | enum\_string | {"change\_work\_mode":"切换工作模式","play":"开始播放","upload":"机场上传音频到psdk"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
	"data": {
		"output": {
			"md5": "bacee8ed225fa346f6da87f67c914728",
			"progress": {
				"percent": 100,
				"step_key": "play"
			},
			"psdk_index": 2,
			"status": "success"
		},
		"result": 0
	},
	"gateway": "4TADKAQ000002J",
	"method": "speaker_tts_play_start_progress",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
	"timestamp": 1689911352309
}
```

# Service

## 进入指令飞行控制模式

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** drc\_mode\_enter

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| mqtt\_broker | Broker 连接信息 | struct |  | 获取 MQTT 中继服务的地址与认证信息 |
| »address | 服务器连接地址 | text |  | 服务器连接地址，例如：192.0.2.1:8883, mqtt.dji.com:8883 |
| »client\_id | 客户端 ID | text |  | 可自定义的 MQTT 客户端 ID。建议使用设备的 SN 码，也可以与具有语义的前缀组合，例如，drc-4J4R101 |
| »username | 用户名 | text |  | 建立连接时使用的用户名 |
| »password | 密码 | text |  | 建立连接时认证所需要的密码 |
| »expire\_time | 认证信息过期时间 | int | {"unit\_name":"秒 / s"} | 在有效期内认证信息可以重复使用，另外认证信息过期后，并不会影响已建立连接的设备 |
| »enable\_tls | 是否启用 TLS | bool |  | 启用 TLS 即对 MQTT 链路开启加密 |
| osd\_frequency | OSD 频率 | int | {"max":30,"min":1,"unit\_name":"赫兹 / Hz"} | 设置 OSD 上报频率 |
| hsi\_frequency | HSI 频率 | int | {"max":30,"min":1,"unit\_name":"赫兹 / Hz"} | 设置 HSI 上报频率 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"hsi_frequency": 1,
		"mqtt_broker": {
			"address": "mqtt.dji.com:8883",
			"client_id": "sn_a",
			"enable_tls": true,
			"expire_time": 1672744922,
			"password": "jwt_token",
			"username": "sn_a_username"
		},
		"osd_frequency": 10
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "drc_mode_enter"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** drc\_mode\_enter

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
	"method": "drc_mode_enter"
}
```

## 飞行控制权抢夺

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** flight\_authority\_grab

**Data:** null

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "flight_authority_grab"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** flight\_authority\_grab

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
	"method": "flight_authority_grab"
}
```

## flyto 飞向目标点

特别说明：飞行器有最低飞行高度(20m)安全保障机制，如果飞行器相对起飞点高度低于20m，会先上升到20m

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** fly\_to\_point

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| fly\_to\_id | 飞向目标点 ID | text |  |  |
| max\_speed | flyto 的飞行过程中能达到的最大速度 | int | {"max":15,"min":0,"unit\_name":"米每秒 / m/s"} |  |
| points | flyto 目标点列表 | array | {"size": -, "item\_type": struct} | 仅支持 1 个目标点 |
| »latitude | 目标点纬度 | double | {"max":90,"min":-90} | 目标点纬度，角度值，南纬是负，北纬是正，精度到小数点后6位 |
| »longitude | 目标点经度 | double | {"max":180,"min":-180} | 目标点经度，角度值，东经是正，西经是负，精度到小数点后6位 |
| »height | 目标点高度 | float | {"max":10000,"min":2,"step":0.1,"unit\_name":"米 / m"} | 目标点高度（椭球高），使用 WGS84 模型 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"fly_to_id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
		"max_speed": 12,
		"points": [\
			{\
				"height": 100,\
				"latitude": 12.23,\
				"longitude": 12.23\
			}\
		]
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "fly_to_point"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** fly\_to\_point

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
	"method": "fly_to_point"
}
```

## 结束 flyto 飞向目标点任务

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** fly\_to\_point\_stop

**Data:** null

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "fly_to_point_stop"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** fly\_to\_point\_stop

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
	"method": "fly_to_point_stop"
}
```

## 更新 flyto 目标点

「一键起飞」或「flyto 飞向目标点」的过程中，可以通过该命令快速更新目标点

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** fly\_to\_point\_update

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| max\_speed | 指令飞行过程中能达到的最大速度 | int | {"max":15,"min":1,"unit\_name":"米每秒 / m/s"} |  |
| points | 更新的目标点列表 | array | {"size": -, "item\_type": struct} | 仅支持 1 个目标点 |
| »latitude | 目标点纬度 | double | {"max":90,"min":-90} | 目标点纬度，角度值，南纬是负，北纬是正，精度到小数点后6位 |
| »longitude | 目标点经度 | double | {"max":180,"min":-180} | 目标点经度，角度值，东经是正，西经是负，精度到小数点后6位 |
| »height | 目标点高度 | float | {"max":10000,"min":2,"step":0.1,"unit\_name":"米 / m"} | 目标点高度（椭球高），使用 WGS84 模型 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"max_speed": 12,
		"points": [\
			{\
				"height": 100,\
				"latitude": 12.23,\
				"longitude": 12.23\
			}\
		]
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "fly_to_point_update"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** fly\_to\_point\_update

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
	"method": "fly_to_point_update"
}
```

## 负载控制权抢夺

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** payload\_authority\_grab

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 负载枚举值 | text |  | 镜头负载与挂载位置枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"payload_index": "39-0-7"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "payload_authority_grab"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** payload\_authority\_grab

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
	"method": "payload_authority_grab"
}
```

## 飞行控制—POI 环绕速度设置

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** poi\_circle\_speed\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| circle\_speed | 环绕速度值 | float | {"max":"以 poi\_status\_notify 上报的最大环绕速度为准","unit\_name":"米每秒 / m/s"} | 环绕速度值，负数代表顺时针转，正数代表逆时针转 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"circle_speed": 5.2
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "poi_circle_speed_set"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** poi\_circle\_speed\_set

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
	"method": "poi_circle_speed_set"
}
```

# DRC

## 飞行控制—进入 POI 环绕模式

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** poi\_mode\_enter

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| latitude | 目标点纬度 | double | {"max":90,"min":-90} | 角度值。南纬是负，北纬是正，精度到小数点后6位。 |
| longitude | 目标点经度 | double | {"max":180,"min":-180} | 角度值。东经是正，西经是负，精度到小数点后6位。 |
| height | 目标点高度 | float | {"max":10000,"min":2,"step":0.1,"unit\_name":"米 / m"} | 目标点高度（椭球高），相对起飞点 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"height": 100,
		"latitude": 12.23,
		"longitude": 12.23
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "poi_mode_enter"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** poi\_mode\_enter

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
	"method": "poi_mode_enter"
}
```

## 飞行控制—退出 POI 环绕模式

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** poi\_mode\_exit

**Data:** null

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "poi_mode_exit"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** poi\_mode\_exit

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
	"method": "poi_mode_exit"
}
```

## 一键起飞

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** takeoff\_to\_point

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| target\_latitude | 目标点纬度 | double | {"max":90,"min":-90} | 目标点纬度，角度值，南纬是负，北纬是正，精度到小数点后6位 |
| target\_longitude | 目标点经度 | double | {"max":180,"min":-180} | 目标点经度，角度值，东经是正，西经是负，精度到小数点后6位 |
| target\_height | 目标点高度 | float | {"max":1500,"min":2,"step":0.1,"unit\_name":"米 / m"} | 目标点高度（椭球高），使用 WGS84 模型，飞行器到点后默认行为：悬停 |
| security\_takeoff\_height | 安全起飞高度 | float | {"max":1500,"min":20,"step":0.1,"unit\_name":"米 / m"} | 相对(机场)起飞点的高度（ALT），飞行器先升到特定的高度，然后再飞向目标点。 |
| rth\_mode | 【必填】返航模式设置值 | enum\_int | {"0":"智能高度","1":"设定高度"} | 智能返航模式下，飞行器将自动规划最佳返航高度。大疆机场当前不支持设置返航高度模式，只能选择'设定高度'模式。当环境，光线不满足视觉系统要求时（譬如傍晚阳光直射、夜间弱光无光），飞行器将使用您设定的返航高度进行直线返航 |
| rth\_altitude | 返航高度 | int | {"max":1500,"min":2,"step":1,"unit\_name":"米 / m"} | 相对(机场)起飞点的高度，相对高 ALT |
| rc\_lost\_action | 遥控器失控动作 | enum\_int | {"0":"悬停","1":"着陆(降落)","2":"返航"} | 遥控器失控动作 |
| commander\_mode\_lost\_action | 【必填】指点飞行失控动作 | enum\_int | {"0":"继续执行指点飞行任务","1":"退出指点飞行任务，执行普通失控行为"} |  |
| commander\_flight\_mode | 【必填】指点飞行模式设置值 | enum\_int | {"0":"智能高度飞行","1":"设定高度飞行"} |  |
| commander\_flight\_height | 【必填】指点飞行高度 | float | {"max":3000,"min":2,"step":0.1,"unit\_name":"米 / m"} | 相对(机场)起飞点的高度，相对高 ALT |
| flight\_id | 一键起飞任务 UUID | text |  | 任务 UUID，全局唯一，用于染色，云端区分该值是普通计划任务还是一键起飞任务 |
| max\_speed | 一键起飞的飞行过程中能达到的最大速度 | int | {"max":15,"min":1,"unit\_name":"米每秒 / m/s"} |  |
| simulate\_mission | 是否在模拟器中执行任务 | struct |  | 可选字段，用于在室内进行模拟任务调试。<br>**注意：进行模拟飞行前，请务必取下桨叶，以防舱盖关闭时夹断桨叶。** |
| »is\_enable | 是否开启模拟器任务 | enum\_int | {"0":"不开启","1":"开启"} | 当次任务打开或关闭模拟器 |
| »latitude | 纬度 | double | {"max":"90.0","min":"-90.0"} |  |
| »longitude | 经度 | double | {"max":"180.0","min":"-180.0"} |  |
| flight\_safety\_advance\_check | 飞行安全预检查 | bool | {"0":"关闭","1":"开启"} | 设置一键起飞和航线任务中的飞行安全是否预先检查。此字段为可选，默认为0，值为0表示关闭，1表示开启。飞行安全预先检查表示: 飞行器执行任务前，检查自身作业区文件是否与云端一致，如果不一致则拉取文件更新，如果一致则不处理 |
| exit\_wayline\_when\_rc\_lost | 航线失控动作 | enum\_int | {"0":"继续执行航线任务","1":"退出航线任务，执行遥控器失控动作"} | 执行航线时失控了，选择继续执行完航线，还是执行遥控器失控动作；与航线任务同名字段一致。真实报文随一键起飞下发（取值 1） |
| multi\_device\_task | 多机组网信息（单站漫游） | struct |  | 单站漫游场景下发，普通一键起飞无需下发此字段。用于飞行器从起飞机场起飞、途中连接沿途部署的 O4 地面站扩展作业范围、最终返回起飞机场降落。组网时飞行器额外上报 `best_link_gateway`（图传质量最优的网关 SN），客户端据此对上行双份数据融合去重；飞行途中航线 / 指令飞行的指令（如返航）应发往当前持有 `best_link_gateway` 的网关，非 best\_link 的设备只处理白名单指令（`return_home`、`flighttask_stop`、`fly_to_point`、`topo_preset`、`topo_keep_del` 等），其余指令直接丢弃、不回包；远程控制类指令（DRC 杆量 / 急停等）以飞行器 SN 作为 Topic 中的网关 SN 下发。详见 [单站漫游功能页open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/feature-set/dock-feature-set/multi-device.html) |
| »take\_off\_device\_info | 起飞设备信息 | struct |  | 飞机起飞所在的起飞机场 |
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

**Example:**

```json
{
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "data": {
        "flight_id": "d51bf53a-41b3-4db7-ba8a-f6d0bfed9874",
        "max_speed": 14,
        "rc_lost_action": 0,
        "rth_mode": 1,
        "rth_altitude": 100,
        "security_takeoff_height": 100,
        "target_height": 100,
        "target_latitude": 12.23,
        "target_longitude": 12.32,
        "commander_flight_mode": 1,
        "commander_mode_lost_action": 1,
        "commander_flight_height": 80,
        "exit_wayline_when_rc_lost": 1,
        "flight_safety_advance_check": 1
    },
    "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "timestamp": 1654070968655,
	"method": "takeoff_to_point"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**单站漫游场景 Example：**

```json
{
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "data": {
        "flight_id": "ABDEAC21DCADDA",
        "max_speed": 12,
        "rc_lost_action": 0,
        "rth_altitude": 100,
        "security_takeoff_height": 100,
        "target_height": 100,
        "target_latitude": 12.23,
        "target_longitude": 12.32,
        "rth_mode": 1,
        "commander_flight_mode": 1,
        "commander_mode_lost_action": 1,
        "commander_flight_height": 80,
        "flight_safety_advance_check": 1,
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
    "timestamp": 1654070968655,
    "method": "takeoff_to_point"
}
```

**Method:** takeoff\_to\_point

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
	"method": "takeoff_to_point"
}
```

## fly\_to 任务信息查询（多机场景）

**注意：** 设备收到飞行器广播的 fly\_to 进度但未匹配到本地任务 id 时，会主动向云平台查询一次任务信息。

**Topic:** thing/product/ _{gateway\_sn}_/requests

**Direction:** up

**Method:** query\_method\_data

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| drone sn | 飞机 SN | text |  | 字段名 "drone sn" 含空格 |
| track\_id | 航迹 ID | text |  |  |

**Example:**

```json
{
    "bid": "e471f82f-3d48-487c-a6f6-ca0b393d4ed7",
    "data": {
        "drone sn": "1581F7FVD243V0000153",
        "track_id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
    },
    "method": "query_method_data",
    "tid": "2c44e6c8-c37f-46da-bbdc-1b3814eb8928",
    "timestamp": 1698029991045,
    "gateway": "6QCDL870020113"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/requests\_reply

**Direction:** down

**Method:** query\_method\_data

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| flight\_id | 任务 ID | text |  |  |
| fly\_to\_task | fly\_to 任务信息 | struct |  |  |
| »id | 任务 id | text |  |  |
| »status | 任务状态 | text |  |  |
| »task\_seq | 任务序号 | int |  |  |

**Example:**

```json
{
    "bid": "e471f82f-3d48-487c-a6f6-ca0b393d4ed7",
    "data": {
        "flight_id": "string",
        "fly_to_task": {
            "id": "string",
            "status": "string",
            "task_seq": 0
        }
    },
    "method": "query_method_data",
    "tid": "2c44e6c8-c37f-46da-bbdc-1b3814eb8928",
    "timestamp": 1698029991045,
    "gateway": "6QCDL870020113"
}
```

## 负载控制—视频存储设置

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** video\_storage\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| video\_storage\_settings | 视频存储设置集合 | array | {"size": -, "item\_type": enum\_string} | 视频存储类型{current, wide, zoom, ir}，可多选 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"payload_index": "39-0-7",
		"video_storage_settings": [\
			"current",\
			"wide",\
			"zoom",\
			"ir"\
		]
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "video_storage_set"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** video\_storage\_set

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
	"method": "video_storage_set"
}
```

## 负载控制—双击成为 AIM

双击 aim 功能为在相机镜头的视野范围内，双击镜头中的目标点，该目标点将成为镜头视野的中心

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_aim

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| camera\_type | 相机类型 | enum\_string | {"ir":"红外","wide":"广角","zoom":"变焦"} |  |
| locked | 机头和云台的相对关系是否锁定 | bool | {"false":"仅云台转，机身不转","true":"锁定机头，云台和机身一起转"} |  |
| x | 目标坐标 x | double | {"max":1,"min":0} | 目标坐标 x，以镜头的左上角为坐标中心点，水平方向为 x |
| y | 目标坐标 y | double | {"max":1,"min":0} | 目标坐标 y，以镜头的左上角为坐标中心点，竖直方向为 y |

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

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_aim"
}
```

## 负载控制—相机曝光模式设置

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_exposure\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| camera\_type | 相机类型 | enum\_string | {"wide":"广角","zoom":"变焦"} | 相机类型枚举 |
| exposure\_mode | 曝光模式 | enum\_int | {"1":"自动","2":"快门优先曝光","3":"光圈优先曝光","4":"手动曝光"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"camera_type": "zoom",
		"exposure_mode": 1,
		"payload_index": "39-0-7"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_exposure_mode_set"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_exposure\_mode\_set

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
	"method": "camera_exposure_mode_set"
}
```

## 负载控制—相机曝光值调节

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_exposure\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| camera\_type | 相机类型 | enum\_string | {"wide":"广角","zoom":"变焦"} |  |
| exposure\_value | 曝光值 | enum\_string | {"1":"-5.0EV","2":"-4.7EV","3":"-4.3EV","4":"-4.0EV","5":"-3.7EV","6":"-3.3EV","7":"-3.0EV","8":"-2.7EV","9":"-2.3EV","10":"-2.0EV","11":"-1.7EV","12":"-1.3EV","13":"-1.0EV","14":"-0.7EV","15":"-0.3EV","16":"0EV","17":"0.3EV","18":"0.7EV","19":"1.0EV","20":"1.3EV","21":"1.7EV","22":"2.0EV","23":"2.3EV","24":"2.7EV","25":"3.0EV","26":"3.3EV","27":"3.7EV","28":"4.0EV","29":"4.3EV","30":"4.7EV","31":"5.0EV","255":"FIXED"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"camera_type": "zoom",
		"exposure_value": 5,
		"payload_index": "39-0-7"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_exposure_set"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_exposure\_set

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
	"method": "camera_exposure_set"
}
```

## 负载控制—变焦

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_focal\_length\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| camera\_type | 相机类型 | enum\_string | {"ir":"红外","wide":"广角","zoom":"变焦"} | 相机类型枚举 |
| zoom\_factor | 变焦倍数 | double | {"max":200,"min":2} | 变焦倍数，可见光是2-200，红外是2-20 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"camera_type": "zoom",
		"payload_index": "39-0-7",
		"zoom_factor": 5
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_focal_length_set"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_focal\_length\_set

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
	"method": "camera_focal_length_set"
}
```

## 负载控制—相机对焦模式设置

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_focus\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| camera\_type | 相机类型 | enum\_string | {"wide":"广角","zoom":"变焦"} | 相机类型枚举，注意: Matrice 30 系列飞行器只支持 zoom 镜头下配置该参数 |
| focus\_mode | 对焦模式 | enum\_int | {"0":"MF","1":"AFS","2":"AFC"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"camera_type": "zoom",
		"focus_mode": 1,
		"payload_index": "39-0-7"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_focus_mode_set"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_focus\_mode\_set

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
	"method": "camera_focus_mode_set"
}
```

## 负载控制—相机对焦值设置

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_focus\_value\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| camera\_type | 相机类型 | enum\_string | {"wide":"广角","zoom":"变焦"} | 相机类型枚举，注意: Matrice 30 系列飞行器只支持 zoom 镜头下配置该参数 |
| focus\_value | 对焦值 | int |  | 对焦值，范围参见飞行器物模型属性 zoom\_max\_focus\_value 和 zoom\_min\_focus\_value |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"camera_type": "zoom",
		"focus_value": 5,
		"payload_index": "39-0-7"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_focus_value_set"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_focus\_value\_set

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
	"method": "camera_focus_value_set"
}
```

## 负载控制-框选变焦

框选变焦功能为在相机镜头的视野范围内，框选镜头中的目标区域，将会自动把画面切过去自动变焦+转云台

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_frame\_zoom

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  |  |
| camera\_type | 相机类型 | enum\_string | {"ir":"红外","wide":"广角","zoom":"变焦"} |  |
| locked | 机头和云台的相对关系是否锁定 | bool | {"0":"仅云台转，机身不转","1":"锁定机头，云台和机身一起转"} |  |
| x | 目标框左上角点坐标x | float | {"max":"1","min":"0","step":"0.000001","unit\_name":"无 / "} |  |
| y | 目标框左上角点坐标y | float | {"max":"1","min":"0","step":"0.000001","unit\_name":"无 / "} |  |
| width | 目标框宽度 | float | {"max":"1","min":"0","step":"0.000001","unit\_name":"无 / "} |  |
| height | 目标框高度 | float | {"max":"1","min":"0","step":"0.000001","unit\_name":"无 / "} |  |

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
| result | 返回码 | int |  |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_frame_zoom"
}
```

## 负载控制—Look At

lookat 功能指飞行器将从当前朝向转向实际经纬高度指定的点，在 M30/M30T 机型上建议使用锁定机头的方式，仅云台转动场景下在抵达云台限位角后 lookat 功能将出现异常

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_look\_at

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| locked | 机头和云台的相对关系是否锁定 | bool | {"false":"仅云台转，机身不转","true":"锁定机头，云台和机身一起转"} |  |
| latitude | 目标点纬度 | double | {"max":90,"min":-90} | 角度值。南纬是负，北纬是正，精度到小数点后6位。 |
| longitude | 目标点经度 | double | {"max":180,"min":-180} | 角度值。东经是正，西经是负，精度到小数点后6位。 |
| height | 目标点高度 | float | {"max":10000,"min":2,"step":0.1,"unit\_name":"米 / m"} | 目标点高度（椭球高） |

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

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_look_at"
}
```

## 负载控制—切换相机模式

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_mode\_switch

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| camera\_mode | 相机模式 | enum\_int | {"0":"拍照","1":"录像","2":"智能低光","3":"全景拍照"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"camera_mode": 0,
		"payload_index": "39-0-7"
	},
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

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_mode_switch"
}
```

## 负载控制—停止拍照

停止拍照指令，目前仅支持全景拍照模式

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_photo\_stop

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"payload_index": "39-0-7"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_photo_stop"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_photo\_stop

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
	"method": "camera_photo_stop"
}
```

## 负载控制—开始拍照

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_photo\_take

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"payload_index": "39-0-7"
	},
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
| »status | 任务状态 | enum\_string | {"in\_progress":"执行中"} | 当全景拍照或其他持续性拍照行为时会上报状态信息，表达后续会有持续的进度事件上报，详细内容请查看 camera\_photo\_take\_progress 事件 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_photo_take"
}
```

## 负载控制—点对焦

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_point\_focus\_action

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| camera\_type | 相机类型 | enum\_string | {"wide":"广角","zoom":"变焦"} | 相机类型枚举，注意: Matrice 30 系列飞行器只支持 zoom 镜头下配置该参数 |
| x | 对焦点坐标 x | double | {"max":1,"min":0} | 以镜头的左上角为坐标中心点，水平方向为 x |
| y | 对焦点坐标 y | double | {"max":1,"min":0} | 以镜头的左上角为坐标中心点，竖直方向为 y |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"camera_type": "zoom",
		"payload_index": "39-0-7",
		"x": 0.5,
		"y": 0.5
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_point_focus_action"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_point\_focus\_action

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
	"method": "camera_point_focus_action"
}
```

## 负载控制—开始录像

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_recording\_start

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"payload_index": "39-0-7"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_recording_start"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_recording\_start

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
	"method": "camera_recording_start"
}
```

## 负载控制—停止录像

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_recording\_stop

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"payload_index": "39-0-7"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_recording_stop"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_recording\_stop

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
	"method": "camera_recording_stop"
}
```

## 负载控制—画面拖动控制

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_screen\_drag

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| locked | 机头和云台的相对关系是否锁定 | bool | {"false":"仅云台转，机身不转","true":"锁定机头，云台和机身一起转"} |  |
| pitch\_speed | 云台 pitch 速度 | double | {"unit\_name":"度每秒 / degree/s"} | 云台 pitch 速度 |
| yaw\_speed | 云台 yaw 速度 | double | {"unit\_name":"度每秒 / degree/s"} | 云台 yaw 速度，仅不锁机头时才生效 |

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

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_screen_drag"
}
```

## 负载控制—分屏

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_screen\_split

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| enable | 是否使能分屏 | bool |  | 开启还是关闭分屏 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"enable": true,
		"payload_index": "39-0-7"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "camera_screen_split"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** camera\_screen\_split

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
	"method": "camera_screen_split"
}
```

## 负载控制—重置云台

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** gimbal\_reset

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 负载编号 | text |  | 负载编号，相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| reset\_mode | 重置模式类型 | enum\_int | {"0":"回中","1":"向下","2":"偏航回中","3":"俯仰向下"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"payload_index": "39-0-7",
		"reset_mode": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "gimbal_reset"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** gimbal\_reset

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
	"method": "gimbal_reset"
}
```

## 负载控制—照片存储设置

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** photo\_storage\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| photo\_storage\_settings | 照片存储设置集合 | array | {"size": -, "item\_type": enum\_string} | 拍照存储类型{current, vision, ir}，可多选 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"payload_index": "39-0-7",
		"photo_storage_settings": [\
			"current",\
			"vision",\
			"ir"\
		]
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "photo_storage_set"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** photo\_storage\_set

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
	"method": "photo_storage_set"
}
```

## 负载控制—红外测温区域设置

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** ir\_metering\_area\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| x | 测温区域左上角点坐标 x | double | {"max":1,"min":0} | 以镜头的左上角为坐标中心点，水平方向为 x |
| y | 测温区域左上角点坐标 y | double | {"max":1,"min":0} | 以镜头的左上角为坐标中心点，竖直方向为 y |
| width | 测温区域宽度 | double | {"max":1,"min":0} |  |
| height | 测温区域高度 | double | {"max":1,"min":0} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"height": 0.5,
		"payload_index": "39-0-7",
		"width": 0.5,
		"x": 0.5,
		"y": 0.5
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "ir_metering_area_set"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** ir\_metering\_area\_set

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
	"method": "ir_metering_area_set"
}
```

# DRC

## 负载控制—红外测温模式设置

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** ir\_metering\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| mode | 测温模式 | enum\_int | {"0":"关闭测温","1":"点测温","2":"区域测温"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"mode": 1,
		"payload_index": "39-0-7"
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "ir_metering_mode_set"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** ir\_metering\_mode\_set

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
	"method": "ir_metering_mode_set"
}
```

## 负载控制—红外测温点设置

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** ir\_metering\_point\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| x | 测温点坐标 x | double | {"max":1,"min":0} | 以镜头的左上角为坐标中心点，水平方向为 x |
| y | 测温点坐标 y | double | {"max":1,"min":0} | 以镜头的左上角为坐标中心点，竖直方向为 y |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"payload_index": "39-0-7",
		"x": 0.5,
		"y": 0.5
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "ir_metering_point_set"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** ir\_metering\_point\_set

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
	"method": "ir_metering_point_set"
}
```

## 喊话器-开始播放音频

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** speaker\_audio\_play\_start

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | psdk 负载设备索引 | int | {"min":0} |  |
| file | 音频文件 | struct |  |  |
| »name | 文件名 | text | {} |  |
| »url | 文件下载链接 | text | {} |  |
| »md5 | 音频文件的md5校验和, 用作机场唯一标识 | text |  |  |
| »format | 喊话器输入文件格式 | enum\_string | {"pcm":"pcm 格式"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
	"data": {
		"file": {
			"format": "pcm",
			"md5": "b38257017001f45ec064b5157b2e4416",
			"name": "20230720162718",
			"url": "https://example.com/5a6f9d4b-2a38-4b4b-86f9-3a678da0bf4a/3dd27366-bf21-41a7-9f07-62b74f2e93a7/fe2f2474-720a-4122-a552-010e1ed08920/20230720162718.webm.pcm"
		},
		"psdk_index": 2
	},
	"method": "speaker_audio_play_start",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
	"timestamp": 1689912303287
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** speaker\_audio\_play\_start

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "speaker_audio_play_start"
}
```

## 喊话器-设置播放模式

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** speaker\_play\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | psdk 负载设备索引 | int | {"max":3,"min":0,"step":1} |  |
| play\_mode | 喊话器播放模式 | enum\_int | {"0":"单次播放","1":"循环播放(单曲)"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
	"data": {
		"play_mode": 1,
		"psdk_index": 2
	},
	"method": "speaker_play_mode_set",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
	"timestamp": 1689842974113
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** speaker\_play\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "speaker_play_mode_set"
}
```

## 喊话器-停止播放

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** speaker\_play\_stop

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | psdk 负载设备索引 | int | {"min":0} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
	"data": {
		"psdk_index": 2
	},
	"method": "speaker_play_stop",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
	"timestamp": 1689748815503
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** speaker\_play\_stop

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "speaker_play_stop"
}
```

## 喊话器-设置音量

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** speaker\_play\_volume\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | psdk 负载设备索引 | int | {"max":3,"min":0,"step":1} |  |
| play\_volume | 喊话器音量 | int | {"max":100,"min":0,"step":1} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
	"data": {
		"play_volume": 13,
		"psdk_index": 2
	},
	"method": "speaker_play_volume_set",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
	"timestamp": 1689842989237
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** speaker\_play\_volume\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "speaker_play_volume_set"
}
```

## 喊话器-重新播放

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** speaker\_replay

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | psdk 负载设备索引 | int | {"min":0} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
	"data": {
		"psdk_index": 2
	},
	"method": "speaker_replay",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
	"timestamp": 1689748764875
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** speaker\_replay

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "speaker_replay"
}
```

## 喊话器-开始播放TTS文本

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** speaker\_tts\_play\_start

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | psdk 负载设备索引 | int | {"min":0} |  |
| tts | tts 文本 | struct |  |  |
| »name | 文件名 | text | {} |  |
| »text | 文本内容 | text | {} |  |
| »md5 | 文件内容的md5校验和, 用作机场唯一标识 | text |  |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
	"data": {
		"psdk_index": 2,
		"tts": {
			"md5": "0bfb9bceee974f41a6ddfd81521bd795",
			"name": "1111",
			"text": "1111"
		}
	},
	"method": "speaker_tts_play_start",
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
	"timestamp": 1689860575397
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** speaker\_tts\_play\_start

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"result": 0
	},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "speaker_tts_play_start"
}
```

请问您的文档阅读体验如何？

- [flyto 执行结果事件通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#flyto-%E6%89%A7%E8%A1%8C%E7%BB%93%E6%9E%9C%E4%BA%8B%E4%BB%B6%E9%80%9A%E7%9F%A5)
- [DRC-飞行控制无效原因通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#drc-%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E6%97%A0%E6%95%88%E5%8E%9F%E5%9B%A0%E9%80%9A%E7%9F%A5)
- [避障记录上报事件通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E9%81%BF%E9%9A%9C%E8%AE%B0%E5%BD%95%E4%B8%8A%E6%8A%A5%E4%BA%8B%E4%BB%B6%E9%80%9A%E7%9F%A5)
- [飞行控制—POI 环绕状态信息通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E2%80%94poi-%E7%8E%AF%E7%BB%95%E7%8A%B6%E6%80%81%E4%BF%A1%E6%81%AF%E9%80%9A%E7%9F%A5)
- [一键起飞结果事件通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E4%B8%80%E9%94%AE%E8%B5%B7%E9%A3%9E%E7%BB%93%E6%9E%9C%E4%BA%8B%E4%BB%B6%E9%80%9A%E7%9F%A5)
- [上报拍照进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E4%B8%8A%E6%8A%A5%E6%8B%8D%E7%85%A7%E8%BF%9B%E5%BA%A6)
- [喊话器-音频播放进度通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E9%9F%B3%E9%A2%91%E6%92%AD%E6%94%BE%E8%BF%9B%E5%BA%A6%E9%80%9A%E7%9F%A5)
- [喊话器-tts播放进度通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E5%96%8A%E8%AF%9D%E5%99%A8-tts%E6%92%AD%E6%94%BE%E8%BF%9B%E5%BA%A6%E9%80%9A%E7%9F%A5)
- [进入指令飞行控制模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%BF%9B%E5%85%A5%E6%8C%87%E4%BB%A4%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E6%A8%A1%E5%BC%8F)
- [飞行控制权抢夺](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E6%9D%83%E6%8A%A2%E5%A4%BA)
- [flyto 飞向目标点](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#flyto-%E9%A3%9E%E5%90%91%E7%9B%AE%E6%A0%87%E7%82%B9)
- [结束 flyto 飞向目标点任务](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E7%BB%93%E6%9D%9F-flyto-%E9%A3%9E%E5%90%91%E7%9B%AE%E6%A0%87%E7%82%B9%E4%BB%BB%E5%8A%A1)
- [更新 flyto 目标点](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E6%9B%B4%E6%96%B0-flyto-%E7%9B%AE%E6%A0%87%E7%82%B9)
- [负载控制权抢夺](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E6%9D%83%E6%8A%A2%E5%A4%BA)
- [飞行控制—POI 环绕速度设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E2%80%94poi-%E7%8E%AF%E7%BB%95%E9%80%9F%E5%BA%A6%E8%AE%BE%E7%BD%AE)
- [飞行控制—进入 POI 环绕模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E2%80%94%E8%BF%9B%E5%85%A5-poi-%E7%8E%AF%E7%BB%95%E6%A8%A1%E5%BC%8F)
- [飞行控制—退出 POI 环绕模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E2%80%94%E9%80%80%E5%87%BA-poi-%E7%8E%AF%E7%BB%95%E6%A8%A1%E5%BC%8F)
- [一键起飞](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E4%B8%80%E9%94%AE%E8%B5%B7%E9%A3%9E)
- [fly\_to 任务信息查询（多机场景）](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#fly-to-%E4%BB%BB%E5%8A%A1%E4%BF%A1%E6%81%AF%E6%9F%A5%E8%AF%A2-%E5%A4%9A%E6%9C%BA%E5%9C%BA%E6%99%AF)
- [负载控制—视频存储设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E8%A7%86%E9%A2%91%E5%AD%98%E5%82%A8%E8%AE%BE%E7%BD%AE)
- [负载控制—双击成为 AIM](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%8F%8C%E5%87%BB%E6%88%90%E4%B8%BA-aim)
- [负载控制—相机曝光模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E6%9B%9D%E5%85%89%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)
- [负载控制—相机曝光值调节](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E6%9B%9D%E5%85%89%E5%80%BC%E8%B0%83%E8%8A%82)
- [负载控制—变焦](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%8F%98%E7%84%A6)
- [负载控制—相机对焦模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E5%AF%B9%E7%84%A6%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)
- [负载控制—相机对焦值设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E5%AF%B9%E7%84%A6%E5%80%BC%E8%AE%BE%E7%BD%AE)
- [负载控制-框选变焦](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6-%E6%A1%86%E9%80%89%E5%8F%98%E7%84%A6)
- [负载控制—Look At](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94look-at)
- [负载控制—切换相机模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%88%87%E6%8D%A2%E7%9B%B8%E6%9C%BA%E6%A8%A1%E5%BC%8F)
- [负载控制—停止拍照](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%81%9C%E6%AD%A2%E6%8B%8D%E7%85%A7)
- [负载控制—开始拍照](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%BC%80%E5%A7%8B%E6%8B%8D%E7%85%A7)
- [负载控制—点对焦](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%82%B9%E5%AF%B9%E7%84%A6)
- [负载控制—开始录像](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%BC%80%E5%A7%8B%E5%BD%95%E5%83%8F)
- [负载控制—停止录像](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%81%9C%E6%AD%A2%E5%BD%95%E5%83%8F)
- [负载控制—画面拖动控制](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%94%BB%E9%9D%A2%E6%8B%96%E5%8A%A8%E6%8E%A7%E5%88%B6)
- [负载控制—分屏](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%88%86%E5%B1%8F)
- [负载控制—重置云台](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E9%87%8D%E7%BD%AE%E4%BA%91%E5%8F%B0)
- [负载控制—照片存储设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%85%A7%E7%89%87%E5%AD%98%E5%82%A8%E8%AE%BE%E7%BD%AE)
- [负载控制—红外测温区域设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E6%B5%8B%E6%B8%A9%E5%8C%BA%E5%9F%9F%E8%AE%BE%E7%BD%AE)
- [负载控制—红外测温模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E6%B5%8B%E6%B8%A9%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)
- [负载控制—红外测温点设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E6%B5%8B%E6%B8%A9%E7%82%B9%E8%AE%BE%E7%BD%AE)
- [喊话器-开始播放音频](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E5%BC%80%E5%A7%8B%E6%92%AD%E6%94%BE%E9%9F%B3%E9%A2%91)
- [喊话器-设置播放模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E8%AE%BE%E7%BD%AE%E6%92%AD%E6%94%BE%E6%A8%A1%E5%BC%8F)
- [喊话器-停止播放](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E5%81%9C%E6%AD%A2%E6%92%AD%E6%94%BE)
- [喊话器-设置音量](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E8%AE%BE%E7%BD%AE%E9%9F%B3%E9%87%8F)
- [喊话器-重新播放](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E9%87%8D%E6%96%B0%E6%92%AD%E6%94%BE)
- [喊话器-开始播放TTS文本](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/ground-station/o4/drc.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E5%BC%80%E5%A7%8B%E6%92%AD%E6%94%BEtts%E6%96%87%E6%9C%AC)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了