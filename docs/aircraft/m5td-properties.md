# M5TD 设备属性

2026-12-10

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/10.aircraft/30.m5td-properties.md)

- [设备属性列表](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/aircraft/m5td-properties.html#%E8%AE%BE%E5%A4%87%E5%B1%9E%E6%80%A7%E5%88%97%E8%A1%A8)

### 设备属性列表

大疆机场 4 配套的飞行器为 **Matrice 5TD**（简称 M5TD）。飞行器以自身 SN 作为 _{device\_sn}_ 上报 osd / state 报文，报文中的 `gateway` 字段为网关设备 SN。设备属性的推送与设置报文格式见 [机场 4 设备属性open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/properties.html)。

下表为飞行器自身属性与负载属性。其中 `cameras` 为相机信息数组，`type_subtype_gimbalindex` 表示以负载编号（ _{type-subtype-gimbalindex}_）作为 key 的负载属性对象。

- pushMode：

  - 0：设备推送定频数据，设备将以 0.5HZ 的频率定时上报 (Topic:thing/product/ _{device\_sn}_/osd)
  - 1：设备推送状态数据，设备在状态变化时上报（Topic:thing/product/ _{device\_sn}_/state）
- accessMode：

  - r：属性只读
  - rw：属性可读写 (Topic:thing/product/ _{gateway\_sn}_/property/set)

| Column | Name | Type | constraint | Description | accessMode | pushMode |
| --- | --- | --- | --- | --- | --- | --- |
| country | 国家区域码 | text |  |  | r | 0 |
| mode\_code | 飞行器状态 | enum\_int | {"0":"待机","1":"起飞准备","2":"起飞准备完毕","3":"手动飞行","4":"自动起飞","5":"航线飞行","6":"全景拍照","7":"智能跟随","8":"ADS-B 躲避","9":"自动返航","10":"自动降落","11":"强制降落","12":"三桨叶降落","13":"升级中","14":"未连接","15":"APAS","16":"虚拟摇杆状态","17":"指令飞行","18":"空中 RTK 收敛模式","19":"视觉踏勘选址模式","20":"POI环绕","21":"离场航线"} |  | r | 0 |
| mode\_code\_reason | 飞行器进入当前状态的原因 | enum\_int | {"0":"无意义","1":"电池电量不足（返航、降落）","2":"电池电压不足（返航、降落）","3":"电压严重过低（返航、降落）","4":"遥控器按键请求（起飞、返航、降落）","5":"App 请求（起飞、返航、降落）","6":"遥控信号丢失（返航、降落、悬停）","7":"导航、SDK 等外部设备触发（起飞、返航、降落）","8":"进入机场限飞区（降落）","9":"虽然触发了返航但是因为距离 Home 点距离太近（降落）","10":"虽然触发了返航但是因为距离 Home 点距离太远（降落）","11":"执行航点任务时请求（起飞）","12":"返航阶段到达 Home 点上方后请求（降落）","13":"飞行器高度下降，距地面 0.7m（二段降落限低）时，继续下降导致（降落）","14":"App、SDK 等设备强制突破限低保护进行（降落）","15":"因为周围有航班经过而请求（返航、降落）","16":"因为高度控制失败请求（返航、降落）","17":"智能低电量返航后进入（降落）","18":"AP控制飞行模式（手动飞行）","19":"硬件异常（返航、降落）","20":"防触地保护结束（降落）","21":"返航取消（悬停）","22":"返航时遇到障碍物（降落）","23":"大风返航"} |  | r | 1 |
| cameras | 飞行器相机信息 | array | {"size": -, "item\_type": struct} |  | r | 0 |
| »remain\_photo\_num | 剩余拍照张数 | int |  |  |  | 0 |
| »remain\_record\_duration | 剩余录像时间 | int | {"max":"","min":"","step":"","unit\_name":"秒 / s"} |  |  | 0 |
| »record\_time | 视频录制时长 | int | {"max":"","min":"","step":"","unit\_name":"秒 / s"} |  |  | 0 |
| »payload\_index | 负载编号 | text |  | 负载编号，相机枚举值。非标准的 device\_mode\_key，格式为 {type-subtype-gimbalindex}，可以参考 [产品支持open in new window](https://developer.dji.com/doc/cloud-api-tutorial/cn/overview/product-support.html) |  | 0 |
| »camera\_mode | 相机模式 | enum\_int | {"0":"拍照","1":"录像","2":"智能低光","3":"全景拍照","4":"定时拍照"} |  |  | 0 |
| »photo\_state | 拍照状态 | enum\_int | {"0":"空闲","1":"拍照中"} |  |  | 0 |
| »screen\_split\_enable | 分屏是否使能 | bool | {"0":"分屏使能关闭","1":"分屏使能开启"} |  |  | 0 |
| »recording\_state | 录像状态 | enum\_int | {"0":"空闲","1":"录像中","2":"预录中"} | 开启预录制后优先上报 `2` |  | 0 |
| »zoom\_factor | 变焦倍数 | float |  |  |  | 0 |
| »ir\_zoom\_factor | 红外变焦倍数 | float |  |  |  | 0 |
| »liveview\_world\_region | 视场角（FOV）在 liveview 中的区域 | struct |  | 变焦相机的视场角相对于广角相机或者红外相机的视场角，在 liveview 中会有所不同。坐标原点为镜头左上角 |  | 0 |
| »»left | 左上角的 x 轴起始点 | float |  |  | r | 0 |
| »»top | 左上角的 y 轴起始点 | float |  |  | r | 0 |
| »»right | 右下角的 x 轴起始点 | float |  |  | r | 0 |
| »»bottom | 右下角的 y 轴起始点 | float |  |  | r | 0 |
| »photo\_storage\_settings | 照片存储设置集合 | array | {"size": -, "item\_type": enum\_string} | 取值范围{current, wide, zoom, ir,vision} |  | 0 |
| »video\_storage\_settings | 视频存储设置集合 | array | {"size": -, "item\_type": enum\_string} | 取值范围{current, wide, zoom, ir,vision} |  | 0 |
| »wide\_exposure\_mode | 广角镜头曝光模式 | enum\_int | {"1":"自动","2":"快门优先曝光","3":"光圈优先曝光","4":"手动曝光"} | 当前配置的广角镜头曝光模式 |  | 0 |
| »wide\_focus\_mode | 广角镜头对焦模式 | enum\_int | {"0":"MF","1":"AFS","2":"AFC","3":"FINE\_TUNE"} | 新增 3 手动精细对焦 |  | 0 |
| »wide\_focus\_state | 广角镜头对焦状态 | enum\_int | {"0":"空闲","1":"对焦中","2":"对焦成功","3":"对焦失败"} |  |  | 0 |
| »wide\_focus\_value | 广角镜头对焦值 | int |  |  |  | 0 |
| »wide\_max\_focus\_value | 广角镜头最大对焦值 | int |  |  |  | 0 |
| »wide\_min\_focus\_value | 广角镜头最小对焦值 | int |  |  |  | 0 |
| »wide\_calibrate\_farthest\_focus\_value | 广角镜头标定的最远对焦值 | int |  | 最清晰的最远位置对焦值 |  | 0 |
| »wide\_calibrate\_nearest\_focus\_value | 广角镜头标定的最近对焦值 | int |  | 最清晰的最近位置对焦值 |  | 0 |
| »wide\_iso | 广角镜头感光度 | enum\_int | {"0":"Auto","1":"Auto(High Sense)","2":"50","3":"100","4":"200","5":"400","6":"800","7":"1600","8":"3200","9":"6400","10":"12800","11":"25600","12":"51200","13":"102400","255":"FIXED"} | 当前配置的广角镜头感光度 |  | 0 |
| »wide\_shutter\_speed | 广角镜头快门速度 | enum\_int | {"0":"1/8000 s","1":"1/6400 s","2":"1/6000 s","3":"1/5000 s","4":"1/4000 s","5":"1/3200 s","6":"1/3000 s","7":"1/2500 s","8":"1/2000 s","9":"1/1600 s","10":"1/1500 s","11":"1/1250 s","12":"1/1000 s","13":"1/800 s","14":"1/725 s","15":"1/640 s","16":"1/500 s","17":"1/400 s","18":"1/350 s","19":"1/320 s","20":"1/250 s","21":"1/240 s","22":"1/200 s","23":"1/180 s","24":"1/160 s","25":"1/125 s","26":"1/120 s","27":"1/100 s","28":"1/90 s","29":"1/80 s","30":"1/60 s","31":"1/50 s","32":"1/40 s","33":"1/30 s","34":"1/25 s","35":"1/20 s","36":"1/15 s","37":"1/12.5 s","38":"1/10 s","39":"1/8 s","40":"1/6.25 s","41":"1/5 s","42":"1/4 s","43":"1/3 s","44":"1/2.5 s","45":"1/2 s","46":"1/1.67 s","47":"1/1.25 s","48":"1.0 s","49":"1.3 s","50":"1.6 s","51":"2.0 s","52":"2.5 s","53":"3.0 s","54":"3.2 s","55":"4.0 s","56":"5.0 s","57":"6.0 s","58":"7.0 s","59":"8.0 s","60":"9.0 s","61":"10.0 s","62":"11.0 s","63":"13.0 s","64":"15.0 s","65":"16.0 s","66":"20.0 s","67":"23.0 s","68":"25.0 s","69":"30.0 s","70":"40.0 s","71":"50.0 s","72":"60.0 s","73":"80.0 s","74":"100.0 s","75":"120.0 s","76":"1/20000s","77":"1/16000s","78":"1/12800 s","79":"1/10000s","65534":"Auto"} | 当前配置的广角镜头快门速度 |  | 0 |
| »wide\_exposure\_value | 广角镜头曝光值 | enum\_int | {"1":"-5.0EV","2":"-4.7EV","3":"-4.3EV","4":"-4.0EV","5":"-3.7EV","6":"-3.3EV","7":"-3.0EV","8":"-2.7EV","9":"-2.3EV","10":"-2.0EV","11":"-1.7EV","12":"-1.3EV","13":"-1.0EV","14":"-0.7EV","15":"-0.3EV","16":"0EV","17":"0.3EV","18":"0.7EV","19":"1.0EV","20":"1.3EV","21":"1.7EV","22":"2.0EV","23":"2.3EV","24":"2.7EV","25":"3.0EV","26":"3.3EV","27":"3.7EV","28":"4.0EV","29":"4.3EV","30":"4.7EV","31":"5.0EV","255":"FIXED"} | 当前配置的广角镜头曝光值 |  | 0 |
| »zoom\_exposure\_mode | 变焦镜头曝光模式 | enum\_int | {"1":"自动","2":"快门优先曝光","3":"光圈优先曝光","4":"手动曝光"} | 当前配置的变焦镜头曝光模式 |  | 0 |
| »zoom\_iso | 变焦镜头感光度 | enum\_int | {"0":"Auto","1":"Auto(High Sense)","2":"50","3":"100","4":"200","5":"400","6":"800","7":"1600","8":"3200","9":"6400","10":"12800","11":"25600","255":"FIXED"} | 当前配置的变焦镜头感光度 |  | 0 |
| »zoom\_shutter\_speed | 变焦镜头快门速度 | enum\_int | {"0":"1/8000 s","1":"1/6400 s","2":"1/6000 s","3":"1/5000 s","4":"1/4000 s","5":"1/3200 s","6":"1/3000 s","7":"1/2500 s","8":"1/2000 s","9":"1/1600 s","10":"1/1500 s","11":"1/1250 s","12":"1/1000 s","13":"1/800 s","14":"1/725 s","15":"1/640 s","16":"1/500 s","17":"1/400 s","18":"1/350 s","19":"1/320 s","20":"1/250 s","21":"1/240 s","22":"1/200 s","23":"1/180 s","24":"1/160 s","25":"1/125 s","26":"1/120 s","27":"1/100 s","28":"1/90 s","29":"1/80 s","30":"1/60 s","31":"1/50 s","32":"1/40 s","33":"1/30 s","34":"1/25 s","35":"1/20 s","36":"1/15 s","37":"1/12.5 s","38":"1/10 s","39":"1/8 s","40":"1/6.25 s","41":"1/5 s","42":"1/4 s","43":"1/3 s","44":"1/2.5 s","45":"1/2 s","46":"1/1.67 s","47":"1/1.25 s","48":"1.0 s","49":"1.3 s","50":"1.6 s","51":"2.0 s","52":"2.5 s","53":"3.0 s","54":"3.2 s","55":"4.0 s","56":"5.0 s","57":"6.0 s","58":"7.0 s","59":"8.0 s","65534":"Auto"} | 当前配置的变焦镜头快门速度 |  | 0 |
| »zoom\_exposure\_value | 变焦镜头曝光值 | enum\_int | {"1":"-5.0EV","2":"-4.7EV","3":"-4.3EV","4":"-4.0EV","5":"-3.7EV","6":"-3.3EV","7":"-3.0EV","8":"-2.7EV","9":"-2.3EV","10":"-2.0EV","11":"-1.7EV","12":"-1.3EV","13":"-1.0EV","14":"-0.7EV","15":"-0.3EV","16":"0EV","17":"0.3EV","18":"0.7EV","19":"1.0EV","20":"1.3EV","21":"1.7EV","22":"2.0EV","23":"2.3EV","24":"2.7EV","25":"3.0EV","26":"3.3EV","27":"3.7EV","28":"4.0EV","29":"4.3EV","30":"4.7EV","31":"5.0EV","255":"FIXED"} | 当前配置的变焦镜头曝光值 |  | 0 |
| »zoom\_focus\_mode | 变焦镜头对焦模式 | enum\_int | {"0":"MF","1":"AFS","2":"AFC","3":"FINE\_TUNE"} | 新增 3 手动精细对焦 |  | 0 |
| »zoom\_focus\_value | 变焦镜头对焦值 | int |  |  |  | 0 |
| »zoom\_max\_focus\_value | 变焦镜头最大对焦值 | int |  |  |  | 0 |
| »zoom\_min\_focus\_value | 变焦镜头最小对焦值 | int |  |  |  | 0 |
| »zoom\_calibrate\_farthest\_focus\_value | 变焦镜头标定的最远对焦值 | int |  | 最清晰的最远位置对焦值 |  | 0 |
| »zoom\_calibrate\_nearest\_focus\_value | 变焦镜头标定的最近对焦值 | int |  | 最清晰的最近位置对焦值 |  | 0 |
| »zoom\_focus\_state | 变焦镜头对焦状态 | enum\_int | {"0":"空闲","1":"对焦中","2":"对焦成功","3":"对焦失败"} |  |  | 0 |
| »ir\_metering\_mode | 红外测温模式 | enum\_int | {"0":"关闭测温","1":"点测温","2":"区域测温"} |  |  | 0 |
| »ir\_metering\_point | 红外测温点 | struct |  | 红外测温点相关信息 |  | 0 |
| »»x | 测温点坐标 x | double | {"max":1,"min":0} | 以镜头的左上角为坐标中心点，水平方向为 x | r | 0 |
| »»y | 测温点坐标 y | double | {"max":1,"min":0} | 以镜头的左上角为坐标中心点，竖直方向为 y | r | 0 |
| »»temperature | 测温点的温度 | double |  |  | r | 0 |
| »ir\_metering\_area | 红外测温区域 | struct |  | 红外测温区域相关信息 |  | 0 |
| »»x | 测温区域左上角点坐标 x | double | {"max":1,"min":0} | 以镜头的左上角为坐标中心点，水平方向为 x | r | 0 |
| »»y | 测温区域左上角点坐标 y | double | {"max":1,"min":0} | 以镜头的左上角为坐标中心点，竖直方向为 y | r | 0 |
| »»width | 测温区域宽度 | double | {"max":1,"min":0} |  | r | 0 |
| »»height | 测温区域高度 | double | {"max":1,"min":0} |  | r | 0 |
| »»aver\_temperature | 测温区域平均温度 | double |  |  | r | 0 |
| »»min\_temperature\_point | 测温区域最低温度点 | struct |  | 测温区域最低温度点相关信息 | r | 0 |
| »»»x | 最低温度点坐标 x | double | {"max":1,"min":0} | 以镜头的左上角为坐标中心点，水平方向为 x | r | 0 |
| »»»y | 最低温度点坐标 y | double | {"max":1,"min":0} | 以镜头的左上角为坐标中心点，竖直方向为 y | r | 0 |
| »»»temperature | 最低温度点的温度 | double |  |  | r | 0 |
| »»max\_temperature\_point | 测温区域最高温度点 | struct |  | 测温区域最高温度点相关信息 | r | 0 |
| »»»x | 最高温度点坐标 x | double | {"max":1,"min":0} | 以镜头的左上角为坐标中心点，水平方向为 x | r | 0 |
| »»»y | 最高温度点坐标 y | double | {"max":1,"min":0} | 以镜头的左上角为坐标中心点，竖直方向为 y | r | 0 |
| »»»temperature | 最高温度点的温度 | double |  |  | r | 0 |
| dongle\_infos | 4G Dongle信息 | array | {"size": -, "item\_type": struct} |  | r | 1 |
| »imei | dongle imei | text |  | Dongle 的唯一识别标志 | r | 0 |
| »dongle\_type | Dongle 类型 | enum\_int | {"6":"旧 Dongle","10":"支持 eSIM 的新 Dongle"} |  | r | 0 |
| »eid | dongle eid | text |  | eSIM 的唯一识别标志，用于公众号查询套餐、购买服务 | r | 0 |
| »esim\_activate\_state | eSIM 激活状态 | enum\_int | {"0":"未知","1":"未激活","2":"已激活"} | 需要激活才能使用 | r | 0 |
| »sim\_card\_state | SIM 卡状态 | enum\_int | {"0":"未插入","1":"已插入"} | Dongle 中实体 SIM 卡的插入状态 | r | 0 |
| »sim\_slot | SIM 卡槽使能状态 | enum\_int | {"0":"未知","1":"实体 SIM 卡","2":"eSIM"} | 标识 Dongle 当前正在使用的 SIM 卡槽 | r | 0 |
| »esim\_infos | eSIM 信息 | array | {"size": -, "item\_type": struct} |  | r | 0 |
| »»telecom\_operator | 支持的运营商 | enum\_int | {"0":"未知","1":"移动","2":"联通","3":"电信","4":"广电"} | eSIM 支持的运营商 | r | 0 |
| »»enabled | eSIM 使能状态 | bool | {"false":"未使用","true":"使用中"} | 同时刻只能有一个 eSIM 是使能的 | r | 0 |
| »»iccid | sim iccid | text |  | SIM 卡的唯一识别标志，可以用于实体 SIM 卡的套餐购买 | r | 0 |
| »sim\_info | SIM 卡信息 | struct |  | 可插入 Dongle 的实体 SIM 卡信息 | r | 0 |
| »»telecom\_operator | 支持的运营商 | enum\_int | {"0":"未知","1":"移动","2":"联通","3":"电信","4":"广电"} | SIM 卡支持的运营商 | r | 0 |
| »»sim\_type | SIM 卡类型 | enum\_int | {"0":"未知","1":"其他普通 SIM 卡","2":"三网卡"} | 实体 SIM 卡的类型 | r | 0 |
| »»iccid | sim iccid | text |  | SIM 卡的唯一识别标志，可以用于实体 SIM 卡的套餐购买 | r | 0 |
| »dongle\_sn | Dongle 序列号 | text |  |  | r | 0 |
| »netcard\_ability | 网卡能力 | struct |  |  | r | 0 |
| »»support\_basic\_apn\_set | 是否支持基本 APN 设置 | bool | {"false":"不支持","true":"支持"} |  | r | 0 |
| »»support\_esim | 是否支持 eSIM | bool | {"false":"不支持","true":"支持"} |  | r | 0 |
| »»support\_esim\_operator\_evaluation | 是否支持 eSIM 运营商评估 | bool | {"false":"不支持","true":"支持"} |  | r | 0 |
| »»support\_esim\_operator\_switch | 是否支持 eSIM 运营商切换 | bool | {"false":"不支持","true":"支持"} |  | r | 0 |
| »»support\_external\_simcard | 是否支持外置 SIM 卡 | bool | {"false":"不支持","true":"支持"} |  | r | 0 |
| »»support\_jump\_system\_set\_apn | 是否支持跳转系统设置 APN | bool | {"false":"不支持","true":"支持"} |  | r | 0 |
| »»support\_sim\_slot\_switch | 是否支持 SIM 卡槽切换 | bool | {"false":"不支持","true":"支持"} |  | r | 0 |
| »»support\_trisim | 是否支持三网卡 | bool | {"false":"不支持","true":"支持"} |  | r | 0 |
| »network\_quality | 网络信号质量 | int |  |  | r | 0 |
| »power\_state | Dongle 电源状态 | int |  |  | r | 0 |
| »seat\_index | Dongle 物理位置编号 | int |  |  | r | 0 |
| obstacle\_avoidance | 飞行器避障状态 | struct |  |  | r | 0 |
| »horizon | 水平避障状态 | enum\_int | {"0":"关闭","1":"开启"} |  |  | 0 |
| »upside | 上视避障状态 | enum\_int | {"0":"关闭","1":"开启"} |  |  | 0 |
| »downside | 下视避障状态 | enum\_int | {"0":"关闭","1":"开启"} |  |  | 0 |
| is\_near\_area\_limit | 是否接近限飞区 | enum\_int | {"0":"未达到限飞区","1":"接近限飞区"} |  | r | 0 |
| is\_near\_height\_limit | 是否接近设定的限制高度 | enum\_int | {"0":"未达到设定的限制高度","1":"接近设定的限制高度"} |  | r | 0 |
| height\_limit | 飞行器限高 | int | {"max":"1500","min":"20","step":"1","unit\_name":"米 / m"} | 飞行器位于解禁区域内时，用户设置的限高不生效 | rw | 0 |
| night\_lights\_state | 飞行器夜航灯状态 | enum\_int | {"0":"关闭","1":"打开"} |  | rw | 0 |
| activation\_time | 飞行器激活时间(unix 时间戳) | int | {"unit\_name":"秒 / s"} |  | r | 0 |
| maintain\_status | 保养信息 | struct |  |  | r | 0 |
| »maintain\_status\_array | 保养信息数组 | array | {"size": -, "item\_type": struct} |  |  | 0 |
| »»state | 保养状态 | enum\_int | {"0":"无保养","1":"有保养"} |  |  | 0 |
| »»last\_maintain\_type | 上一次保养类型 | enum\_int | {"1":"飞行器基础保养","2":"飞行器常规保养","3":"飞行器深度保养"} |  |  | 0 |
| »»last\_maintain\_time | 上一次保养时间 | date | {"unit\_name":"秒 / s"} |  |  | 0 |
| »»last\_maintain\_flight\_time | 上一次保养时飞行航时 | int | {"unit\_name":"小时 / h"} |  |  | 0 |
| »»last\_maintain\_flight\_sorties | 上一次保养时飞行架次 | int | {"max":"2147483647","min":"0","step":"1"} |  |  | 0 |
| total\_flight\_sorties | 飞行器累计飞行总架次 | int | {"max":"2147483647","min":"0","step":"1"} |  | r | 0 |
| track\_id | 航迹 ID | text | {"length":"64"} |  | r | 0 |
| position\_state | 搜星状态 | struct |  |  | r | 0 |
| »is\_fixed | 是否收敛 | enum\_int | {"0":"未开始","1":"收敛中","2":"收敛成功","3":"收敛失败"} |  |  | 0 |
| »quality | 搜星档位 | enum\_int | {"0":"0档","1":"1档","2":"2档","3":"3档","4":"4档","5":"5档","10":"RTK信号"} |  |  | 0 |
| »gps\_number | GPS 搜星数量 | int |  |  |  | 0 |
| »rtk\_number | RTK 搜星数量 | int |  |  |  | 0 |
| storage | 存储容量 | struct |  | 单位为 KB | r | 0 |
| »total | 总容量 | int | {"unit\_name":"千字节 / KB"} |  |  | 0 |
| »used | 已使用容量 | int | {"unit\_name":"千字节 / KB"} |  |  | 0 |
| battery | 飞行器电池信息 | struct |  |  | r | 0 |
| »capacity\_percent | 电池的总剩余电量 | int | {"max":100,"min":0} |  |  | 0 |
| »remain\_flight\_time | 剩余飞行时间 | int | {"unit\_name":"秒 / s"} |  |  | 0 |
| »remain\_job\_time | 剩余工作时间 | int | {"unit\_name":"秒 / s"} |  |  | 0 |
| »return\_home\_power | 返航所需电量百分比 | int | {"max":100,"min":0} |  |  | 0 |
| »landing\_power | 强制降落电量百分比 | int | {"max":100,"min":0} |  |  | 0 |
| »batteries | 电池详细信息 | array | {"size": -, "item\_type": struct} |  |  | 0 |
| »»capacity\_percent | 电池剩余电量 | int | {"max":100,"min":0} |  |  | 0 |
| »»index | 电池序号 | int | {"min":"0"} |  |  | 0 |
| »»sn | 电池序列号（SN） | text |  |  |  | 0 |
| »»type | 电池类型 | enum\_int | {} |  |  | 0 |
| »»sub\_type | 电池子类型 | enum\_int | {} |  |  | 0 |
| »»firmware\_version | 固件版本 | text |  |  |  | 0 |
| »»loop\_times | 电池循环次数 | int |  |  |  | 0 |
| »»voltage | 电压 | int | {"unit\_name":"毫伏 / mV"} |  |  | 0 |
| »»temperature | 温度 | float | {"unit\_name":"摄氏度 / °C"} | 保留小数点后一位 |  | 0 |
| »»high\_voltage\_storage\_days | 高电压存储天数 | int | {"unit\_name":"日 / day"} |  |  | 0 |
| »»soh\_percent | 电池健康度 | int | {"max":"100","min":"0","unit\_name":"百分比 / %"} | 仅电池在位时上报 |  | 0 |
| total\_flight\_distance | 飞行器累计飞行总里程 | float | {"unit\_name":"米 / m"} |  | r | 0 |
| total\_flight\_time | 飞行器累计飞行航时 | float | {"unit\_name":"秒 / s"} |  | r | 0 |
| serious\_low\_battery\_warning\_threshold | 严重低电量告警 | int |  | 用户设置的电池严重低电量告警百分比 | r | 1 |
| low\_battery\_warning\_threshold | 低电量告警 | int |  | 用户设置的电池低电量告警百分比 | r | 1 |
| control\_source | 当前控制源 | text |  | 可以为设备，也可以为某个浏览器。设备使用 A/B 表示 A 控，B 控，浏览器以自生成的 uuid 作为标识符 | r | 1 |
| wind\_direction | 当前风向 | enum\_int | {"0":"无风","1":"正北","2":"东北","3":"东","4":"东南","5":"南","6":"西南","7":"西","8":"西北"} |  | r | 0 |
| wind\_speed | 风速 | float | {"unit\_name":"0.1 米每秒 / m/s"} | 风速估计，该风速是通过飞行器姿态推测出的，有一定的误差，仅供参考，不能作为气象数据使用 | r | 0 |
| home\_distance | 距离 Home 点的距离 | float |  |  | r | 0 |
| home\_latitude | Home 点纬度 | float |  |  | r | 1 |
| home\_longitude | Home 点经度 | float |  |  | r | 1 |
| attitude\_head | 偏航轴角度 | int |  | 偏航轴角度与真北角（经线）的角度，0到6点钟方向为正值，6到12点钟方向为负值 | r | 0 |
| attitude\_roll | 横滚轴角度 | float |  |  | r | 0 |
| attitude\_pitch | 俯仰轴角度 | float |  |  | r | 0 |
| elevation | 相对起飞点高度 | float |  |  | r | 0 |
| height | 绝对高度 | float |  | 相对地球椭球面高度, 计算：相对起飞点的高度 \+ 起飞点的椭球高 | r | 0 |
| latitude | 当前位置纬度 | float | {"max":"3.4028235E38","min":"-1.4E-45","step":"0.1"} |  | r | 0 |
| longitude | 当前位置经度 | float | {"max":"3.4028235E38","min":"-1.4E-45","step":"0.1"} |  | r | 0 |
| vertical\_speed | 垂直速度 | float | {"unit\_name":"米每秒 / m/s"} |  | r | 0 |
| horizontal\_speed | 水平速度 | float |  |  | r | 0 |
| firmware\_upgrade\_status | 固件升级状态 | enum\_int | {"0":"未升级","1":"升级中"} |  | r | 1 |
| compatible\_status | 固件一致性 | enum\_int | {"0":"不需要一致性升级","1":"需要一致性升级"} | 一致性升级：指飞行器某些模块的固件版本与系统匹配版本不一致，需要进行升级。常见的情况例如：飞行器与遥控器已经升级至最新版本，但替换电池时发现电池未升级，此时一致性升级将被提示。普通升级：开发者将飞行器所有模块升级至指定固件版本 | r | 1 |
| firmware\_version | 固件版本 | text | {"length":"64"} |  | r | 1 |
| gear | 档位 | enum\_int | {"0":"A","1":"P","2":"NAV","3":"FPV","4":"FARM","5":"S","6":"F","7":"M","8":"G","9":"T"} |  | r | 0 |
| camera\_watermark\_settings | 相机水印设置 | struct |  | 用户对相机的照片、录像与直播画面进行水印配置 | rw | 1 |
| »global\_enable | 水印显示全局开关 | enum\_int | {"0":"关闭","1":"开启"} | 需要开启全局开关才能显示水印 | rw | 1 |
| »drone\_type\_enable | 机型显示开关 | enum\_int | {"0":"关闭","1":"开启"} |  | rw | 1 |
| »drone\_sn\_enable | 飞行器序列号显示开关 | enum\_int | {"0":"关闭","1":"开启"} |  | rw | 1 |
| »datetime\_enable | 日期时间显示开关 | enum\_int | {"0":"关闭","1":"开启"} | 时区默认为当地时区 | rw | 1 |
| »gps\_enable | 经纬度&海拔高显示开关 | enum\_int | {"0":"关闭","1":"开启"} |  | rw | 1 |
| »user\_custom\_string\_enable | 自定义文案显示开关 | enum\_int | {"0":"关闭","1":"开启"} |  | rw | 1 |
| »manufacturer\_enable | 制造商显示开关 | enum\_int | {"0":"关闭","1":"开启"} |  | rw | 1 |
| »user\_custom\_string | 自定义文案内容 | text |  | 最多可显示 250 字节 | rw | 1 |
| »layout | 水印在画面中位置 | enum\_int | {"0":"左上","1":"左下","2":"右上","3":"右下"} |  | rw | 1 |
| type\_subtype\_gimbalindex | 负载编号 | struct |  | 与字段 `payload_index` 保持一致 | r | 0 |
| »gimbal\_pitch | 云台俯仰轴角度 | double | {"max":"180","min":"-180","step":0.1,"unit\_name":"度 / °"} |  | r | 0 |
| »gimbal\_roll | 云台横滚轴角度 | double | {"max":"180","min":"-180","step":0.1,"unit\_name":"度 / °"} |  | r | 0 |
| »gimbal\_yaw | 云台偏航轴角度 | double | {"max":"180","min":"-180","step":0.1,"unit\_name":"度 / °"} |  | r | 0 |
| »measure\_target\_longitude | 激光测距目标经度 | double | {"max":"180","min":"-180","unit\_name":"度 / °"} |  | r | 0 |
| »measure\_target\_latitude | 激光测距目标纬度 | double | {"max":"90","min":"-90","unit\_name":"度 / °"} |  | r | 0 |
| »measure\_target\_altitude | 激光测距目标海拔 | double | {"unit\_name":"米 / m"} |  | r | 0 |
| »measure\_target\_distance | 激光测距距离 | double | {"unit\_name":"米 / m"} |  | r | 0 |
| »measure\_target\_error\_state | 激光测距状态 | enum\_int | {"0":"NORMAL","1":"TOO\_CLOSE","2":"TOO\_FAR","3":"NO\_SIGNAL"} |  | r | 0 |
| »payload\_index | 负载索引，格式为 _{type-subtype-gimbalindex}_ | text |  |  | r | 1 |
| »zoom\_factor | 变焦倍数 | double |  |  | r | 0 |
| »thermal\_current\_palette\_style | 调色盘样式 | enum\_int | {"0":"白热","1":"黑热","2":"红热","3":"绿热","4":"融合","5":"彩虹","6":"铁红 1","7":"铁红 2","8":"冰火","9":"深褐","10":"热铁","11":"彩色 1","12":"彩色 2","13":"雨","14":"高温区","15":"彩虹 2","16":"灰度","17":"金属","18":"低温区"} | 红外相机提供多种调色样式，用户可根据不同的场景选择不同的色彩，便于更加清晰地查看目标 | rw | 0 |
| »thermal\_supported\_palette\_styles | 设备支持的调色盘样式集合 | array | {"size": -, "item\_type": enum\_int} | 不同设备所支持的样式能力有所不同 | r | 1 |
| »thermal\_gain\_mode | 增益模式 | enum\_int | {"0":"自动","1":"低增益, 测温范围0°C-500°C","2":"高增益, 测温范围-20°C-150°C"} | 低增益提供更大的测温范围，高增益拥有更高的测温精度 | rw | 0 |
| »thermal\_isotherm\_state | 是否开启等温线 | enum\_int | {"0":"关闭","1":"开启"} | 等温线允许用户观测自己感兴趣的温度区间的内容，让兴趣温度区间的物体能更加凸显 | rw | 0 |
| »thermal\_isotherm\_upper\_limit | 测温区间上限 | int | {"unit\_name":"摄氏度 / °C"} | 仅启用等温线功能后有效 | rw | 0 |
| »thermal\_isotherm\_lower\_limit | 测温区间下限 | int | {"unit\_name":"摄氏度 / °C"} | 仅启用等温线功能后有效 | rw | 0 |
| »thermal\_global\_temperature\_min | 全局画面中测量的最低温度 | float | {"unit\_name":"摄氏度 / °C"} |  | r | 0 |
| »thermal\_global\_temperature\_max | 全局画面中测量的最高温度 | float | {"unit\_name":"摄氏度 / °C"} |  | r | 0 |
| commander\_mode\_lost\_action | 指令飞行失联动作 | enum\_int | {"0":"继续执行","1":"退出指令飞行","65535":"未知"} | 飞行器指令飞行时的失联处理配置 | rw | 1 |
| commander\_flight\_mode | 指令飞行模式配置 | enum\_int | {"0":"智能高度飞行","1":"设定高度飞行","65535":"未知"} | 用户配置的指令飞行模式 | rw | 1 |
| current\_commander\_flight\_mode | 当前指令飞行模式 | enum\_int | {"0":"智能高度飞行","1":"设定高度飞行","65535":"未知"} | 当前实际采用的指令飞行模式，与配置字段 `commander_flight_mode` 区分 | r | 1 |
| commander\_flight\_height | 指令飞行高度 | double |  | 用户配置的指令飞行高度 | rw | 1 |
| remaining\_power\_for\_return\_home | 返航预留电量配置 | int |  | 用户配置的返航预留电量，与 `battery.return_home_power` 的返航所需电量评估字段含义不同 | rw | 1 |
| rth\_mode | 返航模式配置 | enum\_int | {"0":"智能高度","1":"设定高度","65535":"未知"} | 用户配置的返航高度模式 | rw | 1 |
| current\_rth\_mode | 当前返航模式 | enum\_int | {"0":"智能高度","1":"设定高度","65535":"未知"} | 当前实际使用的返航模式，与配置字段 `rth_mode` 区分 | r | 1 |
| offline\_map\_enable | 离线地图开关状态 | bool | {"false":"关闭","true":"开启"} | 离线地图功能开关，由飞控在状态变化时上报 | r | 1 |
| payloads | 负载控制权状态列表 | array | {"item\_type":"struct"} |  | r | 1 |
| »payload\_index | 负载编号 | text |  |  | r | 1 |
| »control\_source | 云台控制源 | text | {"A":"A控","B":"B控","":"其他或未知控制源"} | 云台控制权所有者，取值为 `A`、`B` 或空字符串。与飞行器根字段 `control_source` 含义不同 | r | 1 |
| geo\_caging\_status | 地理围栏状态 | struct |  | 地理围栏状态，包含围栏开关、空间参数与触边告警等级 | r | 1 |
| »state | 围栏开关状态 | enum\_int | {"0":"关闭","1":"开启"} |  | r | 1 |
| »region\_measurements | 围栏空间参数 | struct |  | FG、CV 两类围栏区域的经纬度、半径与高度配置 | r | 1 |
| »»fg\_longitude | FG 区域经度 | double |  |  | r | 1 |
| »»fg\_latitude | FG 区域纬度 | double |  |  | r | 1 |
| »»fg\_radius | FG 区域半径 | int |  |  | r | 1 |
| »»fg\_height | FG 区域高度 | int |  |  | r | 1 |
| »»cv\_longitude | CV 区域经度 | double |  |  | r | 1 |
| »»cv\_latitude | CV 区域纬度 | double |  |  | r | 1 |
| »»cv\_radius | CV 区域半径 | int |  |  | r | 1 |
| »»cv\_height | CV 区域高度 | int |  |  | r | 1 |
| »touch\_alarm\_level | 围栏触边告警等级 | enum\_int | {"0":"无GPS位置，阻飞","1":"在FG内，正常","2":"接近FG水平边界","3":"接近FG垂直边界","4":"超出FG但仍在CV内，需要刹停","5":"接近CV水平边界，即将触发FTS","6":"接近CV垂直边界，即将触发FTS","7":"超出CV，触发FTS","65535":"未知"} |  | r | 1 |
| ai\_boxes | AI 算力盒子列表 | array | {"item\_type":"struct"} |  | r | 1 |
| »index | 算力盒子索引 | int |  |  | r | 1 |
| »type | 算力盒子类型 | enum\_int | {"0":"未定义型号","65535":"未知"} | 未列出的取值对应具体算力盒子型号 | r | 1 |
| »sn | 算力盒子序列号 | text |  |  | r | 1 |
| »firmware\_version | 算力盒子固件版本 | text |  |  | r | 1 |
| »storage\_total | 算力盒子存储总量 | double |  |  | r | 1 |
| »storage\_used | 算力盒子已用存储 | double |  |  | r | 1 |
| uom\_real\_name\_tag | UOM 实名标识 | text |  |  | rw | 1 |
| rid\_registed\_info | RID 注册信息导入状态 | enum\_int | {"0":"未导入","1":"已导入","65535":"未知"} |  | rw | 1 |
| eid\_broadcast\_enable | EID 广播开关 | bool | {"false":"关闭","true":"开启"} |  | rw | 1 |
| operator\_registration\_number | 操作者注册码 | text |  |  | rw | 1 |
| wireless\_link\_topo | 无线链路拓扑 | struct |  |  | r | 1 |
| »secret\_code | 拓扑互联编码 | array | {"item\_type":"int"} |  | r | 1 |
| »center\_node | 中心节点信息 | struct |  |  | r | 1 |
| »»sdr\_id | 中心节点 SDR 标识 | double |  |  | r | 1 |
| »»sn | 中心节点序列号 | text |  |  | r | 1 |
| »»model | 中心节点产品类型 | int |  |  | r | 1 |
| »»device\_type | 中心节点设备类型 | enum\_int | {"0":"天空端UAV","1":"遥控器","2":"眼镜","3":"SDR中继","4":"手机","5":"Beacon","6":"GFSK体感控","7":"机场","8":"图传屏","9":"RTK基站","255":"无效设备","65535":"未知"} |  | r | 1 |
| »»valid | 中心节点是否有效 | bool | {"false":"无效","true":"有效"} |  | r | 1 |
| »leaf\_nodes | 叶节点列表 | array | {"item\_type":"struct"} |  | r | 1 |
| »»sdr\_id | 叶节点 SDR 标识 | double |  |  | r | 1 |
| »»control\_source\_index | 叶节点控制槽位 | enum\_int | {"0":"无效","1":"A控","2":"B控","3":"UAV"} |  | r | 1 |
| »»sn | 叶节点序列号 | text |  |  | r | 1 |
| »»model | 叶节点产品类型 | int |  |  | r | 1 |
| »»device\_type | 叶节点设备类型 | enum\_int | {"0":"天空端UAV","1":"遥控器","2":"眼镜","3":"SDR中继","4":"手机","5":"Beacon","6":"GFSK体感控","7":"机场","8":"图传屏","9":"RTK基站","255":"无效设备","65535":"未知"} |  | r | 1 |
| »»valid | 叶节点是否有效 | bool | {"false":"无效","true":"有效"} |  | r | 1 |
| is\_beidou\_version | 北斗版本标识 | bool | {"false":"非北斗单系统版本","true":"北斗单系统版本"} |  | r | 1 |
| care\_unmatched\_bind\_info | Care 绑定不匹配信息 | struct |  |  | r | 1 |
| »is\_protected\_bycare | 是否受到 Care 保障 | bool | {"false":"否","true":"是"} |  | r | 1 |
| »available\_flight\_count | 不换绑剩余可飞次数 | int |  |  | r | 1 |
| »drone\_sn | 飞机整机序列号 | text |  |  | r | 1 |
| »associated\_device\_dn | 关联设备序列号 | text |  |  | r | 1 |
| »associated\_device\_chipid | 关联设备芯片标识 | text |  |  | r | 1 |
| »bind\_device\_connected | 绑定设备是否连接 | bool | {"false":"未连接","true":"已连接"} |  | r | 1 |
| ai\_model\_list | AI 模型列表 | array | {"item\_type":"struct"} |  | r | 1 |
| »index | 模型编号 | int |  |  | r | 1 |
| »model\_uuid | 模型 UUID | text |  |  | r | 1 |
| »signed\_id | 签发 ID | text |  |  | r | 1 |
| »expired | 模型是否过期 | bool | {"false":"未过期","true":"已过期"} |  | r | 1 |
| »is\_valid | 模型是否有效 | bool | {"false":"无效","true":"有效"} |  | r | 1 |
| »signed\_utc | 模型签发时间 | double | {"unit\_name":"秒 / s"} |  | r | 1 |
| »expired\_utc | 模型到期时间 | double | {"unit\_name":"秒 / s"} |  | r | 1 |
| »signed\_version | 模型签发版本 | double |  |  | r | 1 |
| »model\_name | 模型名称 | text |  |  | r | 1 |
| flysafe\_database\_version | 限飞数据库版本 | text |  |  | r | 1 |
| best\_link\_gateway | 图传链路质量最好的网关 SN | text |  | 飞行器同时与多个网关（地面站、机场）对频时，上报当前图传链路质量最好的网关 SN | r | 0 |
| rth\_altitude | 返航高度 | int | {"max":500,"min":20,"unit\_name":"米 / m"} |  | rw | 0 |
| rc\_lost\_action | 遥控器失控动作 | enum\_int | {"0":"悬停","1":"着陆(降落)","2":"返航"} |  | rw | 0 |
| rid\_state | RID 工作状态 | bool | {"false":"异常","true":"正常"} | Remote ID 播发功能的工作状态 | r | 0 |
| distance\_limit\_status | 飞行器限远状态 | struct |  |  | rw | 0 |
| »state | 是否开启限远 | enum\_int | {"0":"未设置","1":"已设置"} |  |  | 0 |
| »distance\_limit | 限远距离 | int | {"max":"8000","min":"15","step":"1","unit\_name":"米 / m"} |  |  | 0 |
| »is\_near\_distance\_limit | 是否接近设定的限制距离 | enum\_int | {"0":"未达到设定的限制距离","1":"接近设定的限制距离"} |  | r | 0 |
| dongle\_power\_on | 4G 模组上电状态 | bool | {"false":"未上电","true":"已上电"} |  | r | 0 |
| dongle\_host\_ability | 4G 模组宿主能力 | struct |  |  | r | 0 |
| »support\_display\_lte | 是否支持展示 4G 链路信息 | bool | {"false":"不支持","true":"支持"} |  | r | 0 |
| »support\_dongle\_switch | 是否支持切换 4G 模组 | bool | {"false":"不支持","true":"支持"} |  | r | 0 |
| dongle\_hardware\_abilities | 4G 模组硬件能力 | array | {"size": -, "item\_type": struct} | 按模组槽位上报 | r | 0 |
| »seat\_index | 模组槽位号 | int | {"min":0} |  | r | 0 |
| »support\_dongle\_hot\_plug\_ability | 该槽位是否支持模组热插拔 | bool | {"false":"不支持","true":"支持"} |  | r | 0 |
| fts\_info | FTS 信息 | struct |  | FTS（Flight Termination System，飞行终止系统）的状态与触发验证码信息。飞行器在位时随 osd 定时上报 | r | 0 |
| »fts\_status | FTS 状态 | enum\_int | {"0":"FTS 未连接","1":"FTS 已就绪","2":"FTS 正在连接服务器","3":"FTS 已触发停桨","4":"FTS 未连接 dongle","99":"FTS 发生未知错误"} | FTS 当前连接与工作状态 | r | 0 |
| »fts\_verification\_code | FTS 验证码 | text |  | 触发 FTS 所需的验证码，包含数字和大写字母，共 8 位。默认每 120 分钟更新一次，单飞行架次内有效 | r | 0 |
| »fts\_valid\_duration | 验证码有效时长 | int | {"unit\_name":"分钟 / min"} | 验证码有效时长，一般为 120 分钟 | r | 0 |
| »fts\_timestamp | 验证码生成时间戳 | int |  | 验证码生成的时间戳（Unix 时间戳） | r | 0 |
| »fts\_sn | FTS 配件序列号 | text |  | FTS 配件的序列号（SN） | r | 0 |
| »fts\_firmware\_version | FTS 固件版本 | text |  | FTS 配件的固件版本号 | r | 0 |
| capability\_set | 设备能力集 | struct |  | 飞行器声明的能力集，云端据此判断是否可进入对应模式 | r | 1 |
| »drc\_capability | 指令飞行（DRC）能力 | struct |  |  | r | 1 |
| »»support | 是否支持指令飞行 | bool | {"false":"不支持","true":"支持"} |  | r | 1 |

请问您的文档阅读体验如何？

- [设备属性列表](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/aircraft/m5td-properties.html#%E8%AE%BE%E5%A4%87%E5%B1%9E%E6%80%A7%E5%88%97%E8%A1%A8)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了