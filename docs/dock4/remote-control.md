# 远程控制

2026-12-09

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/20.dock/30.dock4/190.remote-control.md)

- [飞行器状态信息上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E9%A3%9E%E8%A1%8C%E5%99%A8%E7%8A%B6%E6%80%81%E4%BF%A1%E6%81%AF%E4%B8%8A%E6%8A%A5)
- [相机状态上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E7%9B%B8%E6%9C%BA%E7%8A%B6%E6%80%81%E4%B8%8A%E6%8A%A5)
- [摄像头osd 推送](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E6%91%84%E5%83%8F%E5%A4%B4osd-%E6%8E%A8%E9%80%81)
- [拍照信息上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E6%8B%8D%E7%85%A7%E4%BF%A1%E6%81%AF%E4%B8%8A%E6%8A%A5)
- [AI状态上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#ai%E7%8A%B6%E6%80%81%E4%B8%8A%E6%8A%A5)
- [算力盒子状态上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E7%AE%97%E5%8A%9B%E7%9B%92%E5%AD%90%E7%8A%B6%E6%80%81%E4%B8%8A%E6%8A%A5)
- [倒计时状态上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E5%80%92%E8%AE%A1%E6%97%B6%E7%8A%B6%E6%80%81%E4%B8%8A%E6%8A%A5)
- [夜景模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E5%A4%9C%E6%99%AF%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)
- [降噪等级设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E9%99%8D%E5%99%AA%E7%AD%89%E7%BA%A7%E8%AE%BE%E7%BD%AE)
- [黑白夜视使能](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E9%BB%91%E7%99%BD%E5%A4%9C%E8%A7%86%E4%BD%BF%E8%83%BD)
- [近红外补光使能](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%BF%91%E7%BA%A2%E5%A4%96%E8%A1%A5%E5%85%89%E4%BD%BF%E8%83%BD)
- [强制降落](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E5%BC%BA%E5%88%B6%E9%99%8D%E8%90%BD)
- [急停](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E6%80%A5%E5%81%9C)
- [紧急降落](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E7%B4%A7%E6%80%A5%E9%99%8D%E8%90%BD)
- [DRC初始状态订阅](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#drc%E5%88%9D%E5%A7%8B%E7%8A%B6%E6%80%81%E8%AE%A2%E9%98%85)
- [夜航灯设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E5%A4%9C%E8%88%AA%E7%81%AF%E8%AE%BE%E7%BD%AE)
- [飞行控制—隐蔽模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E2%80%94%E9%9A%90%E8%94%BD%E6%A8%A1%E5%BC%8F)
- [负载控制—相机光圈](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E5%85%89%E5%9C%88)
- [负载控制—相机快门](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E5%BF%AB%E9%97%A8)
- [负载控制—ISO设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94iso%E8%AE%BE%E7%BD%AE)
- [负载控制—照片大小设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%85%A7%E7%89%87%E5%A4%A7%E5%B0%8F%E8%AE%BE%E7%BD%AE)
- [负载控制—视频分辨率设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E8%A7%86%E9%A2%91%E5%88%86%E8%BE%A8%E7%8E%87%E8%AE%BE%E7%BD%AE)
- [红外照片格式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E7%BA%A2%E5%A4%96%E7%85%A7%E7%89%87%E6%A0%BC%E5%BC%8F%E8%AE%BE%E7%BD%AE)
- [负载控制—红外联动变焦](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E8%81%94%E5%8A%A8%E5%8F%98%E7%84%A6)
- [负载控制—视频存储设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E8%A7%86%E9%A2%91%E5%AD%98%E5%82%A8%E8%AE%BE%E7%BD%AE)
- [负载控制—照片存储设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%85%A7%E7%89%87%E5%AD%98%E5%82%A8%E8%AE%BE%E7%BD%AE)
- [负载控制—设置定时拍](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E8%AE%BE%E7%BD%AE%E5%AE%9A%E6%97%B6%E6%8B%8D)
- [负载控制—切换相机模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%88%87%E6%8D%A2%E7%9B%B8%E6%9C%BA%E6%A8%A1%E5%BC%8F)
- [AI模型选择](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#ai%E6%A8%A1%E5%9E%8B%E9%80%89%E6%8B%A9)
- [AI识别开关设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#ai%E8%AF%86%E5%88%AB%E5%BC%80%E5%85%B3%E8%AE%BE%E7%BD%AE)
- [AI跟随开关设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#ai%E8%B7%9F%E9%9A%8F%E5%BC%80%E5%85%B3%E8%AE%BE%E7%BD%AE)
- [AI识别目标跟随](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#ai%E8%AF%86%E5%88%AB%E7%9B%AE%E6%A0%87%E8%B7%9F%E9%9A%8F)
- [AI框选目标跟随](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#ai%E6%A1%86%E9%80%89%E7%9B%AE%E6%A0%87%E8%B7%9F%E9%9A%8F)
- [AI框选目标跟随确认](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#ai%E6%A1%86%E9%80%89%E7%9B%AE%E6%A0%87%E8%B7%9F%E9%9A%8F%E7%A1%AE%E8%AE%A4)
- [停止目标跟随](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E5%81%9C%E6%AD%A2%E7%9B%AE%E6%A0%87%E8%B7%9F%E9%9A%8F)
- [设置AI识别置信度模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%AE%BE%E7%BD%AEai%E8%AF%86%E5%88%AB%E7%BD%AE%E4%BF%A1%E5%BA%A6%E6%A8%A1%E5%BC%8F)
- [设置AI识别置信度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%AE%BE%E7%BD%AEai%E8%AF%86%E5%88%AB%E7%BD%AE%E4%BF%A1%E5%BA%A6)
- [重置AI识别置信度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E9%87%8D%E7%BD%AEai%E8%AF%86%E5%88%AB%E7%BD%AE%E4%BF%A1%E5%BA%A6)
- [设置AI识别目标过滤列表](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%AE%BE%E7%BD%AEai%E8%AF%86%E5%88%AB%E7%9B%AE%E6%A0%87%E8%BF%87%E6%BB%A4%E5%88%97%E8%A1%A8)
- [负载控制—算法去雾模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%AE%97%E6%B3%95%E5%8E%BB%E9%9B%BE%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)
- [负载控制—算法去雾等级设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%AE%97%E6%B3%95%E5%8E%BB%E9%9B%BE%E7%AD%89%E7%BA%A7%E8%AE%BE%E7%BD%AE)
- [负载控制—预录状态设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E9%A2%84%E5%BD%95%E7%8A%B6%E6%80%81%E8%AE%BE%E7%BD%AE)
- [负载控制—预录时长设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E9%A2%84%E5%BD%95%E6%97%B6%E9%95%BF%E8%AE%BE%E7%BD%AE)
- [负载控制—红外超分设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E8%B6%85%E5%88%86%E8%AE%BE%E7%BD%AE)
- [负载控制—辅助影像开关设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E8%BE%85%E5%8A%A9%E5%BD%B1%E5%83%8F%E5%BC%80%E5%85%B3%E8%AE%BE%E7%BD%AE)
- [负载控制—辅助影像模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E8%BE%85%E5%8A%A9%E5%BD%B1%E5%83%8F%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)
- [负载控制—鼠标跟随开关设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E9%BC%A0%E6%A0%87%E8%B7%9F%E9%9A%8F%E5%BC%80%E5%85%B3%E8%AE%BE%E7%BD%AE)
- [负载控制—鼠标跟随参数设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E9%BC%A0%E6%A0%87%E8%B7%9F%E9%9A%8F%E5%8F%82%E6%95%B0%E8%AE%BE%E7%BD%AE)
- [负载控制—红外增益模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E5%A2%9E%E7%9B%8A%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)
- [负载控制—红外调色盘设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E8%B0%83%E8%89%B2%E7%9B%98%E8%AE%BE%E7%BD%AE)
- [负载控制—相机设置重置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E8%AE%BE%E7%BD%AE%E9%87%8D%E7%BD%AE)
- [负载控制—镜头除雾](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E9%95%9C%E5%A4%B4%E9%99%A4%E9%9B%BE)
- [负载控制—相机水印设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E6%B0%B4%E5%8D%B0%E8%AE%BE%E7%BD%AE)
- [算力盒子应用控制](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E7%AE%97%E5%8A%9B%E7%9B%92%E5%AD%90%E5%BA%94%E7%94%A8%E6%8E%A7%E5%88%B6)
- [倒计时动作控制](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E5%80%92%E8%AE%A1%E6%97%B6%E5%8A%A8%E4%BD%9C%E6%8E%A7%E5%88%B6)

# Event

## 飞行器状态信息上报

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_drone\_state\_push

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| stealth\_state | 隐蔽模式状态 | bool | {"0":"关闭","1":"开启"} |  |
| night\_lights\_state | 夜航灯状态 | bool | {"0":"关闭","1":"开启"} |  |
| mode\_code | 飞行器状态 | enum\_int | {"0":"待机","1":"起飞准备","2":"起飞准备完毕","3":"手动飞行","4":"自动起飞","5":"航线飞行","6":"全景拍照","7":"智能跟随","8":"ADS-B 躲避","9":"自动返航","10":"自动降落","11":"强制降落","12":"三桨叶降落","13":"升级中","14":"未连接","15":"APAS","16":"虚拟摇杆状态","17":"指令飞行","18":"空中 RTK 收敛模式","19":"视觉踏勘选址模式","20":"POI环绕","21":"离场航线"} | 取值与 [设备属性open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/properties.html) 章节飞行器 OSD 的 `mode_code` 一致，以该表为准 |
| landing\_type | 降落类型 | enum\_int | {"0":"未降落","1":"机场内降落","2":"备降点降落","3":"用户主动触发降落","4":"飞行器自身触发降落"} |  |
| landing\_protection\_type | 降落检测类型 | enum\_int | {"0":"未开启检测","1":"检测到地面不平或者下方是水面，不适合降落，降落任务退出","2":"没有检测出地面情况，降落任务退出","3":"机场内降落检测"} | 开启避障的情况下紧急降落，飞行器会开启降落检测 |
| flash\_led | 补光灯灯效 | struct |  | 灯效方案与播放序列，开关状态另见 `night_lights_state` |
| »on | 灯效开关 | bool | {"0":"关闭","1":"开启"} |  |
| »pattern\_uuid | 灯效方案标识 | text |  |  |
| »pattern\_name | 灯效方案名称 | text |  |  |
| »patterns | 灯效序列 | array | {"item\_type":struct} | 按数组顺序循环播放 |
| »»color | 灯颜色 | enum\_int | {"0":"关灯","1":"红色","2":"绿色","3":"蓝色","4":"黄色","5":"白色","65535":"未知"} |  |
| »»period | 持续时长 | int | {"unit\_name":"毫秒 / ms"} | 需为 20 的整数倍 |
| »»brightness | 亮度 | int |  |  |
| current\_commander\_flight\_mode | 当前指令飞行模式 | enum\_int | {"0":"智能高度飞行","1":"设定高度飞行","65535":"未知"} | 当前实际采用的指令飞行模式，与配置字段 `commander_flight_mode` 相区分 |
| follow\_mouse\_motion\_switch | 鼠标跟随开关 | bool | {"0":"关闭","1":"开启"} |  |
| rth\_altitude | 返航高度 | int | {"unit\_name":"米 / m"} |  |
| is\_near\_height\_limit | 是否接近限高 | enum\_int | {"0":"否","1":"是"} |  |
| is\_near\_distance\_limit | 是否接近限远 | enum\_int | {"0":"否","1":"是"} |  |
| is\_in\_fixed\_speed | 是否处于定速状态 | bool | {"false":"否","true":"是"} |  |
| assistant\_video | 辅助影像状态 | struct |  |  |
| »mode | 辅助影像模式 | enum\_int | {"0":"关闭","1":"手动模式，前方影像","2":"手动模式，后方影像","3":"手动模式，左方影像","4":"手动模式，右方影像","127":"自动模式"} | 取值与「负载控制—辅助影像模式设置」一致 |
| »switch | 辅助影像开关 | enum\_int | {"0":"关闭","1":"开启"} |  |
| is\_marker\_focuser\_activated | 标记点聚焦是否激活 | bool | {"false":"否","true":"是"} | 在画面上标记目标点后相机对该点聚焦的功能是否已激活 |

**Example:**

```json
{
	"data": {
		"assistant_video": {
			"mode": 0,
			"switch": 0
		},
		"current_commander_flight_mode": 0,
		"flash_led": {
			"on": 0,
			"pattern_name": "",
			"pattern_uuid": "",
			"patterns": []
		},
		"follow_mouse_motion_switch": 0,
		"is_in_fixed_speed": false,
		"is_marker_focuser_activated": false,
		"is_near_distance_limit": 0,
		"is_near_height_limit": 0,
		"landing_protection_type": 0,
		"landing_type": 0,
		"mode_code": 20,
		"night_lights_state": 0,
		"rth_altitude": 100,
		"stealth_state": 0
	},
	"method": "drc_drone_state_push",
	"timestamp": 1718072994866
}
```

## 相机状态上报

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_camera\_state\_push

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| camera\_state | 相机状态信息 | struct |  |  |
| »camera\_mode | 相机状态 | enum\_int | {"0":"拍照","1":"录像","2":"智能低光","3":"全景拍照","4":"定时拍照"} |  |
| »interval\_photo\_interval | 定时拍照间隔 | double | {"unit\_name":"秒 / s"} |  |
| »video\_resolution | 视频分辨率大小 | enum\_int | {"-1":"未映射的分辨率","0":"1920×1080","1":"3840×2160"} | 枚举以外的分辨率统一上报 `-1` |
| »linkage\_zoom\_state | 联动变焦状态 | enum\_int | {"0":"关闭","1":"开启"} |  |
| »photo\_size | 照片大小 | enum\_int | {"0":"默认大小","1":"特小","2":"小","3":"中","4":"大","5":"特大"} |  |
| »photo\_format | 照片格式 | enum\_int | {"0":"RAW","1":"JPEG","2":"RAW\_JPEG","3":"TIFF\_8\_BIT","4":"TIFF\_14\_BIT","5":"TIFF\_14\_BIT\_LINEAR\_LOW\_TEMP\_RESOLUTION","6":"TIFF\_14\_BIT\_LINEAR\_HIGH\_TEMP\_RESOLUTION","7":"RADIOMETRIC\_JPEG","8":"RADIOMETRIC\_JPEG\_LOW","9":"RADIOMETRIC\_JPEG\_HIGH","16":"DLT664"} | 当前直播源为红外时读取红外照片格式，其他直播源读取广角照片格式。`7` 在部分资料中记作 RJPEG |
| »record\_time | 视频录制时长 | int | {"max":"","min":"","step":"","unit\_name":"秒 / s"} |  |
| »recording\_state | 录像状态 | enum\_int | {"0":"空闲","1":"录像中","2":"预录中"} | 开启预录制后优先上报 `2` |
| »photo\_state | 拍照状态 | enum\_int | {"0":"空闲","1":"拍照中"} |  |
| »remain\_photo\_num | 剩余拍照张数 | int |  |  |
| »remain\_record\_duration | 剩余录像时间 | int | {"max":"","min":"","step":"","unit\_name":"秒 / s"} |  |
| »night\_mode\_settings | 夜景模式设置 | struct |  |  |
| »»night\_mode | 夜景模式状态 | enum\_int | {"0":"关闭","1":"开启","2":"自动"} | 自动模式根据环境光线自动切换 |
| »»denoise\_level | 降噪等级 | enum\_int | {"0":"关闭","1":"标准降噪","2":"增强降噪","3":"超强降噪"} | 增强降噪会影响帧率 |
| »»night\_vision\_enable | 黑白夜视使能 | bool | {"false":"关闭","true":"开启"} | 仅变焦7x以上生效 |
| »»infrared\_fill\_light\_enable | 近红外补光使能 | bool | {"false":"关闭","true":"开启"} | 仅变焦7x以上生效 |
| »»night\_scene\_mode\_suggestion | 夜景场景建议 | enum\_int | {"0":"无建议","1":"建议开启夜景模式"} | 根据环境光线给出的建议 |
| »»is\_working | 是否生效中 | enum\_int | {"0":"未生效","1":"生效中"} | 实际工作状态 |
| »thermal\_temp\_exceed\_range\_valid | 测温超范围标志 | bool | {"false":"否","true":"是"} |  |
| »thermal\_super\_resolution\_enable | 红外超分辨率使能 | bool | {"false":"关闭","true":"开启"} |  |
| »camera\_watermark\_settings | 水印设置 | struct |  |  |
| »»global\_enable | 水印总开关 | int | {"0":"关闭","1":"开启"} |  |
| »»drone\_type\_enable | 机型水印开关 | int | {"0":"关闭","1":"开启"} |  |
| »»manufacturer\_enable | 制造商水印开关 | int | {"0":"关闭","1":"开启"} |  |
| »»drone\_sn\_enable | 飞行器 SN 水印开关 | int | {"0":"关闭","1":"开启"} |  |
| »»datetime\_enable | 日期时间水印开关 | int | {"0":"关闭","1":"开启"} |  |
| »»gps\_enable | GPS 水印开关 | int | {"0":"关闭","1":"开启"} |  |
| »»user\_custom\_string\_enable | 自定义文字水印开关 | int | {"0":"关闭","1":"开启"} |  |
| »»user\_custom\_string | 自定义水印文字 | text |  |  |
| »»layout | 水印位置 | enum\_int | {"0":"左上，默认","1":"左下","2":"右上","3":"右下"} | 与「负载控制—相机水印设置」的 `layout` 取值一致 |
| »storage | 存储空间 | struct |  |  |
| »»total | 总容量 | int | {"unit\_name":"KB"} | 由 SD 卡总容量换算，换算系数为 1000 而非 1024 |
| »»used | 已用容量 | int | {"unit\_name":"KB"} | 由（SD 卡总容量 − SD 卡剩余容量）换算，换算系数为 1000 而非 1024 |
| media\_storage | 媒体存储信息 | struct |  |  |
| »photo\_storage\_settings | 照片存储设置集合 | array | {"size": -, "item\_type": text} | 拍照存储类型{current, wide, zoom, ir, vision}，根据机型可多选 |
| »video\_storage\_settings | 视频存储设置集合 | array | {"size": -, "item\_type": text} | 视频存储类型{current, vision, ir}，根据机型可多选 |
| algorithm\_dehaze\_info | 去雾算法信息 | struct |  |  |
| »mode | 去雾模式 | enum\_int | {"0":"关闭","1":"开启","2":"自动"} |  |
| »level | 去雾效果等级 | int |  |  |
| »is\_working | 自动去雾是否工作中 | bool | {"false":"否","true":"是"} |  |
| pre\_recorded\_info | 预录信息 | struct |  |  |
| »status | 预录状态 | enum\_int | {"0":"普通录像","1":"预录制","2":"循环录制"} | 与「负载控制—预录制开关」下发的取值同源 |
| »pre\_recorded\_time | 视频预录时长 | int | {"unit\_name":"秒 / s"} |  |

**Example:**

```json
{
	"data": {
		"camera_state": {
			"camera_mode": 0,
			"interval_photo_interval": 2.5,
			"linkage_zoom_state": 0,
			"photo_size": 1,
			"photo_state": 0,
			"record_time": 0,
			"recording_state": 0,
			"remain_photo_num": 6727,
			"remain_record_duration": 0,
			"thermal_super_resolution_enable": true,
			"thermal_temp_exceed_range_valid": false,
			"video_resolution": 0,
            "night_mode_settings": {
                "night_mode": 0,
                "denoise_level": 1,
                "night_vision_enable": true,
                "infrared_fill_light_enable": true,
                "night_scene_mode_suggestion": 1,
                "is_working": 1
              }
		},
		"media_storage": {
			"photo_storage_settings": [\
				"current",\
				"ir"\
			],
			"video_storage_settings": [\
				"current",\
				"ir"\
			]
		},
		"payload_index": "81-0-0",
		"algorithm_dehaze_info": {
			"mode": 0,
			"level": 0,
			"is_working": false
		},
		"pre_recorded_info": {
			"status": 0,
			"pre_recorded_time": 0
		}
	},
	"method": "drc_camera_state_push",
	"timestamp": 1718072994866
}
```

## 摄像头osd 推送

seq是递增的序号，保证指令顺序执行，与data同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_camera\_osd\_info\_push

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text | {"length":""} | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| wide\_lense | 广角镜头信息 | struct |  |  |
| »wide\_exposure\_mode | 广角镜头曝光模式 | enum\_int | {"1":"自动","2":"快门优先曝光","3":"光圈优先曝光","4":"手动曝光"} | 当前配置的广角镜头曝光模式 |
| »wide\_iso | 广角镜头感光度 | int | {"0":"Auto","1":"Auto(High Sense)","2":"50","3":"100","4":"200","5":"400","6":"800","7":"1600","8":"3200","9":"6400","10":"12800","11":"25600","12":"51200","13":"102400","255":"FIXED"} | 手动曝光模式下为 ISO 档位编码（见左侧取值）；其他曝光模式下直接上报实际 ISO 数值 |
| »wide\_shutter\_speed | 广角镜头快门速度 | enum\_int | {"0":"1/8000 s","1":"1/6400 s","2":"1/6000 s","3":"1/5000 s","4":"1/4000 s","5":"1/3200 s","6":"1/3000 s","7":"1/2500 s","8":"1/2000 s","9":"1/1600 s","10":"1/1500 s","11":"1/1250 s","12":"1/1000 s","13":"1/800 s","14":"1/725 s","15":"1/640 s","16":"1/500 s","17":"1/400 s","18":"1/350 s","19":"1/320 s","20":"1/250 s","21":"1/240 s","22":"1/200 s","23":"1/180 s","24":"1/160 s","25":"1/125 s","26":"1/120 s","27":"1/100 s","28":"1/90 s","29":"1/80 s","30":"1/60 s","31":"1/50 s","32":"1/40 s","33":"1/30 s","34":"1/25 s","35":"1/20 s","36":"1/15 s","37":"1/12.5 s","38":"1/10 s","39":"1/8 s","40":"1/6.25 s","41":"1/5 s","42":"1/4 s","43":"1/3 s","44":"1/2.5 s","45":"1/2 s","46":"1/1.67 s","47":"1/1.25 s","48":"1.0 s","49":"1.3 s","50":"1.6 s","51":"2.0 s","52":"2.5 s","53":"3.0 s","54":"3.2 s","55":"4.0 s","56":"5.0 s","57":"6.0 s","58":"7.0 s","59":"8.0 s","65534":"Auto"} | 当前配置的广角镜头快门速度 |
| »wide\_exposure\_value | 广角镜头曝光值 | enum\_int | {"1":"-5.0EV","2":"-4.7EV","3":"-4.3EV","4":"-4.0EV","5":"-3.7EV","6":"-3.3EV","7":"-3.0EV","8":"-2.7EV","9":"-2.3EV","10":"-2.0EV","11":"-1.7EV","12":"-1.3EV","13":"-1.0EV","14":"-0.7EV","15":"-0.3EV","16":"0EV","17":"0.3EV","18":"0.7EV","19":"1.0EV","20":"1.3EV","21":"1.7EV","22":"2.0EV","23":"2.3EV","24":"2.7EV","25":"3.0EV","26":"3.3EV","27":"3.7EV","28":"4.0EV","29":"4.3EV","30":"4.7EV","31":"5.0EV","255":"FIXED"} | 当前配置的广角镜头曝光值 |
| »wide\_aperture\_value | 光圈值 | enum\_int | {"0":"F\_AUTO","50":"F0.5","70":"F0.7","80":"F0.8","90":"F0.9","95":"F0.95","100":"F1.0","110":"F1.1","120":"F1.2","140":"F1.4","160":"F1.6","170":"F1.7","180":"F1.8","200":"F2","220":"F2.2","240":"F2.4","250":"F2.5","280":"F2.8","320":"F3.2","330":"F3.3","340":"F3.4","350":"F3.5","400":"F4","440":"F4.4","450":"F4.5","480":"F4.8","500":"F5","560":"F5.6","630":"F6.3","670":"F6.7","680":"F6.8","710":"F7.1","800":"F8","900":"F9","950":"F9.5","960":"F9.6","1000":"F10","1100":"F11","1300":"F13","1400":"F14","1600":"F16","1800":"F18","1900":"F19","2000":"F20","2200":"F22","2500":"F25","2700":"F27","2900":"F29","3200":"F32","3600":"F36","3800":"F38","4000":"F40","4500":"F45","5100":"F51","5400":"F54","5700":"F57","6400":"F64","7200":"F72","7600":"F76","8000":"F80","9000":"F90","10700":"F107","12800":"F128","18000":"F180","25600":"F256"} | 根据不同机型，范围不一致 |
| »wide\_fov\_info | FOV 参数 | struct |  |  |
| »»width | 宽度参数 | int |  |  |
| »»height | 高度参数 | int |  |  |
| »»image\_ratio | 画面比例编码 | int |  |  |
| »»focal\_length | 透镜焦距 | int | {"unit\_name":"毫米 / mm"} |  |
| »wide\_focus\_mode | 广角对焦模式 | enum\_int | {"0":"MF","1":"AFS","2":"AFC","3":"自动对焦后手动精细对焦"} |  |
| »wide\_focus\_value | 广角对焦值 | int |  |  |
| »wide\_max\_focus\_value | 广角最大对焦值 | int |  |  |
| »wide\_min\_focus\_value | 广角最小对焦值 | int |  |  |
| »wide\_calibrate\_farthest\_focus\_value | 广角标定的最远对焦值 | int |  | 最清晰的最远位置对焦值 |
| »wide\_calibrate\_nearest\_focus\_value | 广角标定的最近对焦值 | int |  | 最清晰的最近位置对焦值 |
| »wide\_focus\_state | 广角对焦状态 | enum\_int | {"0":"空闲","1":"对焦中","2":"对焦成功","3":"对焦失败"} |  |
| »wide\_dewarping\_state | 广角去畸变状态 | enum\_int | {"0":"关闭","1":"开启"} |  |
| »wide\_mechanical\_shutter\_state | 广角机械快门状态 | enum\_int | {"0":"关闭","1":"开启"} |  |
| zoom\_lense | 变焦镜头信息 | struct |  |  |
| »zoom\_exposure\_mode | 变焦镜头曝光模式 | enum\_int | {"1":"自动","2":"快门优先曝光","3":"光圈优先曝光","4":"手动曝光"} | 当前配置的变焦镜头曝光模式 |
| »zoom\_iso | 变焦镜头感光度 | int | {"0":"Auto","1":"Auto(High Sense)","2":"50","3":"100","4":"200","5":"400","6":"800","7":"1600","8":"3200","9":"6400","10":"12800","11":"25600","12":"51200","13":"102400","255":"FIXED"} | 手动曝光模式下为 ISO 档位编码（见左侧取值）；其他曝光模式下直接上报实际 ISO 数值 |
| »zoom\_shutter\_speed | 变焦镜头快门速度 | enum\_int | {"0":"1/8000 s","1":"1/6400 s","2":"1/6000 s","3":"1/5000 s","4":"1/4000 s","5":"1/3200 s","6":"1/3000 s","7":"1/2500 s","8":"1/2000 s","9":"1/1600 s","10":"1/1500 s","11":"1/1250 s","12":"1/1000 s","13":"1/800 s","14":"1/725 s","15":"1/640 s","16":"1/500 s","17":"1/400 s","18":"1/350 s","19":"1/320 s","20":"1/250 s","21":"1/240 s","22":"1/200 s","23":"1/180 s","24":"1/160 s","25":"1/125 s","26":"1/120 s","27":"1/100 s","28":"1/90 s","29":"1/80 s","30":"1/60 s","31":"1/50 s","32":"1/40 s","33":"1/30 s","34":"1/25 s","35":"1/20 s","36":"1/15 s","37":"1/12.5 s","38":"1/10 s","39":"1/8 s","40":"1/6.25 s","41":"1/5 s","42":"1/4 s","43":"1/3 s","44":"1/2.5 s","45":"1/2 s","46":"1/1.67 s","47":"1/1.25 s","48":"1.0 s","49":"1.3 s","50":"1.6 s","51":"2.0 s","52":"2.5 s","53":"3.0 s","54":"3.2 s","55":"4.0 s","56":"5.0 s","57":"6.0 s","58":"7.0 s","59":"8.0 s","65534":"Auto"} | 当前配置的变焦镜头快门速度 |
| »zoom\_exposure\_value | 变焦镜头曝光值 | enum\_int | {"1":"-5.0EV","2":"-4.7EV","3":"-4.3EV","4":"-4.0EV","5":"-3.7EV","6":"-3.3EV","7":"-3.0EV","8":"-2.7EV","9":"-2.3EV","10":"-2.0EV","11":"-1.7EV","12":"-1.3EV","13":"-1.0EV","14":"-0.7EV","15":"-0.3EV","16":"0EV","17":"0.3EV","18":"0.7EV","19":"1.0EV","20":"1.3EV","21":"1.7EV","22":"2.0EV","23":"2.3EV","24":"2.7EV","25":"3.0EV","26":"3.3EV","27":"3.7EV","28":"4.0EV","29":"4.3EV","30":"4.7EV","31":"5.0EV","255":"FIXED"} | 当前配置的变焦镜头曝光值 |
| »zoom\_focus\_mode | 变焦镜头对焦模式 | enum\_int | {"0":"MF","1":"AFS","2":"AFC","3":"自动对焦后手动精细对焦"} | `3` 表示在自动对焦完成后再手动微调 |
| »zoom\_focus\_value | 变焦镜头对焦值 | int |  |  |
| »zoom\_max\_focus\_value | 变焦镜头最大对焦值 | int |  |  |
| »zoom\_min\_focus\_value | 变焦镜头最小对焦值 | int |  |  |
| »zoom\_calibrate\_farthest\_focus\_value | 变焦镜头标定的最远对焦值 | int |  | 最清晰的最远位置对焦值 |
| »zoom\_calibrate\_nearest\_focus\_value | 变焦镜头标定的最近对焦值 | int |  | 最清晰的最近位置对焦值 |
| »zoom\_focus\_state | 变焦镜头对焦状态 | int |  |  |
| »zoom\_factor | 变焦倍数 | double |  |  |
| »zoom\_aperture\_value | 变焦光圈值 | enum\_int | {"440":"F4.4"} | 根据不同机型，范围不一致 |
| »zoom\_fov\_info | FOV 参数 | struct |  |  |
| »»width | 宽度参数 | int |  |  |
| »»height | 高度参数 | int |  |  |
| »»image\_ratio | 画面比例编码 | int |  |  |
| »»focal\_length | 透镜焦距 | int | {"unit\_name":"毫米 / mm"} |  |
| measure\_target | 目标测距和测高 | struct |  |  |
| »measure\_target\_longitude | 激光测距目标经度 | double | {"max":"180","min":"-180","unit":"度 / °"} |  |
| »measure\_target\_latitude | 激光测距目标纬度 | double | {"max":"90","min":"-90","unit":"度 / °"} |  |
| »measure\_target\_altitude | 激光测距目标海拔 | double | {"unit":"米 / m"} |  |
| »measure\_target\_distance | 激光测距距离 | double | {"unit":"米 / m"} |  |
| »measure\_target\_error\_state | 激光测距状态 | enum\_int | {"0":"NORMAL","1":"TOO\_CLOSE","2":"TOO\_FAR","3":"NO\_SIGNAL"} | 激光测距状态 |
| ir\_lense | 红外信息 | struct |  |  |
| »screen\_split\_enable | 分屏是否使能 | bool | {"false":"分屏使能关闭","true":"分屏使能开启"} |  |
| »ir\_zoom\_factor | 红外变焦倍数 | float | {"max":20,"min":2} | 红外变焦倍数 |
| »thermal\_supported\_palette\_styles | 设备支持的调色盘样式集合 | array | {"size": -, "item\_type": enum\_int} | 不同设备所支持的样式能力有所不同 |
| »thermal\_current\_palette\_style | 当前调色盘样式 | enum\_int | {"0":"白热","1":"黑热","2":"红热","3":"绿热","4":"融合","5":"彩虹","6":"铁红 1","7":"铁红 2","8":"冰火","9":"深褐","10":"热铁","11":"彩色 1","12":"彩色 2","13":"雨","14":"高温区","15":"彩虹 2","16":"灰度","17":"金属","18":"低温区"} | 当前生效的红外调色盘样式 |
| »thermal\_gain\_mode | 增益模式 | enum\_int | {"0":"自动","1":"低增益","2":"高增益","3":"超清"} | 低增益提供更大的测温范围，高增益拥有更高的测温精度。两档各自的测温范围见下方 `»thermal_high_gain_temperature_*` 与 `»thermal_low_gain_temperature_*` 字段 |
| »thermal\_isotherm\_state | 是否开启等温线 | enum\_int | {"0":"关闭","1":"开启"} | 等温线允许用户观测自己感兴趣的温度区间的内容，让兴趣温度区间的物体能更加凸显 |
| »thermal\_isotherm\_upper\_limit | 测温区间上限 | int | {"unit":"摄氏度 / °C"} | 仅启用等温线功能后有效 |
| »thermal\_isotherm\_lower\_limit | 测温区间下限 | int | {"unit":"摄氏度 / °C"} | 仅启用等温线功能后有效 |
| »thermal\_global\_temperature\_min | 全局画面中测量的最低温度 | float | {"unit":"摄氏度 / °C"} |  |
| »thermal\_global\_temperature\_max | 全局画面中测量的最高温度 | float | {"unit":"摄氏度 / °C"} |  |
| »thermal\_high\_gain\_temperature\_max | 高增益测温上限 | double | {"unit\_name":"摄氏度 / °C"} |  |
| »thermal\_high\_gain\_temperature\_min | 高增益测温下限 | double | {"unit\_name":"摄氏度 / °C"} |  |
| »thermal\_low\_gain\_temperature\_max | 低增益测温上限 | double | {"unit\_name":"摄氏度 / °C"} |  |
| »thermal\_low\_gain\_temperature\_min | 低增益测温下限 | double | {"unit\_name":"摄氏度 / °C"} |  |
| »ir\_fov\_info | 红外 FOV 参数 | struct |  |  |
| »»width | 宽度参数 | int |  |  |
| »»height | 高度参数 | int |  |  |
| »»image\_ratio | 画面比例编码 | int |  |  |
| »»focal\_length | 透镜焦距 | int | {"unit\_name":"毫米 / mm"} |  |
| liveview | 直播视图区域信息 | struct |  |  |
| »liveview\_world\_region | 视场角（FOV）在 liveview 中的区域 | struct |  | 变焦相机的视场角相对于广角相机或者红外相机的视场角，在 liveview 中会有所不同。坐标原点为镜头左上角。 |
| »»left | 左上角的 x 轴起始点 | float |  | 左上角的 x 轴起始点 |
| »»top | 左上角的 y 轴起始点 | float |  | 左上角的 y 轴起始点 |
| »»right | 右下角的 x 轴起始点 | float |  | 右下角的 x 轴起始点 |
| »»bottom | 右下角的 y 轴起始点 | float |  | 右下角的 y 轴起始点 |
| gimbal\_pitch | 云台俯仰角 | double | {"unit\_name":"度 / °"} |  |
| gimbal\_yaw | 云台偏航角 | double | {"unit\_name":"度 / °"} | 已叠加 IMU 坐标转换角，可直接当作相对正北的朝向使用 |
| gimbal\_roll | 云台横滚角 | double | {"unit\_name":"度 / °"} |  |
| ir\_thermometry | 红外测温信息 | struct |  |  |
| »ir\_metering\_mode | 测温模式 | enum\_int | {"0":"关闭测温","1":"点测温","2":"区域测温"} | 为 `0` 时下方点测温与区域测温数据无意义 |
| »ir\_metering\_point | 点测温信息 | struct |  | 仅 `»ir_metering_mode` 为 `1` 时有效 |
| »»x | 测温点 x 坐标 | double |  | 相对画面宽度的归一化坐标 |
| »»y | 测温点 y 坐标 | double |  | 相对画面高度的归一化坐标 |
| »»temperature | 测温点温度 | double | {"unit\_name":"摄氏度 / °C"} |  |
| »ir\_metering\_area | 区域测温信息 | struct |  | 仅 `»ir_metering_mode` 为 `2` 时有效 |
| »»x | 区域左上角 x 坐标 | double |  | 相对画面宽度的归一化坐标 |
| »»y | 区域左上角 y 坐标 | double |  | 相对画面高度的归一化坐标 |
| »»width | 区域宽度 | double |  | 相对画面宽度的归一化值 |
| »»height | 区域高度 | double |  | 相对画面高度的归一化值 |
| »»aver\_temperature | 区域平均温度 | double | {"unit\_name":"摄氏度 / °C"} |  |
| »»min\_temperature\_point | 区域内最低温度点 | struct |  |  |
| »»»x | x 坐标 | double |  |  |
| »»»y | y 坐标 | double |  |  |
| »»»temperature | 温度 | double | {"unit\_name":"摄氏度 / °C"} |  |
| »»max\_temperature\_point | 区域内最高温度点 | struct |  |  |
| »»»x | x 坐标 | double |  |  |
| »»»y | y 坐标 | double |  |  |
| »»»temperature | 温度 | double | {"unit\_name":"摄氏度 / °C"} |  |

**Example:**

```json
{
	"data": {
		"ir_lense": {
			"ir_zoom_factor": 2,
			"screen_split_enable": false,
			"thermal_current_palette_style": 11,
			"thermal_gain_mode": 2,
			"thermal_global_temperature_max": 40.0373764038086,
			"thermal_global_temperature_min": 31.65154457092285,
			"thermal_isotherm_lower_limit": -20,
			"thermal_isotherm_state": 0,
			"thermal_isotherm_upper_limit": 150
		},
		"liveview": {
			"liveview_world_region": {
				"bottom": 0.5609484910964966,
				"left": 0.43238765001297,
				"right": 0.5639060735702515,
				"top": 0.433199942111969
			}
		},
		"measure_target": {
			"measure_target_altitude": 34.60000228881836,
			"measure_target_distance": 0,
			"measure_target_error_state": 1,
			"measure_target_latitude": 22.907619920797877,
			"measure_target_longitude": 113.70345426744846
		},
		"payload_index": "81-0-0",
		"wide_lense": {
			"wide_aperture_value": 10,
			"wide_exposure_mode": 1,
			"wide_exposure_value": 16,
			"wide_iso": 8,
			"wide_shutter_speed": 45
		},
		"zoom_lense": {
			"zoom_aperture_value": 10,
			"zoom_calibrate_farthest_focus_value": 34,
			"zoom_calibrate_nearest_focus_value": 64,
			"zoom_exposure_mode": 1,
			"zoom_exposure_value": 16,
			"zoom_factor": 6.999994214380596,
			"zoom_focus_mode": 0,
			"zoom_focus_state": 0,
			"zoom_focus_value": 34,
			"zoom_iso": 8,
			"zoom_max_focus_value": 64,
			"zoom_min_focus_value": 33,
			"zoom_shutter_speed": 45
		}
	},
	"method": "drc_camera_osd_info_push"
}
```

## 拍照信息上报

seq是递增的序号，保证指令顺序执行，与data同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_camera\_photo\_info\_push

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| countdown\_time | 定时拍倒计时 | int |  |  |
| result | 拍照结果 | int |  | 非 0 代表错误 |
| status | 状态 | enum\_string | {"fail":"失败","in\_progress":"执行中","ok":"完成"} |  |
| progress | 进度 | struct |  |  |
| »current\_step | 执行步骤 | enum\_int | {"3000":"全景图拍摄未开始或者已结束","3002":"全景图正在拍摄","3005":"全景图合成中"} |  |
| »percent | 进度值 | int | {"max":"100","min":"0","step":"","unit\_name":null} |  |
| ext | 扩展内容 | struct |  |  |
| »camera\_mode | 当前相机模式 | enum\_int | {"3":"全景拍照"} |  |

**Example:**

```json
{
	"data": {
		"countdown_time": 4,
		"ext": {
			"camera_mode": 2
		},
		"progress": {
			"current_step": 0,
			"percent": 100
		},
		"result": 0,
		"status": "in_progress"
	},
	"method": "drc_camera_photo_info_push",
	"seq": 1
}
```

## AI状态上报

seq是递增的序号，保证指令顺序执行，与data同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_ai\_info\_push

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| identify\_on | 识别开关 | enum\_int | {"0":"关闭识别","1":"可见光识别","2":"红外识别"} | 取值与 `drc_ai_identify_set` 的 `on` 一致 |
| spotlight\_zoom\_on | 跟随开关 | enum\_int | {"0":"关闭","1":"开启"} | 是否启用 AI 跟随功能 |
| ai\_spotlight\_zoom | AI跟随状态 | struct |  | AI 跟随状态与原因信息。 |
| »state | 跟随状态 | enum\_int | {"0":"空闲","1":"等待选择","2":"等待确认","3":"跟随中"} | 当前 AI 跟随状态。 |
| »state\_reason | 状态原因 | enum\_int | {"0":"正常","1":"距离目标过近","2":"距离目标过远","3":"到达限低","4":"到达限高","5":"到达限远","6":"接近限飞区","7":"云台到达限位","8":"飞机偏航达到环绕模式最大限制","9":"障碍物距离过近","10":"定位源切换(GPS→RTK)","11":"定位源切换(RTK→GPS)","12":"避障失效","13":"到达变焦范围限制","14":"跟踪目标丢失","15":"GPS信号弱",<br>**注意：以下状态原因，会退出AI跟随**<br>"160":"正常退出","161":"未适配负载","162":"不支持相机模式","163":"非法命令","164":"定位失败","165":"飞机未起飞","166":"飞行模式错误","167":"当前模式不可用(返航/降落/姿态)","168":"丢失遥控/图传信号","255":"未知内部错误"} | 当前状态或退出原因说明。`0`~`159` 为状态原因，`160`~`255` 为退出原因；`255` 表示设备未能给出具体原因 |
| ai\_model\_list | 模型列表 | array | {"item\_type":"struct"} | 设备中可用的 AI 模型列表。 |
| »index | 模型编号 | int | {"min":0} |  |
| »signed\_name | 模型名称 | text | {"length":""} | 模型签名名称。 |
| selected\_ai\_model | 当前选中模型 | struct |  | 当前被选中的 AI 模型信息。 |
| »index | 模型编号 | int | {"min":0} | 当前选中的模型编号。 |
| »score | 置信度 | int | {"max":"100","min":"0","step":"1"} | 当前识别结果的置信度。 |
| »score\_mode | 置信度模式 | enum\_int | {"0":"无效值","1":"计数模式","2":"搜救模式","3":"用户自定义模式"} |  |
| »image\_source | 图像源 | enum\_list | {"1":"广角","2":"变焦","3":"红外","7":"可见光"} | 模型支持的码流。 |
| »digital\_effect | 调色模式 | enum\_list | {"0":"白热","1":"黑热","2":"红热"} | 模型支持的红外调色板类型。 |
| »filters | 过滤器 | array | {"size": -, "item\_type": int} | 当前目标过滤列表。三方模型filters 数值需使用对应的 label index 加 128 偏移后生成。例如：label index 为 1 则 filters 值为 129。 |
| »labels | 识别标签 | array | {"item\_type":"struct"} | 模型支持识别的标签集合。 |
| »»index | 标签ID | int | {"min":0} | 标签唯一标识符。 |
| »»name | 标签名称 | text | {"length":""} |  |
| ai\_wayline\_state | AI 航线状态 | struct |  | AI 航线作业过程中的实时状态 |
| »sequence\_shot | 是否在序列拍照 | bool |  |  |
| »wait\_control | 是否等待接管 | bool |  | 为 `true` 时作业已暂停等待人工接管 |
| »record | 是否在录像 | bool |  |  |
| »normal\_shot | 是否在普通拍照 | bool |  |  |
| »count\_down\_time | 倒计时 | int | {"unit\_name":"秒 / s"} |  |
| »alert\_uuid | 告警 UUID | text |  | 与触发本次 AI 航线作业的告警对应 |

**Example:**

```json
{
  "seq": 1,
  "method": "drc_ai_info_push",
  "data": {
    "identify_on": 1,
    "spotlight_zoom_on": 1,
    "ai_spotlight_zoom": {
      "state": 0,
      "state_reason": 0
    },
    "ai_model_list": [\
      {\
        "index": 0,\
        "signed_name": "DJI"\
      },\
      {\
        "index": 128,\
        "signed_name": "高速公路场景识别"\
      }\
    ],
    "selected_ai_model": {
      "index": 0,
      "score": 100,
      "score_mode": 1,
      "image_source": [1, 2, 3],
      "digital_effect": [0, 1, 2],
      "filters": [1, 2, 3],
      "labels": [\
        {\
          "index": 0,\
          "name": "摩托车"\
        },\
        {\
          "index": 1,\
          "name": "自行车"\
        }\
      ]
    },
    "ai_wayline_state": {
      "sequence_shot": true,
      "wait_control": true,
      "record": true,
      "normal_shot": true,
      "count_down_time": 23,
      "alert_uuid": "xxxxxxxxxxxxxxx"
    }
  }
}
```

# Service

## 算力盒子状态上报

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_ai\_box\_info\_push

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| index | 算力盒子索引 | int |  | 同一飞行器挂载多个算力盒子时用于区分，下发应用控制指令时需原样回填 |
| type | 算力盒子型号 | enum\_int | {"0":"未知型号","1":"已识别型号"} | 设备未能识别盒子型号时上报 0 |
| app\_list | 应用列表 | array | {"size": -, "item\_type": struct} |  |
| »id | 应用 ID | text |  | 应用唯一标识，下发应用控制指令时使用 |
| »name | 应用名称 | text |  |  |
| »type | 应用类型 | enum\_int | {"0":"一方应用","1":"三方应用"} |  |
| »state | 运行状态 | enum\_int | {"0":"未运行","1":"运行中"} |  |
| »is\_ai\_rendering\_app | 是否为 AI 渲染应用 | bool |  | 为 `true` 时该应用会向直播画面叠加识别渲染结果 |

**Example:**

```json
{
	"data": {
		"app_list": [\
			{\
				"id": "app-0001",\
				"is_ai_rendering_app": true,\
				"name": "example-app",\
				"state": 1,\
				"type": 1\
			}\
		],
		"index": 0,
		"type": 1
	},
	"method": "drc_ai_box_info_push",
	"seq": 1
}
```

## 倒计时状态上报

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_count\_down\_info\_push

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| count\_down\_type | 倒计时类型 | enum\_int | {"0":"低电量返航倒计时","1":"低电量降落倒计时","2":"图传链路中断返航倒计时（遥控器链路仍在）","3":"水面降落提示倒计时","4":"图传信号质量差倒计时，超时后阻止起飞"} |  |
| count\_down\_time | 剩余倒计时 | int | {"unit\_name":"秒 / s"} |  |
| can\_cancel | 能否取消 | bool |  | 为 `false` 时下发取消动作不会生效 |

**Example:**

```json
{
	"data": {
		"can_cancel": true,
		"count_down_time": 10,
		"count_down_type": 0
	},
	"method": "drc_count_down_info_push",
	"seq": 1
}
```

## 夜景模式设置

seq是递增的序号，保证指令顺序执行，与data同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_camera\_night\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text | {"length":""} | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) 查询 |
| mode | 夜景模式 | enum\_int | {"0":"关闭","1":"开启","2":"自动"} | 自动模式根据进光量自动开启 |

**Example:**

```json
{
    "seq": 1,
    "method": "drc_camera_night_mode_set",
    "data": {
        "payload_index": "99-0-0",
        "mode": 0
    }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_camera\_night\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非0代表错误 |

**Example:**

```json

{
    "seq": 1,
    "method": "drc_camera_night_mode_set",
    "data": {
        "result": 0
    }
}
```

## 降噪等级设置

seq是递增的序号，保证指令顺序执行，与data同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_camera\_denoise\_level\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text | {"length":""} | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) 查询 |
| level | 降噪等级 | enum\_int | {"2":"增强降噪 15fps","3":"超强降噪 5fps"} | 仅手动开启夜景模式后生效 |

**Example:**

```json
{
    "seq": 1,
    "method": "drc_camera_denoise_level_set",
    "data": {
        "payload_index": "99-0-0",
        "level": 2
    }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_camera\_denoise\_level\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非0代表错误 |

**Example:**

```json
{
    "seq": 1,
    "method": "drc_camera_denoise_level_set",
    "data": {
        "result": 0
    },
    "timestamp": 1790221086840
}
```

## 黑白夜视使能

seq是递增的序号，保证指令顺序执行，与data同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_camera\_night\_vision\_enable

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text | {"length":""} | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) 查询 |
| enable | 使能状态 | bool | {"false":"关闭","true":"开启"} | 仅变焦7x以上生效 |

**Example:**

```json
{
    "seq": 1,
    "method": "drc_camera_night_vision_enable",
    "data": {
        "payload_index": "99-0-0",
        "enable": true
    }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_camera\_night\_vision\_enable

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非0代表错误 |

**Example:**

```json
{
    "seq": 1,
    "method": "drc_camera_night_vision_enable",
    "data": {
        "result": 0
    }
}
```

## 近红外补光使能

seq是递增的序号，保证指令顺序执行，与data同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_infrared\_fill\_light\_enable

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text | {"length":""} | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) 查询 |
| enable | 使能状态 | bool | {"false":"关闭","true":"开启"} | 仅变焦7x以上生效 |

**Example:**

```json
{
    "seq": 1,
    "method": "drc_infrared_fill_light_enable",
    "data": {
        "payload_index": "99-0-0",
        "enable": true
    }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_infrared\_fill\_light\_enable

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非0代表错误 |

**Example:**

```json
{
    "seq": 1,
    "method": "drc_infrared_fill_light_enable",
    "data": {
        "result": 0
    }
}
```

## 强制降落

调用后，无论是否有障碍飞行器都会直接降到地面，用 drone\_emergency\_stop 命令可取消。降落完成后只能人工拾取飞行器，慎用!（seq 是递增的序号，保证指令顺序执行，与 data 同级）

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_force\_landing

**Data:** null

**Example:**

```json
{
	"data": {},
	"method": "drc_force_landing",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_force\_landing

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
	"method": "drc_force_landing",
	"seq": 1
}
```

## 急停

seq 是递增的序号，保证指令顺序执行，与 data 同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drone\_emergency\_stop

**Data:** null

**Example:**

```json
{
	"data": {},
	"method": "drone_emergency_stop",
	"seq": 1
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
	"method": "drone_emergency_stop",
	"seq": 1,
	"timestamp": 1790221087964
}
```

## 紧急降落

调用后，飞行器会开始降落，在开启避障时可能会因触发避障而中止。用 drone\_emergency\_stop 命令可取消。降落完成后只能人工拾取飞行器，慎用！（seq 是递增的序号，保证指令顺序执行，与 data 同级）

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_emergency\_landing

**Data:** null

**Example:**

```json
{
	"data": {},
	"method": "drc_emergency_landing",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_emergency\_landing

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
	"method": "drc_emergency_landing",
	"seq": 1
}
```

## DRC初始状态订阅

seq是递增的序号，保证指令顺序执行，与data同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_initial\_state\_subscribe

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| null | null | double |  |  |

**Example:**

```json
{
	"data": {},
	"method": "drc_initial_state_subscribe",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_initial\_state\_subscribe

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
	"method": "drc_initial_state_subscribe",
	"seq": 1
}
```

## 夜航灯设置

seq是递增的序号，保证指令顺序执行，与data同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_night\_lights\_state\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| night\_lights\_state | 状态 | enum\_int | {"0":"关闭","1":"开启"} |  |

**Example:**

```json
{
	"data": {
		"night_lights_state": 0
	},
	"method": "drc_night_lights_state_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_night\_lights\_state\_set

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
	"method": "drc_night_lights_state_set",
	"seq": 1
}
```

## 飞行控制—隐蔽模式

设置飞机的隐蔽模式，用于关闭所有飞机灯光（seq是递增的序号，保证指令顺序执行，与data同级）

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_stealth\_state\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| stealth\_state | 隐蔽模式 | enum\_int | {"0":"关闭","1":"开启"} | 隐蔽模式状态 |

**Example:**

```json
{
	"data": {
		"stealth_state": 0
	},
	"method": "drc_stealth_state_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_stealth\_state\_set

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
	"method": "drc_stealth_state_set",
	"seq": 1
}
```

## 负载控制—相机光圈

seq是递增的序号，保证指令顺序执行，与data同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_camera\_aperture\_value\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text | {"length":""} | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| camera\_type | 相机类型 | enum\_string | {"wide":"广角","zoom":"变焦"} | 相机类型枚举 |
| aperture\_value | 光圈值 | enum\_int | {"0":"F\_AUTO","50":"F0\_5","70":"F0\_7","80":"F0\_8","90":"F0\_9","95":"F0\_95","100":"F1\_0","110":"F1\_1","120":"F1\_2","140":"F1\_4","160":"F1\_6","170":"F1\_7","180":"F1\_8","200":"F2","220":"F2\_2","240":"F2\_4","250":"F2\_5","280":"F2\_8","320":"F3\_2","330":"F3\_3","340":"F3\_4","350":"F3\_5","400":"F4","440":"F4\_4","450":"F4\_5","480":"F4\_8","500":"F5","560":"F5\_6","630":"F6\_3","670":"F6\_7","680":"F6\_8","710":"F7\_1","800":"F8","900":"F9","950":"F9\_5","960":"F9\_6","1000":"F10","1100":"F11","1300":"F13","1400":"F14","1600":"F16","1800":"F18","1900":"F19","2000":"F20","2200":"F22","2500":"F25","2700":"F27","2900":"F29","3200":"F32","3600":"F36","3800":"F38","4000":"F40","4500":"F45","5100":"F51","5400":"F54","5700":"F57","6400":"F64","7200":"F72","7600":"F76","8000":"F80","9000":"F90","10700":"F107","12800":"F128","18000":"F180","25600":"F256"} | 根据不同机型，范围不一致 |

**Example:**

```json
{
	"data": {
		"aperture_value": 5,
		"camera_type": "zoom",
		"payload_index": "39-0-7"
	},
	"method": "drc_camera_aperture_value_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_camera\_aperture\_value\_set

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
	"method": "drc_camera_aperture_value_set",
	"seq": 1
}
```

## 负载控制—相机快门

seq是递增的序号，保证指令顺序执行，与data同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_camera\_shutter\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text | {"length":""} | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| camera\_type | 相机类型 | enum\_string | {"wide":"广角","zoom":"变焦"} | 相机类型枚举 |
| shutter\_value | 快门设置 | enum\_int | {"0":"1/8000 s","1":"1/6400 s","2":"1/6000 s","3":"1/5000 s","4":"1/4000 s","5":"1/3200 s","6":"1/3000 s","7":"1/2500 s","8":"1/2000 s","9":"1/1600 s","10":"1/1500 s","11":"1/1250 s","12":"1/1000 s","13":"1/800 s","14":"1/725 s","15":"1/640 s","16":"1/500 s","17":"1/400 s","18":"1/350 s","19":"1/320 s","20":"1/250 s","21":"1/240 s","22":"1/200 s","23":"1/180 s","24":"1/160 s","25":"1/125 s","26":"1/120 s","27":"1/100 s","28":"1/90 s","29":"1/80 s","30":"1/60 s","31":"1/50 s","32":"1/40 s","33":"1/30 s","34":"1/25 s","35":"1/20 s","36":"1/15 s","37":"1/12.5 s","38":"1/10 s","39":"1/8 s","40":"1/6.25 s","41":"1/5 s","42":"1/4 s","43":"1/3 s","44":"1/2.5 s","45":"1/2 s","46":"1/1.67 s","47":"1/1.25 s","48":"1.0 s","49":"1.3 s","50":"1.6 s","51":"2.0 s","52":"2.5 s","53":"3.0 s","54":"3.2 s","55":"4.0 s","56":"5.0 s","57":"6.0 s","58":"7.0 s","59":"8.0 s","60":"Auto"} | 根据不同机型范围不一样 |

**Example:**

```json
{
	"data": {
		"shutter_value": 5,
		"camera_type": "zoom",
		"payload_index": "39-0-7"
	},
	"method": "drc_camera_shutter_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_camera\_shutter\_set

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
	"method": "drc_camera_shutter_set",
	"seq": 1
}
```

## 负载控制—ISO设置

seq是递增的序号，保证指令顺序执行，与data同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_camera\_iso\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text | {"length":""} | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| camera\_type | 相机类型 | enum\_string | {"wide":"广角","zoom":"变焦"} | 相机类型枚举 |
| iso\_value | ISO值 | enum\_int | {"0":"ISO\_AUTO","2":"ISO\_50","3":"ISO\_100","4":"ISO\_200","5":"ISO\_400","6":"ISO\_800","7":"ISO\_1600","8":"ISO\_3200","9":"ISO\_6400","10":"ISO\_12800","11":"ISO\_25600","12":"ISO\_51200","13":"ISO\_102400","255":"ISO\_FIXED"} | 不同机型范围不一样 |

**Example:**

```json
{
	"data": {
		"camera_type": "zoom",
		"iso_value": 5,
		"payload_index": "39-0-7"
	},
	"method": "drc_camera_iso_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_camera\_iso\_set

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
	"method": "drc_camera_iso_set",
	"seq": 1
}
```

## 负载控制—照片大小设置

seq 是递增的序号，保证指令顺序执行，与 data 同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_camera\_photo\_size\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| photo\_size | 照片大小 | enum\_int | {"0":"默认大小","1":"特小","2":"小","3":"中","4":"大","5":"特大"} | 捕捉照片的尺寸大小 |

**Example:**

```json
{
	"data": {
		"payload_index": "80-0-0",
		"photo_size": 1
	},
	"method": "drc_camera_photo_size_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_camera\_photo\_size\_set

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
	"method": "drc_camera_photo_size_set",
	"seq": 1
}
```

## 负载控制—视频分辨率设置

seq 是递增的序号，保证指令顺序执行，与 data 同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_video\_resolution\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| video\_resolution | 视频分辨率 | enum\_int | {"0":"1920×1080","1":"3840×2160"} | 可见光相机分辨率分别为 1920×1080、3840×2160。红外相机仅支持 640×512，无法设置 |

**Example:**

```json
{
	"data": {
		"payload_index": "81-0-0",
		"video_resolution": 0
	},
	"method": "drc_video_resolution_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_video\_resolution\_set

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
	"method": "drc_video_resolution_set",
	"seq": 1
}
```

## 红外照片格式设置

用于设置红外照片格式，需要直播镜头先切换为红外才可有效使用

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_camera\_photo\_format\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text | {"length":""} | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| photo\_format | 照片格式 | enum\_int | {"0":"RAW","1":"JPEG","2":"RAW\_JPEG","3":"TIFF\_8\_BIT","4":"TIFF\_14\_BIT","5":"TIFF\_14\_BIT\_LINEAR\_LOW\_TEMP\_RESOLUTION","6":"TIFF\_14\_BIT\_LINEAR\_HIGH\_TEMP\_RESOLUTION","7":"RADIOMETRIC\_JPEG","8":"RADIOMETRIC\_JPEG\_LOW","9":"RADIOMETRIC\_JPEG\_HIGH","16":"DLT664"} | 照片格式类型枚举。当前直播源为红外时读取红外照片格式，其他直播源读取广角照片格式。`7` 在部分资料中记作 RJPEG |

**Example:**

```json
{
  "seq": 1,
  "method": "drc_camera_photo_format_set",
  "data": {
    "payload_index": "81-0-0",
    "photo_format": 16
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_camera\_photo\_format\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

**Example:**

```json
{
  "seq": 1,
  "method": "drc_camera_photo_format_set",
  "data": {
    "result": 0
  }
}
```

## 负载控制—红外联动变焦

seq是递增的序号，保证指令顺序执行，与data同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_linkage\_zoom\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| state | 联动变焦状态 | bool | {"0":"关闭","1":"开启"} |  |

**Example:**

```json
{
	"data": {
		"payload_index": "81-0-0",
		"state": 0
	},
	"method": "drc_linkage_zoom_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_linkage\_zoom\_set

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
	"method": "drc_linkage_zoom_set",
	"seq": 1
}
```

## 负载控制—视频存储设置

seq 是递增的序号，保证指令顺序执行，与 data 同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_video\_storage\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| video\_storage\_settings | 视频存储 | array | {"size": -, "item\_type": text} | 视频存储类型{current, vision, ir}，根据机型可多选 |

**Example:**

```json
{
	"data": {
		"payload_index": "81-0-0",
		"video_storage_settings": [\
			"current",\
			"ir",\
			"vision"\
		]
	},
	"method": "drc_video_storage_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_video\_storage\_set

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
	"method": "drc_video_storage_set",
	"seq": 1
}
```

## 负载控制—照片存储设置

seq 是递增的序号，保证指令顺序执行，与 data 同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_photo\_storage\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| photo\_storage\_settings | 照片存储设置 | array | {"size": -, "item\_type": text} | 拍照存储类型{wide, zoom, ir}，可多选。必须至少设置一个，不支持一个都不设置 |

**Example:**

```json
{
	"data": {
		"payload_index": "81-0-0",
		"photo_storage_settings": [\
			"wide",\
			"zoom",\
			"ir"\
		]
	},
	"method": "drc_photo_storage_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_photo\_storage\_set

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
	"method": "drc_photo_storage_set",
	"seq": 1
}
```

## 负载控制—设置定时拍

seq 是递增的序号，保证指令顺序执行，与 data 同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_interval\_photo\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text |  | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| interval | 定时拍照间隔 | enum\_string | {"1":"1s","2":"2s","3":"3s","5":"5s","7":"7s","10":"10s","15":"15s","20":"20s","30":"30s","60":"60s","0.7":"0.7s"} | 不同照片尺寸取值范围不一样。照片尺寸在 8K 以下时拍照间隔的设置没有限制。8K 照片不能设置0.7s 和 1s。请忽略照片尺寸在 8K 以上的场景。 |

**Example:**

```json
{
	"data": {
		"interval": 1,
		"payload_index": "80-0-0"
	},
	"method": "drc_interval_photo_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_interval\_photo\_set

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
	"method": "drc_interval_photo_set",
	"seq": 1
}
```

## 负载控制—切换相机模式

seq 是递增的序号，保证指令顺序执行，与 data 同级

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_camera\_mode\_switch

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_index | 相机枚举 | text | {"length":""} | 相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |
| camera\_mode | 模式 | enum\_int | {"0":"拍照","1":"录像","2":"智能低光","3":"全景拍照","4":"定时拍"} |  |

**Example:**

```json
{
    "data": {
        "camera_mode": 2,
        "payload_index": "81-0-0"
    },
    "method": "drc_camera_mode_switch",
    "seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_camera\_mode\_switch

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
    "method": "drc_camera_mode_switch",
    "seq": 1
}
```

## AI模型选择

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_ai\_model\_select

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| index | 模型索引 | int | 依据drc\_ai\_info\_push推送 |  |

**Example:**

```json

{
  "seq": 1,
  "method": "drc_ai_model_select",
  "data": {
    "index": 0
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_ai\_model\_select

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
  "method": "drc_ai_model_select",
  "seq": 1,
  "timestamp": 1790221089076
}
```

## AI识别开关设置

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_ai\_identify\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| on | AI识别开关 | enum\_int | {"0":"关闭","1":"开启","2":"红外识别"} |  |

**Example:**

```json

{
  "seq": 1,
  "method": "drc_ai_identify_set",
  "data": {
    "on": 1
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_ai\_identify\_set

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
  "method": "drc_ai_identify_set",
  "seq": 1
}
```

## AI跟随开关设置

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_ai\_spotlight\_zoom\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| on | AI跟随开关 | enum\_int | {"0":"关闭","1":"开启"} |  |

**Example:**

```json

{
  "seq": 1,
  "method": "drc_ai_spotlight_zoom_set",
  "data": {
    "on": 1
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_ai\_spotlight\_zoom\_set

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
  "method": "drc_ai_spotlight_zoom_set",
  "seq": 1
}
```

## AI识别目标跟随

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_ai\_spotlight\_zoom\_track

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| target\_index | 目标index | int |  | 依据直播流推送 |

**Example:**

```json

{
  "seq": 1,
  "method": "drc_ai_spotlight_zoom_track",
  "data": {
    "target_index": 0
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_ai\_spotlight\_zoom\_track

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
  "method": "drc_ai_spotlight_zoom_track",
  "seq": 1,
  "timestamp": 1790235378384
}
```

## AI框选目标跟随

**注意：** 四个坐标字段的单位为画面宽/高的 1/10000，取值范围 0~10000（画面正中为 `5000`）。

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_ai\_spotlight\_zoom\_select

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| center\_x | 框的中心点x坐标 | double | {"max":10000,"min":0} | 框中心的 X 坐标，单位为 1/10000 画面宽度 |
| center\_y | 框的中心点y坐标 | double | {"max":10000,"min":0} | 框中心的 Y 坐标，单位为 1/10000 画面高度 |
| height | 框的高度 | double | {"max":10000,"min":0} | 框高度，单位为 1/10000 画面高度 |
| width | 框的宽度 | double | {"max":10000,"min":0} | 框宽度，单位为 1/10000 画面宽度 |

**Example:**

```json

{
  "seq": 1,
  "method": "drc_ai_spotlight_zoom_select",
  "data": {
    "center_x":5000,
    "center_y":5000,
    "height":2000,
    "width":2000
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_ai\_spotlight\_zoom\_select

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
  "method": "drc_ai_spotlight_zoom_select",
  "seq": 1,
  "timestamp": 1790235377292
}
```

## AI框选目标跟随确认

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_ai\_spotlight\_zoom\_confirm

**Data:** null

**Example:**

```json
{
  "seq": 1,
  "method": "drc_ai_spotlight_zoom_confirm",
  "data": {
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_ai\_spotlight\_zoom\_confirm

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

**Example:**

```json
{
  "seq": 1,
  "method": "drc_ai_spotlight_zoom_confirm",
  "data": {
    "result": 0
  },
  "timestamp": 1790221090210
}
```

## 停止目标跟随

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_ai\_spotlight\_zoom\_stop

**Data:** null

**Example:**

```json
{
  "seq": 1,
  "method": "drc_ai_spotlight_zoom_stop",
  "data": {
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_ai\_spotlight\_zoom\_stop

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

**Example:**

```json
{
  "seq": 1,
  "method": "drc_ai_spotlight_zoom_stop",
  "data": {
    "result": 0
  },
  "timestamp": 1790234736560
}
```

## 设置AI识别置信度模式

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_ai\_identify\_score\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| score\_mode | AI识别置信度模式 | enum\_int | {"0":"无效值","1":"计数模式","2":"搜救模式","3":"用户自定义模式"} |  |

**Example:**

```json

{
  "seq": 1,
  "method": "drc_ai_identify_score_mode_set",
  "data": {
    "score_mode": 1
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_ai\_identify\_score\_mode\_set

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
  "method": "drc_ai_identify_score_mode_set",
  "seq": 1,
  "timestamp": 1790231925553
}
```

## 设置AI识别置信度

置信度模式为用户自定义模式时可自由设置置信度分数

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_ai\_identify\_score\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| score | AI识别置信度分数 | int | {"max":"100","min":"0","step":"1"} |  |

**Example:**

```json

{
  "seq": 1,
  "method": "drc_ai_identify_score_set",
  "data": {
    "score": 100
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_ai\_identify\_score\_set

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
  "method": "drc_ai_identify_score_set",
  "seq": 1,
  "timestamp": 1790231926154
}
```

## 重置AI识别置信度

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_ai\_identify\_score\_reset

**Data:** null

**Example:**

```json
{
  "seq": 1,
  "method": "drc_ai_identify_score_reset",
  "data": {
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_ai\_identify\_score\_reset

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 返回码 | int |  | 非 0 代表错误 |

**Example:**

```json
{
  "seq": 1,
  "method": "drc_ai_identify_score_reset",
  "data": {
    "result": 0
  },
  "timestamp": 1790231926774
}
```

## 设置AI识别目标过滤列表

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_ai\_identify\_filter\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| filters | AI识别目标过滤列表 | array | {"size": -, "item\_type": int} | 三方模型filters 数值需使用对应的 label index 加 128 偏移后生成。例如：label index 为 1 则 filters 值为 129。该偏移需由云端自行计算后下发，设备侧不会自动换算 |

**Example:**

```json

{
  "seq": 1,
  "method": "drc_ai_identify_filter_set",
  "data": {
    "filters": [1, 2, 3]
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_ai\_identify\_filter\_set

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
  "method": "drc_ai_identify_filter_set",
  "seq": 1,
  "timestamp": 1790231927376
}
```

## 负载控制—算法去雾模式设置

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_algorithm\_dehaze\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| mode | 去雾模式 | enum\_int | {"0":"关闭","1":"开启","2":"自动"} |  |

**Example:**

```json
{
	"data": {
		"mode": 1
	},
	"method": "drc_algorithm_dehaze_mode_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_algorithm\_dehaze\_mode\_set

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
	"method": "drc_algorithm_dehaze_mode_set",
	"seq": 1
}
```

## 负载控制—算法去雾等级设置

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_algorithm\_dehaze\_level\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| level | 去雾等级 | enum\_int | {"1":"一级","2":"二级","3":"三级","4":"四级，同时开启除雾滤光片"} | 等级越高去雾强度越大 |

**Example:**

```json
{
	"data": {
		"level": 2
	},
	"method": "drc_algorithm_dehaze_level_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_algorithm\_dehaze\_level\_set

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
	"method": "drc_algorithm_dehaze_level_set",
	"seq": 1
}
```

## 负载控制—预录状态设置

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_pre\_recorded\_status\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| status | 录像计划 | enum\_int | {"0":"普通录像","1":"预录制","2":"循环录制"} | 预录制会把按下录像前的一段画面一并保存，时长由「预录时长设置」决定 |

**Example:**

```json
{
	"data": {
		"status": 1
	},
	"method": "drc_pre_recorded_status_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_pre\_recorded\_status\_set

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
	"method": "drc_pre_recorded_status_set",
	"seq": 1
}
```

## 负载控制—预录时长设置

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_pre\_recorded\_time\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| pre\_recorded\_time | 预录时长 | enum\_int | {"5":"5 秒","10":"10 秒","15":"15 秒","30":"30 秒","60":"60 秒"} | 单位秒，只接受枚举中列出的取值 |

**Example:**

```json
{
	"data": {
		"pre_recorded_time": 15
	},
	"method": "drc_pre_recorded_time_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_pre\_recorded\_time\_set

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
	"method": "drc_pre_recorded_time_set",
	"seq": 1
}
```

## 负载控制—红外超分设置

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_thermal\_super\_resolution\_enable

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| status | 使能状态 | enum\_int | {"0":"关闭","1":"开启"} |  |

**Example:**

```json
{
	"data": {
		"status": 1
	},
	"method": "drc_thermal_super_resolution_enable",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_thermal\_super\_resolution\_enable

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
	"method": "drc_thermal_super_resolution_enable",
	"seq": 1
}
```

## 负载控制—辅助影像开关设置

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_assistant\_video\_switch\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| switch | 辅助影像开关 | enum\_int | {"0":"关闭","1":"开启"} |  |

**Example:**

```json
{
	"data": {
		"switch": 1
	},
	"method": "drc_assistant_video_switch_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_assistant\_video\_switch\_set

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
	"method": "drc_assistant_video_switch_set",
	"seq": 1
}
```

## 负载控制—辅助影像模式设置

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_assistant\_video\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| mode | 辅助影像模式 | enum\_int | {"0":"关闭","1":"手动，前方影像","2":"手动，后方影像","3":"手动，左方影像","4":"手动，右方影像","127":"自动"} | 自动模式下由设备按飞行方向选择画面 |

**Example:**

```json
{
	"data": {
		"mode": 127
	},
	"method": "drc_assistant_video_mode_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_assistant\_video\_mode\_set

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
	"method": "drc_assistant_video_mode_set",
	"seq": 1
}
```

## 负载控制—鼠标跟随开关设置

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_follow\_mouse\_motion\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| switch | 鼠标跟随开关 | enum\_int | {"0":"关闭","1":"开启"} |  |

**Example:**

```json
{
	"data": {
		"switch": 1
	},
	"method": "drc_follow_mouse_motion_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_follow\_mouse\_motion\_set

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
	"method": "drc_follow_mouse_motion_set",
	"seq": 1
}
```

## 负载控制—鼠标跟随参数设置

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_follow\_mouse\_parameter\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| speed | 跟随速度 | int |  |  |

**Example:**

```json
{
	"data": {
		"speed": 5
	},
	"method": "drc_follow_mouse_parameter_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_follow\_mouse\_parameter\_set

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
	"method": "drc_follow_mouse_parameter_set",
	"seq": 1
}
```

## 负载控制—红外增益模式设置

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_thermal\_gain\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| thermal\_gain\_mode | 增益模式 | enum\_int | {"0":"自动","1":"低增益","2":"高增益","3":"超清"} | 低增益测温范围大，高增益测温精度高 |

**Example:**

```json
{
	"data": {
		"thermal_gain_mode": 0
	},
	"method": "drc_thermal_gain_mode_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_thermal\_gain\_mode\_set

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
	"method": "drc_thermal_gain_mode_set",
	"seq": 1
}
```

## 负载控制—红外调色盘设置

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_thermal\_current\_palette\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| palette\_style | 调色盘样式 | enum\_int | {"0":"白热","1":"黑热","2":"红热","3":"绿热","4":"融合","5":"彩虹","6":"铁红 1","7":"铁红 2","8":"冰火","9":"深褐","10":"热铁","11":"彩色 1","12":"彩色 2","13":"雨","14":"高温区","15":"彩虹 2","16":"灰度","17":"金属","18":"低温区"} | 具体支持哪些样式取决于红外镜头型号，不支持的样式下发后会返回错误码 |

**Example:**

```json
{
	"data": {
		"palette_style": 0
	},
	"method": "drc_thermal_current_palette_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_thermal\_current\_palette\_set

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
	"method": "drc_thermal_current_palette_set",
	"seq": 1
}
```

## 负载控制—相机设置重置

**注意：** 重置完成后设备会重新推送一次相机状态（`drc_camera_state_push`）。

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_camera\_settings\_reset

**Data:**

**Example:**

```json
{
	"data": {},
	"method": "drc_camera_settings_reset",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_camera\_settings\_reset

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
	"method": "drc_camera_settings_reset",
	"seq": 1
}
```

## 负载控制—镜头除雾

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_clean\_fog

**Data:**

**Example:**

```json
{
	"data": {},
	"method": "drc_clean_fog",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_clean\_fog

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
	"method": "drc_clean_fog",
	"seq": 1
}
```

## 负载控制—相机水印设置

**注意：** 本指令支持局部更新，只下发需要改动的字段，未下发的字段保留设备上原有配置；`global_enable` 为总开关，同时作用于直播、照片与视频三类画面。

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_camera\_watermark\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| global\_enable | 水印总开关 | enum\_int | {"0":"关闭","1":"开启"} | 可选。同时控制直播、照片与视频水印 |
| drone\_type\_enable | 机型水印开关 | enum\_int | {"0":"关闭","1":"开启"} | 可选 |
| manufacturer\_enable | 厂商水印开关 | enum\_int | {"0":"关闭","1":"开启"} | 可选 |
| drone\_sn\_enable | 飞行器 SN 水印开关 | enum\_int | {"0":"关闭","1":"开启"} | 可选 |
| datetime\_enable | 日期时间水印开关 | enum\_int | {"0":"关闭","1":"开启"} | 可选 |
| gps\_enable | 位置水印开关 | enum\_int | {"0":"关闭","1":"开启"} | 可选 |
| user\_custom\_string\_enable | 自定义水印开关 | enum\_int | {"0":"关闭","1":"开启"} | 可选 |
| user\_custom\_string | 自定义水印文本 | text |  | 可选。配合 `user_custom_string_enable` 使用 |
| layout | 水印位置 | enum\_int | {"0":"左上，默认","1":"左下","2":"右上","3":"右下"} | 可选 |

**Example:**

```json
{
	"data": {
		"datetime_enable": 1,
		"global_enable": 1,
		"gps_enable": 1,
		"layout": 0,
		"user_custom_string": "example",
		"user_custom_string_enable": 1
	},
	"method": "drc_camera_watermark_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_camera\_watermark\_set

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
	"method": "drc_camera_watermark_set",
	"seq": 1
}
```

## 算力盒子应用控制

**注意：**`index` 取自「算力盒子状态上报」。

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_ai\_box\_app\_control

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| index | 算力盒子索引 | int |  | 取自 `drc_ai_box_info_push` 上报的同名字段 |
| app\_id | 应用 ID | text |  | 取自 `drc_ai_box_info_push` 上报的 `app_list[].id` |
| app\_action | 应用操作 | enum\_int | {"0":"卸载应用","1":"启动应用","2":"停止应用","3":"清除应用日志"} |  |

**Example:**

```json
{
	"data": {
		"app_action": 1,
		"app_id": "app-0001",
		"index": 0
	},
	"method": "drc_ai_box_app_control",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_ai\_box\_app\_control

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
	"method": "drc_ai_box_app_control",
	"seq": 1
}
```

## 倒计时动作控制

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_count\_down\_action\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| count\_down\_type | 倒计时类型 | enum\_int | {"0":"低电量返航倒计时","1":"低电量降落倒计时","2":"图传链路中断返航倒计时（遥控器链路仍在）","3":"水面降落提示倒计时","4":"图传信号质量差倒计时，超时后阻止起飞"} | 需与上报的倒计时类型一致 |
| action\_type | 动作 | enum\_int | {"0":"取消","1":"立即执行","2":"桨保护罩未安装","3":"桨保护罩已安装"} | 取值 2、3 仅用于水面降落倒计时，用于回传桨保护罩的安装情况 |

**Example:**

```json
{
	"data": {
		"action_type": 0,
		"count_down_type": 0
	},
	"method": "drc_count_down_action_set",
	"seq": 1
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_count\_down\_action\_set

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
	"method": "drc_count_down_action_set",
	"seq": 1
}
```

请问您的文档阅读体验如何？

- [飞行器状态信息上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E9%A3%9E%E8%A1%8C%E5%99%A8%E7%8A%B6%E6%80%81%E4%BF%A1%E6%81%AF%E4%B8%8A%E6%8A%A5)
- [相机状态上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E7%9B%B8%E6%9C%BA%E7%8A%B6%E6%80%81%E4%B8%8A%E6%8A%A5)
- [摄像头osd 推送](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E6%91%84%E5%83%8F%E5%A4%B4osd-%E6%8E%A8%E9%80%81)
- [拍照信息上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E6%8B%8D%E7%85%A7%E4%BF%A1%E6%81%AF%E4%B8%8A%E6%8A%A5)
- [AI状态上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#ai%E7%8A%B6%E6%80%81%E4%B8%8A%E6%8A%A5)
- [算力盒子状态上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E7%AE%97%E5%8A%9B%E7%9B%92%E5%AD%90%E7%8A%B6%E6%80%81%E4%B8%8A%E6%8A%A5)
- [倒计时状态上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E5%80%92%E8%AE%A1%E6%97%B6%E7%8A%B6%E6%80%81%E4%B8%8A%E6%8A%A5)
- [夜景模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E5%A4%9C%E6%99%AF%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)
- [降噪等级设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E9%99%8D%E5%99%AA%E7%AD%89%E7%BA%A7%E8%AE%BE%E7%BD%AE)
- [黑白夜视使能](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E9%BB%91%E7%99%BD%E5%A4%9C%E8%A7%86%E4%BD%BF%E8%83%BD)
- [近红外补光使能](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%BF%91%E7%BA%A2%E5%A4%96%E8%A1%A5%E5%85%89%E4%BD%BF%E8%83%BD)
- [强制降落](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E5%BC%BA%E5%88%B6%E9%99%8D%E8%90%BD)
- [急停](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E6%80%A5%E5%81%9C)
- [紧急降落](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E7%B4%A7%E6%80%A5%E9%99%8D%E8%90%BD)
- [DRC初始状态订阅](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#drc%E5%88%9D%E5%A7%8B%E7%8A%B6%E6%80%81%E8%AE%A2%E9%98%85)
- [夜航灯设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E5%A4%9C%E8%88%AA%E7%81%AF%E8%AE%BE%E7%BD%AE)
- [飞行控制—隐蔽模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E9%A3%9E%E8%A1%8C%E6%8E%A7%E5%88%B6%E2%80%94%E9%9A%90%E8%94%BD%E6%A8%A1%E5%BC%8F)
- [负载控制—相机光圈](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E5%85%89%E5%9C%88)
- [负载控制—相机快门](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E5%BF%AB%E9%97%A8)
- [负载控制—ISO设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94iso%E8%AE%BE%E7%BD%AE)
- [负载控制—照片大小设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%85%A7%E7%89%87%E5%A4%A7%E5%B0%8F%E8%AE%BE%E7%BD%AE)
- [负载控制—视频分辨率设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E8%A7%86%E9%A2%91%E5%88%86%E8%BE%A8%E7%8E%87%E8%AE%BE%E7%BD%AE)
- [红外照片格式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E7%BA%A2%E5%A4%96%E7%85%A7%E7%89%87%E6%A0%BC%E5%BC%8F%E8%AE%BE%E7%BD%AE)
- [负载控制—红外联动变焦](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E8%81%94%E5%8A%A8%E5%8F%98%E7%84%A6)
- [负载控制—视频存储设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E8%A7%86%E9%A2%91%E5%AD%98%E5%82%A8%E8%AE%BE%E7%BD%AE)
- [负载控制—照片存储设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%85%A7%E7%89%87%E5%AD%98%E5%82%A8%E8%AE%BE%E7%BD%AE)
- [负载控制—设置定时拍](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E8%AE%BE%E7%BD%AE%E5%AE%9A%E6%97%B6%E6%8B%8D)
- [负载控制—切换相机模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E5%88%87%E6%8D%A2%E7%9B%B8%E6%9C%BA%E6%A8%A1%E5%BC%8F)
- [AI模型选择](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#ai%E6%A8%A1%E5%9E%8B%E9%80%89%E6%8B%A9)
- [AI识别开关设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#ai%E8%AF%86%E5%88%AB%E5%BC%80%E5%85%B3%E8%AE%BE%E7%BD%AE)
- [AI跟随开关设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#ai%E8%B7%9F%E9%9A%8F%E5%BC%80%E5%85%B3%E8%AE%BE%E7%BD%AE)
- [AI识别目标跟随](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#ai%E8%AF%86%E5%88%AB%E7%9B%AE%E6%A0%87%E8%B7%9F%E9%9A%8F)
- [AI框选目标跟随](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#ai%E6%A1%86%E9%80%89%E7%9B%AE%E6%A0%87%E8%B7%9F%E9%9A%8F)
- [AI框选目标跟随确认](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#ai%E6%A1%86%E9%80%89%E7%9B%AE%E6%A0%87%E8%B7%9F%E9%9A%8F%E7%A1%AE%E8%AE%A4)
- [停止目标跟随](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E5%81%9C%E6%AD%A2%E7%9B%AE%E6%A0%87%E8%B7%9F%E9%9A%8F)
- [设置AI识别置信度模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%AE%BE%E7%BD%AEai%E8%AF%86%E5%88%AB%E7%BD%AE%E4%BF%A1%E5%BA%A6%E6%A8%A1%E5%BC%8F)
- [设置AI识别置信度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%AE%BE%E7%BD%AEai%E8%AF%86%E5%88%AB%E7%BD%AE%E4%BF%A1%E5%BA%A6)
- [重置AI识别置信度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E9%87%8D%E7%BD%AEai%E8%AF%86%E5%88%AB%E7%BD%AE%E4%BF%A1%E5%BA%A6)
- [设置AI识别目标过滤列表](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%AE%BE%E7%BD%AEai%E8%AF%86%E5%88%AB%E7%9B%AE%E6%A0%87%E8%BF%87%E6%BB%A4%E5%88%97%E8%A1%A8)
- [负载控制—算法去雾模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%AE%97%E6%B3%95%E5%8E%BB%E9%9B%BE%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)
- [负载控制—算法去雾等级设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%AE%97%E6%B3%95%E5%8E%BB%E9%9B%BE%E7%AD%89%E7%BA%A7%E8%AE%BE%E7%BD%AE)
- [负载控制—预录状态设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E9%A2%84%E5%BD%95%E7%8A%B6%E6%80%81%E8%AE%BE%E7%BD%AE)
- [负载控制—预录时长设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E9%A2%84%E5%BD%95%E6%97%B6%E9%95%BF%E8%AE%BE%E7%BD%AE)
- [负载控制—红外超分设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E8%B6%85%E5%88%86%E8%AE%BE%E7%BD%AE)
- [负载控制—辅助影像开关设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E8%BE%85%E5%8A%A9%E5%BD%B1%E5%83%8F%E5%BC%80%E5%85%B3%E8%AE%BE%E7%BD%AE)
- [负载控制—辅助影像模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E8%BE%85%E5%8A%A9%E5%BD%B1%E5%83%8F%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)
- [负载控制—鼠标跟随开关设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E9%BC%A0%E6%A0%87%E8%B7%9F%E9%9A%8F%E5%BC%80%E5%85%B3%E8%AE%BE%E7%BD%AE)
- [负载控制—鼠标跟随参数设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E9%BC%A0%E6%A0%87%E8%B7%9F%E9%9A%8F%E5%8F%82%E6%95%B0%E8%AE%BE%E7%BD%AE)
- [负载控制—红外增益模式设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E5%A2%9E%E7%9B%8A%E6%A8%A1%E5%BC%8F%E8%AE%BE%E7%BD%AE)
- [负载控制—红外调色盘设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%BA%A2%E5%A4%96%E8%B0%83%E8%89%B2%E7%9B%98%E8%AE%BE%E7%BD%AE)
- [负载控制—相机设置重置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E8%AE%BE%E7%BD%AE%E9%87%8D%E7%BD%AE)
- [负载控制—镜头除雾](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E9%95%9C%E5%A4%B4%E9%99%A4%E9%9B%BE)
- [负载控制—相机水印设置](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E8%B4%9F%E8%BD%BD%E6%8E%A7%E5%88%B6%E2%80%94%E7%9B%B8%E6%9C%BA%E6%B0%B4%E5%8D%B0%E8%AE%BE%E7%BD%AE)
- [算力盒子应用控制](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E7%AE%97%E5%8A%9B%E7%9B%92%E5%AD%90%E5%BA%94%E7%94%A8%E6%8E%A7%E5%88%B6)
- [倒计时动作控制](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/remote-control.html#%E5%80%92%E8%AE%A1%E6%97%B6%E5%8A%A8%E4%BD%9C%E6%8E%A7%E5%88%B6)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了