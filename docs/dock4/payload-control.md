# 负载控制

2026-12-10

暂无评分

[Github Edit open in new window](https://github.com/dji-sdk/Cloud-API-Doc/blob/master/docs/cn/60.api-reference/20.dock-to-cloud/00.mqtt/20.dock/30.dock4/210.payload-control.md)

- [使用说明](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%BD%BF%E7%94%A8%E8%AF%B4%E6%98%8E)
- [订阅初始状态](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E8%AE%A2%E9%98%85%E5%88%9D%E5%A7%8B%E7%8A%B6%E6%80%81)
- [官方负载](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%AE%98%E6%96%B9%E8%B4%9F%E8%BD%BD)
- [官方负载-状态上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%AE%98%E6%96%B9%E8%B4%9F%E8%BD%BD-%E7%8A%B6%E6%80%81%E4%B8%8A%E6%8A%A5)
- [官方负载-UI 资源上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%AE%98%E6%96%B9%E8%B4%9F%E8%BD%BD-ui-%E8%B5%84%E6%BA%90%E4%B8%8A%E6%8A%A5)
- [喊话器-播放进度上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E6%92%AD%E6%94%BE%E8%BF%9B%E5%BA%A6%E4%B8%8A%E6%8A%A5)
- [喊话器-播放 TTS](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E6%92%AD%E6%94%BE-tts)
- [喊话器-播放音频文件](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E6%92%AD%E6%94%BE%E9%9F%B3%E9%A2%91%E6%96%87%E4%BB%B6)
- [喊话器-设置音量](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E8%AE%BE%E7%BD%AE%E9%9F%B3%E9%87%8F)
- [喊话器-设置播放模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E8%AE%BE%E7%BD%AE%E6%92%AD%E6%94%BE%E6%A8%A1%E5%BC%8F)
- [喊话器-重新播放](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E9%87%8D%E6%96%B0%E6%92%AD%E6%94%BE)
- [喊话器-停止播放](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E5%81%9C%E6%AD%A2%E6%92%AD%E6%94%BE)
- [探照灯-设置模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E6%8E%A2%E7%85%A7%E7%81%AF-%E8%AE%BE%E7%BD%AE%E6%A8%A1%E5%BC%8F)
- [探照灯-设置亮度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E6%8E%A2%E7%85%A7%E7%81%AF-%E8%AE%BE%E7%BD%AE%E4%BA%AE%E5%BA%A6)
- [探照灯-左右灯微调](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E6%8E%A2%E7%85%A7%E7%81%AF-%E5%B7%A6%E5%8F%B3%E7%81%AF%E5%BE%AE%E8%B0%83)
- [探照灯-校准](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E6%8E%A2%E7%85%A7%E7%81%AF-%E6%A0%A1%E5%87%86)
- [探照灯-广视野模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E6%8E%A2%E7%85%A7%E7%81%AF-%E5%B9%BF%E8%A7%86%E9%87%8E%E6%A8%A1%E5%BC%8F)
- [探照灯-云台联动](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E6%8E%A2%E7%85%A7%E7%81%AF-%E4%BA%91%E5%8F%B0%E8%81%94%E5%8A%A8)
- [三方 PSDK 负载](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9-psdk-%E8%B4%9F%E8%BD%BD)
- [三方负载-状态上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9%E8%B4%9F%E8%BD%BD-%E7%8A%B6%E6%80%81%E4%B8%8A%E6%8A%A5)
- [三方负载-UI 资源上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9%E8%B4%9F%E8%BD%BD-ui-%E8%B5%84%E6%BA%90%E4%B8%8A%E6%8A%A5)
- [三方喊话-播放进度上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9%E5%96%8A%E8%AF%9D-%E6%92%AD%E6%94%BE%E8%BF%9B%E5%BA%A6%E4%B8%8A%E6%8A%A5)
- [浮窗文本上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E6%B5%AE%E7%AA%97%E6%96%87%E6%9C%AC%E4%B8%8A%E6%8A%A5)
- [透传数据上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E9%80%8F%E4%BC%A0%E6%95%B0%E6%8D%AE%E4%B8%8A%E6%8A%A5)
- [三方喊话-播放 TTS](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9%E5%96%8A%E8%AF%9D-%E6%92%AD%E6%94%BE-tts)
- [三方喊话-播放音频文件](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9%E5%96%8A%E8%AF%9D-%E6%92%AD%E6%94%BE%E9%9F%B3%E9%A2%91%E6%96%87%E4%BB%B6)
- [三方喊话-设置音量](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9%E5%96%8A%E8%AF%9D-%E8%AE%BE%E7%BD%AE%E9%9F%B3%E9%87%8F)
- [三方喊话-设置播放模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9%E5%96%8A%E8%AF%9D-%E8%AE%BE%E7%BD%AE%E6%92%AD%E6%94%BE%E6%A8%A1%E5%BC%8F)
- [三方喊话-重新播放](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9%E5%96%8A%E8%AF%9D-%E9%87%8D%E6%96%B0%E6%92%AD%E6%94%BE)
- [三方喊话-停止播放](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9%E5%96%8A%E8%AF%9D-%E5%81%9C%E6%AD%A2%E6%92%AD%E6%94%BE)
- [设置控件值](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E8%AE%BE%E7%BD%AE%E6%8E%A7%E4%BB%B6%E5%80%BC)
- [发送文本框内容](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%8F%91%E9%80%81%E6%96%87%E6%9C%AC%E6%A1%86%E5%86%85%E5%AE%B9)

本页说明机场 4 的负载控制上云接口，包括官方负载（喊话器、探照灯，`psdk_type` 为 5）和三方 PSDK 负载。除「透传数据」外，均通过 DRC 通道收发。

## 使用说明

- `psdk_index` 以设备上报的 `drc_psdk_state_info` 为准，不要写死；喊话器、探照灯、三方负载各自使用自己的 `psdk_index`。
- `seq` 与 `data` 同级，需严格递增；回包通过 `method` 加 `seq` 对应，设备主动上报不按某次指令的 `seq` 匹配。
- 报文中不要同时携带 `tid` 和 `bid`，否则设备会按 V1 协议解析，不会按 DRC 协议回包。

## 订阅初始状态

进入 DRC 后，可发送 `drc_initial_state_subscribe`，`data` 为空对象。设备会重新推送已缓存的 PSDK 状态和 UI 资源。该指令没有回包。

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_initial\_state\_subscribe

**Example:**

```json
{
  "seq": 1,
  "method": "drc_initial_state_subscribe",
  "data": {}
}
```

## 官方负载

官方负载包括喊话器和探照灯，`psdk_type` 为 5。接口分为喊话器控制、探照灯控制和上报三部分。

## 官方负载-状态上报

负载状态变化时上报。官方负载的 `psdk_type` 为 5。

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_psdk\_state\_info

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 负载索引 | int |  |  |
| psdk\_type | 负载类型 | int |  | 固定为 5。 |
| psdk\_name | 产品名称 | text |  |  |
| psdk\_sn | 序列号 | text |  |  |
| psdk\_version | 版本 | text |  |  |
| psdk\_lib\_version | 库版本 | text |  |  |
| speaker | 喊话器状态 | struct |  | 喊话器状态。 |
| »work\_mode | 工作模式 | enum\_int | {"0":"TTS","1":"实时喊话","4":"边传边播"} |  |
| »play\_mode | 播放模式 | enum\_int | {"0":"单次","1":"循环"} |  |
| »system\_state | 系统状态 | enum\_int | {"0":"空闲","1":"传输","2":"播放","3":"异常","4":"TTS 文本转换"} |  |
| »play\_volume | 音量 | int | {"max":"100","min":"1"} |  |
| »play\_file\_name | 当前文件名 | text |  |  |
| »play\_file\_md5 | 当前文件 MD5 | text |  |  |
| »tts\_volume | TTS 音量 | int |  |  |
| »tts\_type | TTS 音色 | enum\_int | {"0":"男声","1":"女声"} |  |
| »tts\_language | TTS 语言 | enum\_int | {"0":"中文","1":"英文"} |  |
| »tts\_speed | TTS 语速 | int |  |  |
| light | 探照灯状态 | struct |  | 探照灯状态。 |
| »work\_mode | 工作模式 | enum\_int | {"0":"关闭","1":"开启","2":"爆闪","3":"快速爆闪","4":"交替爆闪"} | 与模式设置一致。 |
| »brightness | 亮度 | int |  |  |
| »calibration\_status | 校准状态 | enum\_int | {"0":"完成","1":"校准中","3":"失败"} |  |
| »calibration\_progress | 校准进度 | int |  |  |
| »left\_value | 左灯微调角度 | double | {"max":"3","min":"-3"} |  |
| »right\_value | 右灯微调角度 | double | {"max":"3","min":"-3"} |  |
| »wide\_field\_mode | 广视野模式 | bool |  | 是否开启。 |
| »light\_gimbal\_control | 云台联动 | bool |  | 是否开启。 |
| values | 控件当前值 | array |  | 控件当前值。官方喊话器通常为空。 |
| »index | 控件序号 | int |  |  |
| »value | 控件值 | int |  |  |
| psdk\_restrict\_state | 开放状态 | enum\_int | {"0":"未开放","1":"已开放"} |  |
| is\_register\_ai\_lable | 是否注册 AI 标签 | bool |  |  |
| labels | AI 标签列表 | array |  |  |
| »index | 标签编号 | int |  |  |
| »name | 标签名称 | text |  |  |

**Example:**

```json
{
  "seq": 21,
  "method": "drc_psdk_state_info",
  "data": {
    "psdk_index": 4,
    "psdk_type": 5,
    "psdk_name": "Speaker",
    "psdk_sn": "1ZNBK9T00A0001",
    "psdk_version": "01.00.0000",
    "psdk_lib_version": "01.00.0000",
    "speaker": {
      "work_mode": 0,
      "play_mode": 0,
      "system_state": 0,
      "play_volume": 40,
      "play_file_name": "",
      "play_file_md5": "",
      "tts_volume": 40,
      "tts_type": 0,
      "tts_language": 0,
      "tts_speed": 5
    },
    "values": [],
    "psdk_restrict_state": 1,
    "is_register_ai_lable": false,
    "labels": []
  }
}
```

## 官方负载-UI 资源上报

官方负载上报时 `object_key` 固定为 `default`，不上传真实控件资源包。

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_psdk\_ui\_resource

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 负载索引 | int |  |  |
| psdk\_ready | 是否就绪 | enum\_int | {"0":"未就绪","1":"就绪"} |  |
| object\_key | 控件资源包对象键 | text |  | 固定为 default。 |
| psdk\_type | 负载类型 | int |  | 固定为 5。 |

**Example:**

```json
{
  "seq": 22,
  "method": "drc_psdk_ui_resource",
  "data": {
    "psdk_index": 4,
    "psdk_ready": 1,
    "object_key": "default",
    "psdk_type": 5
  }
}
```

## 喊话器-播放进度上报

TTS 和录音文件共用该上报。探照灯没有该上报。

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_speaker\_play\_progress

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 喊话器索引 | int |  |  |
| result | 返回码 | int |  | 0 成功，非 0 为错误码。 |
| status | 当前所处阶段 | enum\_string | {"failed":"失败","in\_progress":"处理中","success":"成功"} |  |
| progress | 进度 | struct |  |  |
| »step\_key | 当前步骤 | enum\_string | {"change\_work\_mode":"切换工作模式","download":"下载","encoding":"编码","play":"播放","tts\_processing":"TTS 处理","upload":"上传"} |  |
| »percent | 进度百分比 | int | {"max":"100","min":"0","step":"1"} | 下载失败时可为 -1。 |
| md5 | 文件 MD5 | text |  |  |

**Example:**

```json
{
  "seq": 23,
  "method": "drc_speaker_play_progress",
  "data": {
    "psdk_index": 4,
    "result": 0,
    "status": "in_progress",
    "progress": {
      "step_key": "download",
      "percent": 60
    },
    "md5": "e0ecd29bb44d9e08107aaccecdc6cae2"
  }
}
```

## 喊话器-播放 TTS

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_speaker\_tts\_play\_start

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 喊话器索引 | int |  | 填喊话器自己的索引，以状态上报为准。 |
| tts | TTS 内容 | struct |  |  |
| »name | 文件名 | text |  |  |
| »text | 播报文本 | text |  |  |
| »md5 | 文本 MD5 | text |  | 作为唯一标识。 |

**Example:**

```json
{
  "seq": 3,
  "method": "drc_speaker_tts_play_start",
  "data": {
    "psdk_index": 4,
    "tts": {
      "name": "notice",
      "text": "请注意，前方作业",
      "md5": "bacee8ed225fa346f6da87f67c914728"
    }
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_speaker\_tts\_play\_start

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 成功，非 0 为错误码。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_speaker_tts_play_start",
  "seq": 3
}
```

## 喊话器-播放音频文件

设备下载文件后播放，进度见 `drc_speaker_play_progress`。

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_speaker\_audio\_play\_start

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 喊话器索引 | int |  | 填喊话器自己的索引，以状态上报为准。 |
| file | 音频文件 | struct |  |  |
| »name | 文件名 | text |  |  |
| »url | 下载地址 | text |  |  |
| »md5 | 文件 MD5 | text |  |  |
| »format | 音频格式 | text |  | 如 opus。 |

**Example:**

```json
{
  "seq": 4,
  "method": "drc_speaker_audio_play_start",
  "data": {
    "psdk_index": 4,
    "file": {
      "name": "alarm.opus",
      "url": "https://example.com/alarm.opus",
      "md5": "e0ecd29bb44d9e08107aaccecdc6cae2",
      "format": "opus"
    }
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_speaker\_audio\_play\_start

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 表示受理成功。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_speaker_audio_play_start",
  "seq": 4
}
```

## 喊话器-设置音量

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_speaker\_play\_volume\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 喊话器索引 | int |  | 填喊话器自己的索引，以状态上报为准。 |
| play\_volume | 音量 | int | {"max":"100","min":"1","step":"1"} | 范围 1-100。 |

**Example:**

```json
{
  "seq": 2,
  "method": "drc_speaker_play_volume_set",
  "data": {
    "psdk_index": 4,
    "play_volume": 40
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_speaker\_play\_volume\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 成功。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_speaker_play_volume_set",
  "seq": 2
}
```

## 喊话器-设置播放模式

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_speaker\_play\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 喊话器索引 | int |  | 填喊话器自己的索引，以状态上报为准。 |
| play\_mode | 播放模式 | enum\_int | {"0":"单次播放","1":"循环播放"} |  |

**Example:**

```json
{
  "seq": 5,
  "method": "drc_speaker_play_mode_set",
  "data": {
    "psdk_index": 4,
    "play_mode": 1
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_speaker\_play\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 成功。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_speaker_play_mode_set",
  "seq": 5
}
```

## 喊话器-重新播放

重播当前文件。

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_speaker\_replay

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 喊话器索引 | int |  | 填喊话器自己的索引，以状态上报为准。 |

**Example:**

```json
{
  "seq": 6,
  "method": "drc_speaker_replay",
  "data": {
    "psdk_index": 4
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_speaker\_replay

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 成功。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_speaker_replay",
  "seq": 6
}
```

## 喊话器-停止播放

喊话器处于播放中或边传边播时，设备会向喊话器发送停止指令。已经空闲时不再发送，直接回包 0。

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_speaker\_play\_stop

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 喊话器索引 | int |  | 填喊话器自己的索引，以状态上报为准。 |

**Example:**

```json
{
  "seq": 7,
  "method": "drc_speaker_play_stop",
  "data": {
    "psdk_index": 4
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_speaker\_play\_stop

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 成功。失败时为 325003，不携带负载原始错误码。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_speaker_play_stop",
  "seq": 7
}
```

## 探照灯-设置模式

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_light\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 探照灯索引 | int |  |  |
| group | 探照灯分组 | int |  | 0 表示主探照灯。 |
| mode | 模式 | enum\_int | {"0":"关闭","1":"开启","2":"爆闪","3":"快速爆闪","4":"交替爆闪"} |  |

**Example:**

```json
{
  "seq": 8,
  "method": "drc_light_mode_set",
  "data": {
    "psdk_index": 3,
    "group": 0,
    "mode": 1
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_light\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 成功。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_light_mode_set",
  "seq": 8
}
```

## 探照灯-设置亮度

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_light\_brightness\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 探照灯索引 | int |  |  |
| group | 探照灯分组 | int |  | 0 表示主探照灯。 |
| brightness | 亮度 | int | {"max":"100","min":"1","step":"1"} | 范围 1-100。 |

**Example:**

```json
{
  "seq": 9,
  "method": "drc_light_brightness_set",
  "data": {
    "psdk_index": 3,
    "group": 0,
    "brightness": 80
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_light\_brightness\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 成功。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_light_brightness_set",
  "seq": 9
}
```

## 探照灯-左右灯微调

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_light\_fine\_tuning\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 探照灯索引 | int |  |  |
| position | 灯位置 | enum\_int | {"0":"左灯","1":"右灯"} |  |
| value | 角度 | double | {"max":"3","min":"-3","step":"0.1","unit\_name":"度 / °"} | 范围 -3 到 3，步长 0.1。 |
| saved | 是否保存 | bool |  | true 保存，false 不保存。 |

**Example:**

```json
{
  "seq": 10,
  "method": "drc_light_fine_tuning_set",
  "data": {
    "psdk_index": 3,
    "position": 0,
    "value": 1.5,
    "saved": true
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_light\_fine\_tuning\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 成功。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_light_fine_tuning_set",
  "seq": 10
}
```

## 探照灯-校准

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_light\_calibration

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 探照灯索引 | int |  |  |

**Example:**

```json
{
  "seq": 11,
  "method": "drc_light_calibration",
  "data": {
    "psdk_index": 3
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_light\_calibration

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 成功。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_light_calibration",
  "seq": 11
}
```

## 探照灯-广视野模式

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_light\_wide\_field\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 探照灯索引 | int |  |  |
| group | 探照灯分组 | int |  | 0 表示主探照灯。 |
| wide\_field\_mode | 广视野模式 | enum\_int | {"0":"关闭","1":"开启"} |  |

**Example:**

```json
{
  "seq": 12,
  "method": "drc_light_wide_field_mode_set",
  "data": {
    "psdk_index": 3,
    "group": 0,
    "wide_field_mode": 1
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_light\_wide\_field\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 成功。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_light_wide_field_mode_set",
  "seq": 12
}
```

## 探照灯-云台联动

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_light\_light\_gimbal\_control\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 探照灯索引 | int |  |  |
| group | 探照灯分组 | int |  | 0 表示主探照灯。 |
| light\_gimbal\_control | 云台联动 | enum\_int | {"0":"关闭","1":"开启"} |  |

**Example:**

```json
{
  "seq": 13,
  "method": "drc_light_light_gimbal_control_set",
  "data": {
    "psdk_index": 3,
    "group": 0,
    "light_gimbal_control": 1
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_light\_light\_gimbal\_control\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 成功。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_light_light_gimbal_control_set",
  "seq": 13
}
```

## 三方 PSDK 负载

三方 PSDK 负载的 `psdk_type` 以设备实际上报为准。三方负载没有探照灯接口，另外支持控件、文本框、浮窗和透传数据。

## 三方负载-状态上报

负载状态变化时上报。字段结构与官方负载相同，但没有 `speaker`、`light` 对象。`psdk_type` 按设备实际上报，`values` 为主界面和配置界面控件的当前值。

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_psdk\_state\_info

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 负载索引 | int |  |  |
| psdk\_type | 负载类型 | int |  | 以设备实际上报为准。 |
| psdk\_name | 产品名称 | text |  |  |
| psdk\_sn | 序列号 | text |  |  |
| psdk\_version | 版本 | text |  |  |
| psdk\_lib\_version | 库版本 | text |  |  |
| values | 控件当前值 | array |  | 主界面和配置界面控件的当前值。 |
| »index | 控件序号 | int |  |  |
| »value | 控件值 | int |  |  |
| psdk\_restrict\_state | 开放状态 | enum\_int | {"0":"未开放","1":"已开放"} |  |
| is\_register\_ai\_lable | 是否注册 AI 标签 | bool |  |  |
| labels | AI 标签列表 | array |  |  |
| »index | 标签编号 | int |  |  |
| »name | 标签名称 | text |  |  |

**Example:**

```json
{
  "seq": 21,
  "method": "drc_psdk_state_info",
  "data": {
    "psdk_index": 4,
    "psdk_type": 0,
    "psdk_name": "Third-party payload",
    "psdk_sn": "xxxxxxxxxxxxxx",
    "psdk_version": "01.00.0000",
    "psdk_lib_version": "01.00.0000",
    "values": [\
      {\
        "index": 0,\
        "value": 1\
      }\
    ],
    "psdk_restrict_state": 1,
    "is_register_ai_lable": false,
    "labels": []
  }
}
```

## 三方负载-UI 资源上报

三方负载就绪后 `psdk_ready` 为 1，`object_key` 为控件资源包的对象键，不是 `default`。

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_psdk\_ui\_resource

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 负载索引 | int |  |  |
| psdk\_ready | 是否就绪 | enum\_int | {"0":"未就绪","1":"就绪"} |  |
| object\_key | 控件资源包对象键 | text |  | 三方负载为控件资源包对象键。 |
| psdk\_type | 负载类型 | int |  | 以设备上报为准。 |

**Example:**

```json
{
  "seq": 22,
  "method": "drc_psdk_ui_resource",
  "data": {
    "psdk_index": 4,
    "psdk_ready": 1,
    "object_key": "xxxxxxxx",
    "psdk_type": 0
  }
}
```

## 三方喊话-播放进度上报

TTS 和录音共用该上报，字段与官方喊话器相同。

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_speaker\_play\_progress

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 喊话器索引 | int |  |  |
| result | 返回码 | int |  | 0 成功，非 0 为错误码。 |
| status | 当前所处阶段 | enum\_string | {"failed":"失败","in\_progress":"处理中","success":"成功"} |  |
| progress | 进度 | struct |  |  |
| »step\_key | 当前步骤 | enum\_string | {"change\_work\_mode":"切换工作模式","download":"下载","encoding":"编码","play":"播放","tts\_processing":"TTS 处理","upload":"上传"} |  |
| »percent | 进度百分比 | int | {"max":"100","min":"0","step":"1"} | 下载失败时可为 -1。 |
| md5 | 文件 MD5 | text |  |  |

**Example:**

```json
{
  "seq": 23,
  "method": "drc_speaker_play_progress",
  "data": {
    "psdk_index": 4,
    "result": 0,
    "status": "in_progress",
    "progress": {
      "step_key": "download",
      "percent": 60
    },
    "md5": "e0ecd29bb44d9e08107aaccecdc6cae2"
  }
}
```

## 浮窗文本上报

负载周期推送，控件和文本框下发后，浮窗里会出现对应回显。

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_psdk\_floating\_window\_text

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 负载索引 | int |  | 三方负载索引。 |
| floating\_window\_text | 浮窗内容 | text |  |  |

**Example:**

```json
{
  "seq": 24,
  "method": "drc_psdk_floating_window_text",
  "data": {
    "psdk_index": 4,
    "floating_window_text": "hello"
  }
}
```

## 透传数据上报

与以上 DRC 接口不同，该接口使用 `events` Topic，报文携带 `tid`、`bid`，不使用 DRC 的 `seq`。

**Topic:** thing/product/ _{gateway\_sn}_/events

**Direction:** up

**Method:** custom\_data\_transmission\_from\_psdk

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| payload\_pos | 负载挂载位置 | int |  |  |
| value | 数据内容 | text |  | 负载透传的字符串。 |

**Example:**

```json
{
  "bid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
  "data": {
    "payload_pos": 1,
    "value": "hello world"
  },
  "gateway": "4TADKAQ000002J",
  "method": "custom_data_transmission_from_psdk",
  "tid": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
  "timestamp": 1689911315621
}
```

## 三方喊话-播放 TTS

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_speaker\_tts\_play\_start

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 三方负载索引 | int |  | 填三方负载自己的索引。 |
| tts | TTS 内容 | struct |  |  |
| »name | 文件名 | text |  |  |
| »text | 播报文本 | text |  |  |
| »md5 | 文本 MD5 | text |  | 作为唯一标识。 |

**Example:**

```json
{
  "seq": 3,
  "method": "drc_speaker_tts_play_start",
  "data": {
    "psdk_index": 4,
    "tts": {
      "name": "notice",
      "text": "请注意，前方作业",
      "md5": "bacee8ed225fa346f6da87f67c914728"
    }
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_speaker\_tts\_play\_start

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 成功，非 0 为错误码。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_speaker_tts_play_start",
  "seq": 3
}
```

## 三方喊话-播放音频文件

设备下载文件后播放，进度见 `drc_speaker_play_progress`。

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_speaker\_audio\_play\_start

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 三方负载索引 | int |  | 填三方负载自己的索引。 |
| file | 音频文件 | struct |  |  |
| »name | 文件名 | text |  |  |
| »url | 下载地址 | text |  |  |
| »md5 | 文件 MD5 | text |  |  |
| »format | 音频格式 | text |  | 如 opus。 |

**Example:**

```json
{
  "seq": 4,
  "method": "drc_speaker_audio_play_start",
  "data": {
    "psdk_index": 4,
    "file": {
      "name": "alarm.opus",
      "url": "https://example.com/alarm.opus",
      "md5": "e0ecd29bb44d9e08107aaccecdc6cae2",
      "format": "opus"
    }
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_speaker\_audio\_play\_start

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 表示受理成功。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_speaker_audio_play_start",
  "seq": 4
}
```

## 三方喊话-设置音量

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_speaker\_play\_volume\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 三方负载索引 | int |  | 填三方负载自己的索引。 |
| play\_volume | 音量 | int | {"max":"100","min":"1","step":"1"} | 范围 1-100。 |

**Example:**

```json
{
  "seq": 2,
  "method": "drc_speaker_play_volume_set",
  "data": {
    "psdk_index": 4,
    "play_volume": 40
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_speaker\_play\_volume\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 成功。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_speaker_play_volume_set",
  "seq": 2
}
```

## 三方喊话-设置播放模式

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_speaker\_play\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 三方负载索引 | int |  | 填三方负载自己的索引。 |
| play\_mode | 播放模式 | enum\_int | {"0":"单次播放","1":"循环播放"} |  |

**Example:**

```json
{
  "seq": 5,
  "method": "drc_speaker_play_mode_set",
  "data": {
    "psdk_index": 4,
    "play_mode": 1
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_speaker\_play\_mode\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 成功。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_speaker_play_mode_set",
  "seq": 5
}
```

## 三方喊话-重新播放

重播当前文件。

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_speaker\_replay

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 三方负载索引 | int |  | 填三方负载自己的索引。 |

**Example:**

```json
{
  "seq": 6,
  "method": "drc_speaker_replay",
  "data": {
    "psdk_index": 4
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_speaker\_replay

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 成功。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_speaker_replay",
  "seq": 6
}
```

## 三方喊话-停止播放

喊话器处于播放中或边传边播时，设备会向喊话器发送停止指令。已经空闲时不再发送，直接回包 0。

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_speaker\_play\_stop

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 三方负载索引 | int |  | 填三方负载自己的索引。 |

**Example:**

```json
{
  "seq": 7,
  "method": "drc_speaker_play_stop",
  "data": {
    "psdk_index": 4
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_speaker\_play\_stop

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 成功。失败时为 325003，不携带负载原始错误码。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_speaker_play_stop",
  "seq": 7
}
```

## 设置控件值

负载 `psdk_ready` 为 1 且状态中已有 `values` 后再设置。控件 `index` 以该负载自己的 widget 列表为准。

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_psdk\_widget\_value\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 负载索引 | int |  | 三方负载索引。 |
| index | 控件序号 | int |  | 与该负载的 widget 列表一致。 |
| value | 控件值 | int |  | 含义由控件类型决定，见下表。 |

**Example:**

```json
{
  "seq": 14,
  "method": "drc_psdk_widget_value_set",
  "data": {
    "psdk_index": 4,
    "index": 1,
    "value": 1
  }
}
```

控件类型与 `value` 的对应关系：

| 控件类型 | value 类型 | constraint | Description |
| --- | --- | --- | --- |
| 按钮 | int |  | 按下 value=1，释放 value=0。 |
| 开关 | int |  | 开 value=1，关 value=0。 |
| 范围条 | int | {"max":"100","min":"0"} | 0-100。 |
| 选择列表 | int |  | 选项序号，从 0 开始。 |
| 整型输入框 | int |  | 整数值。 |

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_psdk\_widget\_value\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 成功。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_psdk_widget_value_set",
  "seq": 14
}
```

## 发送文本框内容

**Topic:** thing/product/ _{gateway\_sn}_/drc/down

**Direction:** down

**Method:** drc\_psdk\_input\_box\_text\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| psdk\_index | 负载索引 | int |  | 三方负载索引。 |
| value | 文本内容 | text | {"length":"最长 128 字节"} |  |

**Example:**

```json
{
  "seq": 15,
  "method": "drc_psdk_input_box_text_set",
  "data": {
    "psdk_index": 4,
    "value": "hello"
  }
}
```

**Topic:** thing/product/ _{gateway\_sn}_/drc/up

**Direction:** up

**Method:** drc\_psdk\_input\_box\_text\_set

**Data:**

| Column | Name | Type | constraint | Description |
| --- | --- | --- | --- | --- |
| result | 结果返回码 | int |  | 0 成功。 |

**Example:**

```json
{
  "data": {
    "result": 0
  },
  "method": "drc_psdk_input_box_text_set",
  "seq": 15
}
```

请问您的文档阅读体验如何？

- [使用说明](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%BD%BF%E7%94%A8%E8%AF%B4%E6%98%8E)
- [订阅初始状态](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E8%AE%A2%E9%98%85%E5%88%9D%E5%A7%8B%E7%8A%B6%E6%80%81)
- [官方负载](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%AE%98%E6%96%B9%E8%B4%9F%E8%BD%BD)
- [官方负载-状态上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%AE%98%E6%96%B9%E8%B4%9F%E8%BD%BD-%E7%8A%B6%E6%80%81%E4%B8%8A%E6%8A%A5)
- [官方负载-UI 资源上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%AE%98%E6%96%B9%E8%B4%9F%E8%BD%BD-ui-%E8%B5%84%E6%BA%90%E4%B8%8A%E6%8A%A5)
- [喊话器-播放进度上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E6%92%AD%E6%94%BE%E8%BF%9B%E5%BA%A6%E4%B8%8A%E6%8A%A5)
- [喊话器-播放 TTS](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E6%92%AD%E6%94%BE-tts)
- [喊话器-播放音频文件](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E6%92%AD%E6%94%BE%E9%9F%B3%E9%A2%91%E6%96%87%E4%BB%B6)
- [喊话器-设置音量](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E8%AE%BE%E7%BD%AE%E9%9F%B3%E9%87%8F)
- [喊话器-设置播放模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E8%AE%BE%E7%BD%AE%E6%92%AD%E6%94%BE%E6%A8%A1%E5%BC%8F)
- [喊话器-重新播放](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E9%87%8D%E6%96%B0%E6%92%AD%E6%94%BE)
- [喊话器-停止播放](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%96%8A%E8%AF%9D%E5%99%A8-%E5%81%9C%E6%AD%A2%E6%92%AD%E6%94%BE)
- [探照灯-设置模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E6%8E%A2%E7%85%A7%E7%81%AF-%E8%AE%BE%E7%BD%AE%E6%A8%A1%E5%BC%8F)
- [探照灯-设置亮度](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E6%8E%A2%E7%85%A7%E7%81%AF-%E8%AE%BE%E7%BD%AE%E4%BA%AE%E5%BA%A6)
- [探照灯-左右灯微调](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E6%8E%A2%E7%85%A7%E7%81%AF-%E5%B7%A6%E5%8F%B3%E7%81%AF%E5%BE%AE%E8%B0%83)
- [探照灯-校准](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E6%8E%A2%E7%85%A7%E7%81%AF-%E6%A0%A1%E5%87%86)
- [探照灯-广视野模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E6%8E%A2%E7%85%A7%E7%81%AF-%E5%B9%BF%E8%A7%86%E9%87%8E%E6%A8%A1%E5%BC%8F)
- [探照灯-云台联动](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E6%8E%A2%E7%85%A7%E7%81%AF-%E4%BA%91%E5%8F%B0%E8%81%94%E5%8A%A8)
- [三方 PSDK 负载](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9-psdk-%E8%B4%9F%E8%BD%BD)
- [三方负载-状态上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9%E8%B4%9F%E8%BD%BD-%E7%8A%B6%E6%80%81%E4%B8%8A%E6%8A%A5)
- [三方负载-UI 资源上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9%E8%B4%9F%E8%BD%BD-ui-%E8%B5%84%E6%BA%90%E4%B8%8A%E6%8A%A5)
- [三方喊话-播放进度上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9%E5%96%8A%E8%AF%9D-%E6%92%AD%E6%94%BE%E8%BF%9B%E5%BA%A6%E4%B8%8A%E6%8A%A5)
- [浮窗文本上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E6%B5%AE%E7%AA%97%E6%96%87%E6%9C%AC%E4%B8%8A%E6%8A%A5)
- [透传数据上报](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E9%80%8F%E4%BC%A0%E6%95%B0%E6%8D%AE%E4%B8%8A%E6%8A%A5)
- [三方喊话-播放 TTS](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9%E5%96%8A%E8%AF%9D-%E6%92%AD%E6%94%BE-tts)
- [三方喊话-播放音频文件](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9%E5%96%8A%E8%AF%9D-%E6%92%AD%E6%94%BE%E9%9F%B3%E9%A2%91%E6%96%87%E4%BB%B6)
- [三方喊话-设置音量](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9%E5%96%8A%E8%AF%9D-%E8%AE%BE%E7%BD%AE%E9%9F%B3%E9%87%8F)
- [三方喊话-设置播放模式](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9%E5%96%8A%E8%AF%9D-%E8%AE%BE%E7%BD%AE%E6%92%AD%E6%94%BE%E6%A8%A1%E5%BC%8F)
- [三方喊话-重新播放](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9%E5%96%8A%E8%AF%9D-%E9%87%8D%E6%96%B0%E6%92%AD%E6%94%BE)
- [三方喊话-停止播放](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E4%B8%89%E6%96%B9%E5%96%8A%E8%AF%9D-%E5%81%9C%E6%AD%A2%E6%92%AD%E6%94%BE)
- [设置控件值](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E8%AE%BE%E7%BD%AE%E6%8E%A7%E4%BB%B6%E5%80%BC)
- [发送文本框内容](https://developer.dji.com/doc/cloud-api-tutorial/cn/api-reference/dock-to-cloud/mqtt/dock/dock4/payload-control.html#%E5%8F%91%E9%80%81%E6%96%87%E6%9C%AC%E6%A1%86%E5%86%85%E5%AE%B9)

文档反馈

若您对文档有意见或疑惑，点击可快速反馈，我们会与您联系。

好的，我知道了