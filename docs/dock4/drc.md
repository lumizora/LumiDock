# 指令飞行

2026-11-05

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/20.dock/30.dock4/110.drc.md)

- [避障记录上报事件通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E9%81%BF%E9%9A%9C%E8%AE%B0%E5%BD%95%E4%B8%8A%E6%8A%A5%E4%BA%8B%E4%BB%B6%E9%80%9A%E7%9F%A5)
- [flyto 执行结果事件通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#flyto-%E6%89%A7%E8%A1%8C%E7%BB%93%E6%9E%9C%E4%BA%8B%E4%BB%B6%E9%80%9A%E7%9F%A5)
- [一键起飞结果事件通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E4%B8%80%E9%94%AE%E8%B5%B7%E9%A3%9E%E7%BB%93%E6%9E%9C%E4%BA%8B%E4%BB%B6%E9%80%9A%E7%9F%A5)
- [DRC 链路状态通知（已废弃）](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E9%93%BE%E8%B7%AF%E7%8A%B6%E6%80%81%E9%80%9A%E7%9F%A5-%E5%B7%B2%E5%BA%9F%E5%BC%83)
- [DRC-飞行控制无效原因通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E6%97%A0%E6%95%88%E5%8E%9F%E5%9B%A0%E9%80%9A%E7%9F%A5)
- [上报拍照进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E4%B8%8A%E6%8A%A5%E6%8B%8D%E7%85%A7%E8%BF%9B%E5%BA%A6)
- [POI 环绕状态通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#poi-%E7%8E%AF%E7%BB%95%E7%8A%B6%E6%80%81%E9%80%9A%E7%9F%A5)
- [飞行控制权抢夺](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E6%9D%83%E6%8A%A2%E5%A4%BA)
- [负载控制权抢夺](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E6%9D%83%E6%8A%A2%E5%A4%BA)
- [进入指令飞行控制模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%BF%9B%E5%85%A5%E6%8C%87%E4%BB%A4%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E6%A8%A1%E5%BC%8F)
- [退出指令飞行控制模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E9%80%80%E5%87%BA%E6%8C%87%E4%BB%A4%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E6%A8%A1%E5%BC%8F)
- [一键起飞](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E4%B8%80%E9%94%AE%E8%B5%B7%E9%A3%9E)
- [flyto 飞向目标点](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#flyto-%E9%A3%9E%E5%90%91%E7%9B%AE%E6%A0%87%E7%82%B9)
- [结束 flyto 飞向目标点任务](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E7%BB%93%E6%9D%9F-flyto-%E9%A3%9E%E5%90%91%E7%9B%AE%E6%A0%87%E7%82%B9%E4%BB%BB%E5%8A%A1)
- [更新 flyto 目标点](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E6%9B%B4%E6%96%B0-flyto-%E7%9B%AE%E6%A0%87%E7%82%B9)
- [负载控制-框选变焦](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6-%E6%A1%86%E9%80%89%E5%8F%98%E7%84%A6)
- [负载控制—切换相机模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%88%87%E6%8D%A2%E7%9B%B8%E6%9C%BA%E6%A8%A1%E5%BC%8F)
- [负载控制—开始拍照](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%BC%80%E5%A7%8B%E6%8B%8D%E7%85%A7)
- [负载控制—停止拍照](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%81%9C%E6%AD%A2%E6%8B%8D%E7%85%A7)
- [负载控制—开始录像](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%BC%80%E5%A7%8B%E5%BD%95%E5%83%8F)
- [负载控制—停止录像](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%81%9C%E6%AD%A2%E5%BD%95%E5%83%8F)
- [负载控制—画面拖动控制](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%94%BB%E9%9D%A2%E6%8B%96%E5%8A%A8%E6%8E%A7%E5%88%B6)
- [负载控制—双击成为 AIM](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%8F%8C%E5%87%BB%E6%88%90%E4%B8%BA-aim)
- [负载控制—变焦](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%8F%98%E7%84%A6)
- [负载控制—重置云台](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E9%87%8D%E7%BD%AE%E4%BA%91%E5%8F%B0)
- [负载控制—Look At](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94look-at)
- [负载控制—分屏](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%88%86%E5%B1%8F)
- [负载控制—照片存储设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%85%A7%E7%89%87%E5%AD%98%E5%82%A8%E8%AE%BE%E7%BD%AE)
- [负载控制—视频存储设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E8%A7%86%E9%A2%91%E5%AD%98%E5%82%A8%E8%AE%BE%E7%BD%AE)
- [负载控制—相机曝光模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E6%9B%9D%E5%85%89%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)
- [负载控制—相机曝光值调节](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E6%9B%9D%E5%85%89%E5%80%BC%E8%B0%83%E8%8A%82)
- [负载控制—相机对焦模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E5%AF%B9%E7%84%A6%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)
- [负载控制—相机对焦值设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E5%AF%B9%E7%84%A6%E5%80%BC%E8%AE%BE%E7%BD%AE)
- [负载控制—点对焦](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%82%B9%E5%AF%B9%E7%84%A6)
- [负载控制—红外测温模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E6%B5%8B%E6%B8%A9%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)
- [负载控制—红外测温点设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E6%B5%8B%E6%B8%A9%E7%82%B9%E8%AE%BE%E7%BD%AE)
- [负载控制—红外测温区域设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E6%B5%8B%E6%B8%A9%E5%8C%BA%E5%9F%9F%E8%AE%BE%E7%BD%AE)
- [进入 POI 环绕](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%BF%9B%E5%85%A5-poi-%E7%8E%AF%E7%BB%95)
- [退出 POI 环绕](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E9%80%80%E5%87%BA-poi-%E7%8E%AF%E7%BB%95)
- [设置 POI 环绕速度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%AE%BE%E7%BD%AE-poi-%E7%8E%AF%E7%BB%95%E9%80%9F%E5%BA%A6)
- [飞行器急停](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E9%A3%9E%E8%A1%8C%E5%99%A8%E6%80%A5%E5%81%9C)
- [DRC-杆量控制](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E6%9D%86%E9%87%8F%E6%8E%A7%E5%88%B6)
- [DRC-飞行控制（已废弃）](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6-%E5%B7%B2%E5%BA%9F%E5%BC%83)
- [DRC-飞行器急停](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E9%A3%9E%E8%A1%8C%E5%99%A8%E6%80%A5%E5%81%9C)
- [DRC-设置飞行最大速度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E8%AE%BE%E7%BD%AE%E9%A3%9E%E8%A1%8C%E6%9C%80%E5%A4%A7%E9%80%9F%E5%BA%A6)
- [DRC-心跳](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E5%BF%83%E8%B7%B3)
- [DRC-避障信息上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E9%81%BF%E9%9A%9C%E4%BF%A1%E6%81%AF%E4%B8%8A%E6%8A%A5)
- [DRC-图传链路延时信息上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E5%9B%BE%E4%BC%A0%E9%93%BE%E8%B7%AF%E5%BB%B6%E6%97%B6%E4%BF%A1%E6%81%AF%E4%B8%8A%E6%8A%A5)
- [DRC-高频 osd 信息上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E9%AB%98%E9%A2%91-osd-%E4%BF%A1%E6%81%AF%E4%B8%8A%E6%8A%A5)

# Event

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
| »type | 避障点类型 | enum\_int | {"0":"绕行开始（飞控映射到航线上）","1":"绕行结束（飞控映射到航线上）","2":"避障刹停（真实物理坐标）","256":"未知"} | 取值 256，表示设备未能给出避障点类型 |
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
	"timestamp": 16540709686556,
	"method": "fly_to_point_progress"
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
	"gateway": "ground_station_sn",
	"need_reply": 1,
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 16540709686556,
	"method": "takeoff_to_point_progress"
}
```

## DRC 链路状态通知（已废弃）

**注意：本协议不再维护且不准确，通过设备属性 `drc_state` 或「DRC-心跳」的收发情况可感知更准确的 DRC 链路状态。**

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** drc\_status\_notify

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| drc\_state | DRC 状态 | enum\_int | {"0":"未连接","1":"连接中","2":"已连接"} |  |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"drc_state": 2,
		"result": 0
	},
	"need_reply": 1,
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "drc_status_notify"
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
| reason | 控制无效原因 | enum\_int | {"0":"遥控器失联","1":"低电量返航","2":"低电量降落","3":"靠近限飞区","4":"遥控器夺权（例如：触发了返航，B控夺权）"} |  |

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

## 上报拍照进度

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** camera\_photo\_take\_progress

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| output | 输出 | struct |  |  |
| »status | 拍照状态 | enum\_string | {"failed":"失败","in\_progress":"执行中","ok":"完成","canceled":"已取消"} | 失败取值为 `failed`；全景拍照支持 `canceled` |
| »progress | 进度 | struct |  |  |
| »»current\_step | 执行步骤 | enum\_int | {"0":"已结束或智能低光拍照中","3000":"全景空闲","3001":"全景准备","3002":"全景拍摄","3003":"全景释放","3004":"全景禁止","3005":"全景合成","68535":"全景状态未知"} | 全景拍照的步骤为 3000 加设备上报的阶段值；智能低光与流程结束统一上报 0。设备给出未知阶段时本字段为 68535，不代表任何正常阶段 |
| »»percent | 进度值 | int | {"max":"100","min":"0","step":"1"} |  |
| »ext | 扩展内容 | struct |  |  |
| »»camera\_mode | 当前相机模式 | enum\_int | {"2":"智能低光","3":"全景拍照"} | 取值 2 |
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

## POI 环绕状态通知

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** poi\_status\_notify

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| status | 环绕状态 | enum\_string | {"in\_progress":"环绕中","ok":"正常结束","failed":"异常结束"} |  |
| reason | 状态或退出原因 | int |  | 环绕过程中一切正常时为 0；设备给出状态提示时为 100 加提示值；退出环绕时为设备给出的退出原因或读取参数时的错误码。 **不能只按 `reason` 是否为 0 判断环绕是否正常结束**，请以 `status` 为准 |
| circle\_radius | 期望环绕半径 | double | {"unit\_name":"米 / m"} | 设备期望的环绕半径，原样上报 |
| circle\_speed | 期望环绕速度 | double | {"unit\_name":"米每秒 / m/s"} | 设备期望的环绕速度，原样上报 |
| max\_circle\_speed | 最大环绕速度 | double | {"unit\_name":"米每秒 / m/s"} | 设备当前允许的最大环绕速度，原样上报 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"status": "in_progress",
		"reason": 0,
		"circle_radius": 30,
		"circle_speed": 2,
		"max_circle_speed": 5
	},
	"need_reply": 0,
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "poi_status_notify"
}
```

# Service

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
| osd\_frequency | OSD 频率 | double | {"max":30,"min":1,"unit\_name":"赫兹 / Hz"} | 设置 OSD 上报频率 |
| hsi\_frequency | HSI 频率 | double | {"max":30,"min":1,"unit\_name":"赫兹 / Hz"} | 设置 HSI 上报频率 |
| default\_frequency | 默认上报频率 | double | {"max":30,"min":1,"unit\_name":"赫兹 / Hz"} | 可选。所有 DRC 上报方法的统一频率，不下发时设备按 3 Hz 处理。下发本字段会覆盖 **所有** 已注册的周期上报项，包括同一报文里的 `osd_frequency` / `hsi_frequency` |
| method\_frequency | 按方法配置的上报频率 | struct |  | 可选。键为上报方法名（如 `osd_info_push`），值为该方法的频率（Hz）。仅对指定的方法生效；无法识别的键会被静默忽略，不会报错 |

**注意：** 三个频率字段的优先级为 `method_frequency` \> `default_frequency` \> `osd_frequency` / `hsi_frequency`，后者被前者覆盖。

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
		"osd_frequency": 10,
		"default_frequency": 3,
		"method_frequency": {
			"osd_info_push": 10,
			"delay_info_push": 1
		}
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

## 退出指令飞行控制模式

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** drc\_mode\_exit

**Data:** null

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "drc_mode_exit"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** drc\_mode\_exit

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
	"method": "drc_mode_exit"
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
| rth\_altitude | 【必填】返航高度 | double | {"max":1500,"min":2,"unit\_name":"米 / m"} | 相对(机场)起飞点的高度，相对高 ALT。机场 4 上本字段为必填，缺失会导致设备解析失败并返回错误码 513。可传小数，设备配置返航时取整到米 |
| rc\_lost\_action | 遥控器失控动作 | enum\_int | {"0":"悬停","1":"着陆(降落)","2":"返航"} | 遥控器失控动作 |
| commander\_mode\_lost\_action | 【必填】指点飞行失控动作 | enum\_int | {"0":"继续执行指点飞行任务","1":"退出指点飞行任务，执行普通失控行为"} |  |
| commander\_flight\_mode | 【必填】指点飞行模式设置值 | enum\_int | {"0":"智能高度飞行","1":"设定高度飞行"} |  |
| commander\_flight\_height | 【必填】指点飞行高度 | float | {"max":3000,"min":2,"step":0.1,"unit\_name":"米 / m"} | 相对(机场)起飞点的高度，相对高 ALT |
| flight\_id | 一键起飞任务 UUID | text |  | 任务 UUID，全局唯一，用于染色，云端区分该值是普通计划任务还是一键起飞任务 |
| max\_speed | 一键起飞的飞行过程中能达到的最大速度 | double | {"max":15,"min":1,"unit\_name":"米每秒 / m/s"} |  |
| speed\_mode | 速度档位 | enum\_int | {"0":"低速","1":"高速"} | 可选，不下发时不改变飞行器当前的速度档位。本字段在起飞流程中延后生效，设置失败 **不会** 体现在本指令的应答里，只能通过 `takeoff_to_point_progress` 的 `status` 变为 `wayline_failed` 感知 |
| cloud\_to\_cloud\_id | 上传凭证标识 | text |  | 可选。本次任务产生的媒体使用哪一份对象存储凭证，取值来自获取上传临时凭证应答中的同名字段；不下发时设备按 `DEFAULT` 处理。详见 [媒体管理open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/media.html) |
| simulate\_mission | 是否在模拟器中执行任务 | struct |  | 可选字段，用于在室内进行模拟任务调试。<br>**注意：进行模拟飞行前，请务必取下桨叶，以防舱盖关闭时夹断桨叶。** |
| »is\_enable | 是否开启模拟器任务 | enum\_int | {"0":"不开启","1":"开启"} | 当次任务打开或关闭模拟器 |
| »latitude | 纬度 | double | {"max":"90.0","min":"-90.0"} |  |
| »longitude | 经度 | double | {"max":"180.0","min":"-180.0"} |  |
| »altitude | 模拟起飞点高度 | double | {"unit\_name":"米 / m"} | 可选，不下发时按 0 处理 |
| flight\_safety\_advance\_check | 飞行安全预检查 | enum\_int | {"0":"关闭","1":"开启"} | 设置一键起飞和航线任务中的飞行安全是否预先检查。可选，默认 0。飞行安全预先检查表示：飞行器执行任务前检查自身作业区文件是否与云端一致，不一致则拉取更新，一致则不处理。 **机场 4 上必须以 JSON 数值下发**，传 JSON 布尔值（`true` / `false`）不会生效，设备按未下发处理 |

**Example:**

```json
{
    "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "data": {
        "flight_id": "ABDEAC21DCADDA",
        "max_speed": 12,
        "speed_mode": 1,
        "cloud_to_cloud_id": "DEFAULT",
        "rc_lost_action": 0,
        "rth_altitude": 100,
        "security_takeoff_height": 100,
        "target_height": 100,
        "target_latitude": 12.23,
        "target_longitude": 12.32,
        "commander_mode_lost_action": 1,
        "commander_flight_height": 80,
        "flight_safety_advance_check": 1
    },
    "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
    "timestamp": 1654070968655,
	"method": "takeoff_to_point"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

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

## flyto 飞向目标点

特别说明：飞行器有最低飞行高度(20m)安全保障机制，如果飞行器相对起飞点高度低于20m，会先上升到20m

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** fly\_to\_point

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| fly\_to\_id | 飞向目标点 ID | text |  |  |
| max\_speed | flyto 的飞行过程中能达到的最大速度 | double | {"max":15,"min":0,"unit\_name":"米每秒 / m/s"} |  |
| speed\_mode | 速度档位 | enum\_int | {"0":"低速","1":"高速"} | 可选，不下发时不改变飞行器当前的速度档位。设备先设速度档位再执行 flyto， **档位设置失败时整条 flyto 指令终止**，应答返回错误码 316049，不会降级为原档位继续飞 |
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
		"speed_mode": 1,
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

**注意：**`speed_mode` 不是本命令的有效参数，请求中附带该字段不会触发速度模式设置。

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** fly\_to\_point\_update

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| max\_speed | 指令飞行过程中能达到的最大速度 | double | {"max":15,"min":1,"unit\_name":"米每秒 / m/s"} |  |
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
| locked | 机头和云台的相对关系是否锁定 | bool | {"false":"仅云台转，机身不转","true":"锁定机头，云台和机身一起转"} | 机场 4 上必须以 JSON 布尔值下发，传 `0` / `1` 不生效 |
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

## 负载控制—切换相机模式

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_mode\_switch

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| camera\_mode | 相机模式 | enum\_int | {"0":"拍照","1":"录像","2":"智能低光","3":"全景拍照","4":"定时拍照"} |  |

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
| result | 返回码 | int |  | 非 0 代表错误。两种拒绝原因：云台已到限位、负载正忙 |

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

## 负载控制—变焦

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_focal\_length\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| camera\_type | 相机类型 | enum\_string | {"ir":"红外","zoom":"变焦"} | 仅支持变焦与红外；传 `wide` 会返回解析错误 |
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

## 负载控制—重置云台

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** gimbal\_reset

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 负载编号 | text |  | 负载编号，相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| reset\_mode | 重置模式类型 | enum\_int | {"0":"回中","1":"向下","2":"偏航回中","3":"俯仰向下"} | `1`（向下）在俯仰向下的同时也会把偏航回中；只需要俯仰向下、保持当前朝向请用 `3` |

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

## 负载控制—Look At

lookat 功能指飞行器将从当前朝向转向实际经纬高度指定的点，建议使用锁定机头的方式；仅云台转动场景下，云台抵达限位角后 lookat 功能将出现异常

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
| result | 返回码 | int |  | 非 0 代表错误。拒绝原因：当前机型或飞行状态不支持 Look At（如尚未起飞、云台已到限位） |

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

## 负载控制—分屏

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_screen\_split

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| enable | 是否使能分屏 | bool |  | `true` 为可见光与红外分屏显示；`false` 为 **仅显示红外**，而不是回到可见光单画面。需要切回可见光请使用切换镜头的相关指令 |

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

## 负载控制—照片存储设置

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** photo\_storage\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| photo\_storage\_settings | 照片存储设置集合 | array | {"size": -, "item\_type": enum\_string} | 拍照存储类型{wide, zoom, ir}，可多选。必须至少设置一个，不支持一个都不设置 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"payload_index": "39-0-7",
		"photo_storage_settings": [\
			"wide",\
			"zoom",\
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

## 负载控制—视频存储设置

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** video\_storage\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| video\_storage\_settings | 视频存储设置集合 | array | {"size": -, "item\_type": enum\_string} | 视频存储类型{current, vision, ir}，可多选， **必须为非空数组**。`vision` 表示可见光，不区分广角与变焦；取值以外的字符串（如 `wide` / `zoom`）会被静默忽略，不会选中任何码流 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"payload_index": "39-0-7",
		"video_storage_settings": [\
			"current",\
			"vision",\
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
| exposure\_value | 曝光值 | enum\_int | {"1":"-5.0EV","2":"-4.7EV","3":"-4.3EV","4":"-4.0EV","5":"-3.7EV","6":"-3.3EV","7":"-3.0EV","8":"-2.7EV","9":"-2.3EV","10":"-2.0EV","11":"-1.7EV","12":"-1.3EV","13":"-1.0EV","14":"-0.7EV","15":"-0.3EV","16":"0EV","17":"0.3EV","18":"0.7EV","19":"1.0EV","20":"1.3EV","21":"1.7EV","22":"2.0EV","23":"2.3EV","24":"2.7EV","25":"3.0EV","26":"3.3EV","27":"3.7EV","28":"4.0EV","29":"4.3EV","30":"4.7EV","31":"5.0EV","255":"FIXED"} |  |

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

## 负载控制—相机对焦模式设置

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_focus\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| camera\_type | 相机类型 | enum\_string | {"wide":"广角","zoom":"变焦"} | 相机类型枚举 |
| focus\_mode | 对焦模式 | enum\_int | {"0":"MF","1":"AFS","2":"AFC","3":"自动对焦后手动精细对焦"} | `3` 表示在自动对焦完成后再手动微调；是否可用取决于镜头 |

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
| camera\_type | 相机类型 | enum\_string | {"wide":"广角","zoom":"变焦"} | 相机类型枚举 |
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

## 负载控制—点对焦

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** camera\_point\_focus\_action

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| camera\_type | 相机类型 | enum\_string | {"wide":"广角","zoom":"变焦"} | 相机类型枚举 |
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

## 进入 POI 环绕

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** poi\_mode\_enter

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| latitude | 目标点纬度 | double | {"max":90,"min":-90,"unit\_name":"度 / °"} | 必填 |
| longitude | 目标点经度 | double | {"max":180,"min":-180,"unit\_name":"度 / °"} | 必填 |
| height | 目标点高度 | double | {"unit\_name":"米 / m"} | 必填。与经纬度一起构成环绕中心的三维位置 |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"latitude": 22.5,
		"longitude": 113.9,
		"height": 100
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

## 退出 POI 环绕

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** poi\_mode\_exit

**Data:**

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

## 设置 POI 环绕速度

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** poi\_circle\_speed\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| circle\_speed | 环绕速度 | double | {"unit\_name":"米每秒 / m/s"} | 必填。云端下发的取值直接透传给飞行器，接口层不做上下限校验；实际可用范围与速度方向的表示方式取决于机型能力，可参考「POI 环绕状态通知」上报的 `max_circle_speed` |

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {
		"circle_speed": 2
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

## 飞行器急停

**Topic:** thing/product/ _{gateway\_sn}_/services

**Direction:** down

**Method:** emergency\_stop

**Data:**

**Example:**

```json
{
	"bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"data": {},
	"tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx",
	"timestamp": 1654070968655,
	"method": "emergency_stop"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/services\_reply

**Direction:** up

**Method:** emergency\_stop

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
	"method": "emergency_stop"
}
```

# DRC

## DRC-杆量控制

建立DRC链路之后，可通过“DRC-杆量控制”指令控制飞行器和云台姿态。发送频率需要保持5-10hz，才能比较精准地控制飞行器的运动。本协议无回包机制。

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** stick\_control

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| roll | 横滚通道 | int | {"max":"1684","min":"364","unit\_name":""} | 对应遥控器A通道，控制飞行器横滚（表现为左右平移）。杆量范围\[1024±660\]，1024为中值（无动作），数值增大表示向右倾斜，减小表示向左倾斜。 |
| pitch | 俯仰通道 | int | {"max":"1684","min":"364","unit\_name":""} | 对应遥控器E通道，控制飞行器俯仰（表现为前后平移）。杆量范围\[1024±660\]\*\*，1024为中值（无动作），数值增大表示向前俯冲，减小表示向后抬头。 |
| throttle | 升降通道 | int | {"max":"1684","min":"364","unit\_name":""} | 对应遥控器T通道，控制飞行器升降。杆量范围\[1024±660\]，1024为悬停状态，数值增大表示升高，减小表示降低。 |
| yaw | 偏航通道 | int | {"max":"1684","min":"364","unit\_name":""} | 对应遥控器R通道，控制飞行器偏航（表现为左右旋转）。杆量范围\[1024±660\]，1024为中值（无动作），数值增大表示顺时针旋转，减小表示逆时针旋转。 |
| gimbal\_pitch | 云台俯仰通道 | int | {"max":"1684","min":"364","unit\_name":""} | 控制云台俯仰。杆量范围\[1024±660\]，1024 为中值（无动作），数值增大表示云台上仰，减小表示云台下俯。可选，不下发时云台保持当前角度 |

**Example:**

```json
{
    "seq": 1,
    "method": "stick_control",
    "data": {
        "roll": 1024,
        "pitch": 1024,
        "throttle": 1024,
        "yaw": 1024,
        "gimbal_pitch": 1024
    }
}
```

## DRC-飞行控制（已废弃）

**注意：本协议已不再维护，使用“DRC-杆量控制”可获得更好的响应性能。**

进入指令飞行模式后允许通过该指令控制飞行器航行方向与速度，发送的频率需要保持在 **5-10hz** 以内让设备能够比较精准的控制速度变化与方向。

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drone\_control

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| seq | 命令序号 | int |  | 递增的序号，保证指令顺序执行。若 x、y、h、w 参数发生变化，seq 需要从 0 开始增长。 |
| x | 前进后退方向的速度 | double | {"max":17,"min":-17,"unit\_name":"米每秒 / m/s"} | 前进后退的最大速度，负值表示向后移动 |
| y | 左右方向的速度 | double | {"max":17,"min":-17,"unit\_name":"米每秒 / m/s"} | 左右移动的最大速度，负值表示向左移动 |
| h | 上下方向的速度 | double | {"max":5,"min":-4,"unit\_name":"米每秒 / m/s"} | 向上向下移动的最大速度，负值表示向下移动 |
| w | 机身角速度 | double | {"max":90,"min":-90,"unit\_name":"度每秒 / degree/s"} | 顺时针与逆时针的最大角速度，负值表示逆时针转动 |
| step\_h | 相对位移 | double | {"unit\_name":"米 / m"} | 可选。在当前高度基础上的相对位移量 |
| freq | 上位机预期下发频率 | int | {"unit\_name":"赫兹 / Hz"} | 可选。云端预期的指令下发频率，供设备做链路延迟自校准，需与 delay\_time 配合使用 |
| delay\_time | 延迟容忍上限 | int | {"unit\_name":"毫秒 / ms"} | 可选。仅当 freq 与 delay\_time 同时非 0 且 seq 不为 0 时生效 |

**Example:**

```json
{
	"data": {
		"h": 2.76,
		"seq": 1,
		"w": 2.86,
		"x": 2.34,
		"y": -2.45
	},
	"method": "drone_control"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drone\_control

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 如果发送成功，则不会有返回码。非 0 代表错误，异常case：没有飞行控制权，没有虚拟摇杆权限，数据包序号不对 |
| output | 输出 | struct |  |  |
| »seq | 命令序号 | int |  | 递增的序号，保证指令顺序执行 |

**Example:**

```json
{
	"data": {
		"output": {
			"seq": -1
		},
		"result": 319033
	},
	"method": "drone_control"
}
```

## DRC-飞行器急停

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drone\_emergency\_stop

**Data:** null

**Example:**

```json
{
	"data": {},
	"method": "drone_emergency_stop"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drone\_emergency\_stop

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

**Example:**

```json
{
	"data": {
		"result": 0
	},
	"method": "drone_emergency_stop"
}
```

## DRC-设置飞行最大速度

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_set\_flying\_max\_speed

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| speed | 飞行速度 | double | {"unit\_name":"米每秒 / m/s"} | 必填 |

**Example:**

```json
{
	"data": {
		"speed": 15
	},
	"method": "drc_set_flying_max_speed"
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_set\_flying\_max\_speed

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |
| seq | 【废弃】命令序号 | int |  | 设备回执携带该字段，云端忽略即可 |

**Example:**

```json
{
	"data": {
		"result": 0,
		"seq": 0
	},
	"method": "drc_set_flying_max_speed",
	"timestamp": 1670415894611
}
```

## DRC-心跳

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** heart\_beat

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| seq | 【废弃】命令序号 | int |  | 递增的序号，保证指令顺序执行 |
| timestamp | 心跳发送时间戳 | int | {"unit\_name":"毫秒 / ms"} | 业务方可以通过心跳协议判断 DRC 链路是否活跃，若一定期间未收到心跳回应可以判定 DRC 链路异常，对于 DRC 异常情况可以发起重试。若超过 8 秒未收到业务方发送的心跳协议，设备将认为 DRC 链路处于空闲并退出 DRC 链路。建议云端以不超过 2 秒的周期发送心跳，为网络抖动留出重试余量 |

**Example:**

```json
{
	"data": {
		"timestamp": 1670415891013
	},
	"method": "heart_beat",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** heart\_beat

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| seq | 【废弃】命令序号 | int |  | 递增的序号，取值与请求一致。设备回复时该字段同时出现在 `data` 内与报文顶层 |
| timestamp | 心跳发送时间戳 | int | {"unit\_name":"毫秒 / ms"} | 业务方可以通过心跳协议判断 DRC 链路是否活跃，若一定期间未收到心跳回应可以判定 DRC 链路异常，对于 DRC 异常情况可以发起重试。若超过 8 秒未收到业务方发送的心跳协议，设备将认为 DRC 链路处于空闲并退出 DRC 链路。建议云端以不超过 2 秒的周期发送心跳，为网络抖动留出重试余量 |

**Example:**

```json
{
	"data": {
		"seq": 1,
		"timestamp": 1670415891013
	},
	"method": "heart_beat",
	"seq": 1,
	"timestamp": 1670415893359
}
```

## DRC-避障信息上报

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** hsi\_info\_push

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| up\_distance | 上方的障碍物距离 | int | {"unit\_name":"毫米 / mm"} |  |
| down\_distance | 下方的障碍物距离 | int | {"unit\_name":"毫米 / mm"} |  |
| up\_enable | 上视避障开关状态 | bool |  |  |
| up\_work | 上视避障工作状态 | bool |  |  |
| down\_enable | 下视避障开关状态 | bool |  |  |
| down\_work | 下视避障工作状态 | bool |  |  |
| left\_enable | 左视避障开关状态 | bool |  |  |
| left\_work | 左视避障工作状态 | bool |  |  |
| right\_enable | 右视避障开关状态 | bool |  |  |
| right\_work | 右视避障工作状态 | bool |  |  |
| front\_enable | 前视避障开关状态 | bool |  |  |
| front\_work | 前视避障工作状态 | bool |  |  |
| back\_enable | 后视避障开关状态 | bool |  |  |
| back\_work | 后视避障工作状态 | bool |  |  |
| vertical\_enable | 垂直避障开关状态 | bool |  |  |
| vertical\_work | 垂直避障工作状态 | bool |  |  |
| horizontal\_enable | 水平避障开关状态 | bool |  |  |
| horizontal\_work | 水平避障工作状态 | bool |  |  |
| around\_distances | 周边的障碍物距离 | array | {"item\_type": int, "sizes": \[0, 4, 360\]} | 水平方向观察点，分布在\[0,360)的角度区间，0对应机头方向正前方，顺时针分布，例如0度为机头正前方，90度为飞行器正右方。每个数值表示该角度上障碍物与飞行器距离，60000 表示该角度没有障碍物。若上报空数组，意味任意角度都无障碍物。若上报 4 个数据的数组，意味该数据为 TOF 避障数据，在水平避障未使能或红外避障失效时上报，譬如夜晚场景。 |\
\
**Example:**\
\
```json\
{\
	"method": "hsi_info_push",\
	"timestamp": 1670415891013,\
	"data": {\
		"up_distance": 10,\
		"down_distance": 10,\
		"around_distances": [\
			10,\
			8,\
			9,\
			16,\
			2\
		],\
		"up_enable": true,\
		"up_work": true,\
		"down_enable": true,\
		"down_work": true,\
		"left_enable": true,\
		"left_work": true,\
		"right_enable": true,\
		"right_work": true,\
		"front_enable": true,\
		"front_work": true,\
		"back_enable": true,\
		"back_work": true,\
		"vertical_enable": true,\
		"vertical_work": true,\
		"horizontal_enable": true,\
		"horizontal_work": true\
	}\
}\
```\
\
## DRC-图传链路延时信息上报\
\
**Topic:** thing/product/ _{gateway\_sn}_/drc/up\
\
**Direction:** up\
\
**Method:** delay\_info\_push\
\
**Data:**\
\
| Column | Name | Type | constraint | Description |\
| --- | --- | --- | --- | --- |\
| sdr\_cmd\_delay | 图传协议命令链路延时 | int | {"unit\_name":"毫秒 / ms"} | 图传协议命令链路延时。取值为 `-1` 表示当前无法获取 |\
| stick\_delay | 杆量链路延时 | int | {"unit\_name":"毫秒 / ms","min":-1} | 杆量指令链路的往返时延，读取第一组 RTT；不可用时上报 `-1` |\
| liveview\_delay\_list | 图传视频码流延时 | array | {"size": -, "item\_type": struct} | 图传视频码流延时，多路码流。未开启直播时不上报本字段 |\
| »video\_id | 码流编号 | text |  | 码流编号 |\
| »liveview\_delay\_time | 码流延时 | int | {"unit\_name":"毫秒 / ms"} | 码流延时 |\
\
**Example:**\
\
```json\
{\
	"data": {\
		"liveview_delay_list": [\
			{\
				"liveview_delay_time": 60,\
				"video_id": "1581BN210004555439234/52-0-0/normal-0"\
			},\
			{\
				"liveview_delay_time": 80,\
				"video_id": "1581BN210004555439234/53-0-0/normal-0"\
			}\
		],\
		"sdr_cmd_delay": 10,\
		"stick_delay": 25\
	},\
	"method": "delay_info_push",\
	"timestamp": 1670415891013\
}\
```\
\
## DRC-高频 osd 信息上报\
\
**Topic:** thing/product/ _{gateway\_sn}_/drc/up\
\
**Direction:** up\
\
**Method:** osd\_info\_push\
\
**Data:**\
\
| Column | Name | Type | constraint | Description |\
| --- | --- | --- | --- | --- |\
| attitude\_head | 飞行器姿态 head 角 | double | {"unit\_name":"度 / °"} | 飞行器姿态 head 角 |\
| latitude | 飞行器纬度 | double | {"unit\_name":"度 / °"} |  |\
| longitude | 飞行器经度 | double | {"unit\_name":"度 / °"} |  |\
| height | 飞行器相对起飞点高度 | double | {"unit\_name":"米 / m"} | 相对起飞点的高度；使用 RTK 起飞时为起飞点的椭球高。需要绝对高度请用 `elevation` |\
| elevation | 飞行器椭球高 | double | {"unit\_name":"米 / m"} | WGS84 椭球高，即飞行器的绝对高度 |\
| ultrasonic\_height | 超声波离地高度 | int | {"unit\_name":"米 / m"} | 设备按整数直接上报，未做单位换算；取值为 `-1` 表示当前未使用超声波测高 |\
| speed\_x | 当前飞行器 x 坐标方向的速度 | double | {"unit\_name":"米每秒 / m/s"} | 当前飞行器 x 坐标方向的速度 |\
| speed\_y | 当前飞行器 y 坐标方向的速度 | double | {"unit\_name":"米每秒 / m/s"} | 当前飞行器 y 坐标方向的速度 |\
| speed\_z | 当前飞行器 z 坐标方向的速度 | double | {"unit\_name":"米每秒 / m/s"} |  |\
| horizontal\_speed | 水平速度 | double | {"unit\_name":"米每秒 / m/s"} | 由 `speed_x` 与 `speed_y` 合成 |\
| vertical\_speed | 垂直速度 | double | {"unit\_name":"米每秒 / m/s"} | 向上为正，与 `speed_z` 符号相反 |\
| home\_distance | 距返航点水平距离 | double | {"unit\_name":"米 / m"} |  |\
| wind\_direction | 风向 | enum\_int | {"0":"无风","1":"正北","2":"东北","3":"东","4":"东南","5":"南","6":"西南","7":"西","8":"西北","65535":"未知"} | 世界坐标系下的风向 |\
| wind\_speed | 风速 | int | {"unit\_name":"分米每秒 / dm/s"} | 本字段为 **整数、单位 dm/s**，与机场属性中以 m/s 上报的风速单位不同，不要直接混用 |\
| gimbal\_pitch | 云台 pitch 角 | double | {"unit\_name":"度 / °"} |  |\
| gimbal\_roll | 云台 roll 角 | double | {"unit\_name":"度 / °"} |  |\
| gimbal\_yaw | 云台 yaw 角 | double | {"unit\_name":"度 / °"} | 已换算到大地坐标系，无需再叠加机头朝向 |\
\
**Example:**\
\
```json\
{\
	"data": {\
		"attitude_head": 60,\
		"gimbal_pitch": 60,\
		"gimbal_roll": 60,\
		"gimbal_yaw": 60,\
		"height": 10,\
		"elevation": 63.5,\
		"ultrasonic_height": -1,\
		"latitude": 10,\
		"longitude": 10,\
		"speed_x": 10,\
		"speed_y": 10,\
		"speed_z": 10,\
		"horizontal_speed": 14.14,\
		"vertical_speed": -10,\
		"home_distance": 120.5,\
		"wind_direction": 1,\
		"wind_speed": 3.2\
	},\
	"timestamp": 1670415891013\
}\
```\
\
请问您的文档阅读体验如何？\
\
- [避障记录上报事件通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E9%81%BF%E9%9A%9C%E8%AE%B0%E5%BD%95%E4%B8%8A%E6%8A%A5%E4%BA%8B%E4%BB%B6%E9%80%9A%E7%9F%A5)\
- [flyto 执行结果事件通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#flyto-%E6%89%A7%E8%A1%8C%E7%BB%93%E6%9E%9C%E4%BA%8B%E4%BB%B6%E9%80%9A%E7%9F%A5)\
- [一键起飞结果事件通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E4%B8%80%E9%94%AE%E8%B5%B7%E9%A3%9E%E7%BB%93%E6%9E%9C%E4%BA%8B%E4%BB%B6%E9%80%9A%E7%9F%A5)\
- [DRC 链路状态通知（已废弃）](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E9%93%BE%E8%B7%AF%E7%8A%B6%E6%80%81%E9%80%9A%E7%9F%A5-%E5%B7%B2%E5%BA%9F%E5%BC%83)\
- [DRC-飞行控制无效原因通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E6%97%A0%E6%95%88%E5%8E%9F%E5%9B%A0%E9%80%9A%E7%9F%A5)\
- [上报拍照进度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E4%B8%8A%E6%8A%A5%E6%8B%8D%E7%85%A7%E8%BF%9B%E5%BA%A6)\
- [POI 环绕状态通知](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#poi-%E7%8E%AF%E7%BB%95%E7%8A%B6%E6%80%81%E9%80%9A%E7%9F%A5)\
- [飞行控制权抢夺](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E6%9D%83%E6%8A%A2%E5%A4%BA)\
- [负载控制权抢夺](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E6%9D%83%E6%8A%A2%E5%A4%BA)\
- [进入指令飞行控制模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%BF%9B%E5%85%A5%E6%8C%87%E4%BB%A4%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E6%A8%A1%E5%BC%8F)\
- [退出指令飞行控制模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E9%80%80%E5%87%BA%E6%8C%87%E4%BB%A4%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E6%A8%A1%E5%BC%8F)\
- [一键起飞](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E4%B8%80%E9%94%AE%E8%B5%B7%E9%A3%9E)\
- [flyto 飞向目标点](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#flyto-%E9%A3%9E%E5%90%91%E7%9B%AE%E6%A0%87%E7%82%B9)\
- [结束 flyto 飞向目标点任务](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E7%BB%93%E6%9D%9F-flyto-%E9%A3%9E%E5%90%91%E7%9B%AE%E6%A0%87%E7%82%B9%E4%BB%BB%E5%8A%A1)\
- [更新 flyto 目标点](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E6%9B%B4%E6%96%B0-flyto-%E7%9B%AE%E6%A0%87%E7%82%B9)\
- [负载控制-框选变焦](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6-%E6%A1%86%E9%80%89%E5%8F%98%E7%84%A6)\
- [负载控制—切换相机模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%88%87%E6%8D%A2%E7%9B%B8%E6%9C%BA%E6%A8%A1%E5%BC%8F)\
- [负载控制—开始拍照](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%BC%80%E5%A7%8B%E6%8B%8D%E7%85%A7)\
- [负载控制—停止拍照](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%81%9C%E6%AD%A2%E6%8B%8D%E7%85%A7)\
- [负载控制—开始录像](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%BC%80%E5%A7%8B%E5%BD%95%E5%83%8F)\
- [负载控制—停止录像](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%81%9C%E6%AD%A2%E5%BD%95%E5%83%8F)\
- [负载控制—画面拖动控制](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%94%BB%E9%9D%A2%E6%8B%96%E5%8A%A8%E6%8E%A7%E5%88%B6)\
- [负载控制—双击成为 AIM](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%8F%8C%E5%87%BB%E6%88%90%E4%B8%BA-aim)\
- [负载控制—变焦](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%8F%98%E7%84%A6)\
- [负载控制—重置云台](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E9%87%8D%E7%BD%AE%E4%BA%91%E5%8F%B0)\
- [负载控制—Look At](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94look-at)\
- [负载控制—分屏](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%88%86%E5%B1%8F)\
- [负载控制—照片存储设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%85%A7%E7%89%87%E5%AD%98%E5%82%A8%E8%AE%BE%E7%BD%AE)\
- [负载控制—视频存储设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E8%A7%86%E9%A2%91%E5%AD%98%E5%82%A8%E8%AE%BE%E7%BD%AE)\
- [负载控制—相机曝光模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E6%9B%9D%E5%85%89%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)\
- [负载控制—相机曝光值调节](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E6%9B%9D%E5%85%89%E5%80%BC%E8%B0%83%E8%8A%82)\
- [负载控制—相机对焦模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E5%AF%B9%E7%84%A6%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)\
- [负载控制—相机对焦值设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E5%AF%B9%E7%84%A6%E5%80%BC%E8%AE%BE%E7%BD%AE)\
- [负载控制—点对焦](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%82%B9%E5%AF%B9%E7%84%A6)\
- [负载控制—红外测温模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E6%B5%8B%E6%B8%A9%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)\
- [负载控制—红外测温点设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E6%B5%8B%E6%B8%A9%E7%82%B9%E8%AE%BE%E7%BD%AE)\
- [负载控制—红外测温区域设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E6%B5%8B%E6%B8%A9%E5%8C%BA%E5%9F%9F%E8%AE%BE%E7%BD%AE)\
- [进入 POI 环绕](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%BF%9B%E5%85%A5-poi-%E7%8E%AF%E7%BB%95)\
- [退出 POI 环绕](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E9%80%80%E5%87%BA-poi-%E7%8E%AF%E7%BB%95)\
- [设置 POI 环绕速度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E8%AE%BE%E7%BD%AE-poi-%E7%8E%AF%E7%BB%95%E9%80%9F%E5%BA%A6)\
- [飞行器急停](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#%E9%A3%9E%E8%A1%8C%E5%99%A8%E6%80%A5%E5%81%9C)\
- [DRC-杆量控制](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E6%9D%86%E9%87%8F%E6%8E%A7%E5%88%B6)\
- [DRC-飞行控制（已废弃）](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6-%E5%B7%B2%E5%BA%9F%E5%BC%83)\
- [DRC-飞行器急停](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E9%A3%9E%E8%A1%8C%E5%99%A8%E6%80%A5%E5%81%9C)\
- [DRC-设置飞行最大速度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E8%AE%BE%E7%BD%AE%E9%A3%9E%E8%A1%8C%E6%9C%80%E5%A4%A7%E9%80%9F%E5%BA%A6)\
- [DRC-心跳](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E5%BF%83%E8%B7%B3)\
- [DRC-避障信息上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E9%81%BF%E9%9A%9C%E4%BF%A1%E6%81%AF%E4%B8%8A%E6%8A%A5)\
- [DRC-图传链路延时信息上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E5%9B%BE%E4%BC%A0%E9%93%BE%E8%B7%AF%E5%BB%B6%E6%97%B6%E4%BF%A1%E6%81%AF%E4%B8%8A%E6%8A%A5)\
- [DRC-高频 osd 信息上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/drc.html#drc-%E9%AB%98%E9%A2%91-osd-%E4%BF%A1%E6%81%AF%E4%B8%8A%E6%8A%A5)\
\
文档反馈\
\
若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。\
\
好的，我知道了