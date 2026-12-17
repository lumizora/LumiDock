/** DJI Cloud API shared types. */

/** 对象存储服务商枚举（对齐 DJI Cloud API storage_config_get 协议）。 */
export type StorageProvider = "minio" | "ali" | "aws";

/**
 * LumiDock 接管应答 `storage_config_get`（module=0 媒体上传）时下发给机场的对象存储配置。
 * 仅在全局工作模式为 `auto-responder` 且 `enabled === true` 时生效；密钥落盘走 safeStorage 加密。
 */
export interface StorageResponderConfig {
  enabled: boolean;
  provider: StorageProvider;
  endpoint: string;
  bucket: string;
  region?: string;
  objectKeyPrefix: string;
  accessKeyId: string;
  accessKeySecret: string;
  securityToken?: string;
  expireSec: number;
  /** 仅 MinIO：是否通过 AssumeRole 动态签发短期 STS 临时凭证（避免长期密钥明文出现在 MQTT 报文中） */
  useMinioSts?: boolean;
}

/** 一个 DJI Cloud MQTT 服务的连接配置。 */
export interface CloudConfig {
  id: string;
  name: string;
  /** MQTT Broker 地址，支持 mqtt:// mqtts:// ws:// wss:// */
  brokerUrl: string;
  username?: string;
  password?: string;
  /** 可选：MinIO/对象存储公网访问前缀（如 https://minio.example.com:9000/bucket），留空时自动从机场上传回执识别 */
  mediaBaseUrl?: string;
  /** 可选：接管应答模式下响应机场 `storage_config_get` 的对象存储上传配置 */
  storageResponder?: StorageResponderConfig;
}

type Nullable<T> = T | null;

export interface DeviceStorage {
  /** 总容量，单位 KB。 */
  total?: Nullable<number>;
  /** 已使用容量，单位 KB。 */
  used?: Nullable<number>;
}

export interface WirelessLinkNode {
  /** 扰码信息。 */
  sdr_id?: Nullable<number>;
  /** 设备 SN。 */
  sn?: Nullable<string>;
}

export interface WirelessLinkLeafNode extends WirelessLinkNode {
  /** 控制源序号。 */
  control_source_index?: Nullable<number>;
}

export interface WirelessLinkTopo {
  /** 加密编码。 */
  secret_code?: Nullable<number[]>;
  /** 飞行器对频信息。 */
  center_node?: Nullable<WirelessLinkNode>;
  /** 机场、遥控器等对频信息。 */
  leaf_nodes?: Nullable<WirelessLinkLeafNode[]>;
}

export interface EsimInfo {
  /** 支持的运营商。 */
  telecom_operator?: Nullable<number>;
  /** eSIM 使能状态。 */
  enabled?: Nullable<boolean>;
  /** SIM ICCID。 */
  iccid?: Nullable<string>;
}

export interface SimInfo {
  /** 支持的运营商。 */
  telecom_operator?: Nullable<number>;
  /** SIM 卡类型。 */
  sim_type?: Nullable<number>;
  /** SIM ICCID。 */
  iccid?: Nullable<string>;
}

export interface DongleInfo {
  /** Dongle IMEI。 */
  imei?: Nullable<string>;
  /** Dongle 类型。 */
  dongle_type?: Nullable<number>;
  /** Dongle EID。 */
  eid?: Nullable<string>;
  /** eSIM 激活状态。 */
  esim_activate_state?: Nullable<number>;
  /** SIM 卡状态。 */
  sim_card_state?: Nullable<number>;
  /** SIM 卡槽使能状态。 */
  sim_slot?: Nullable<number>;
  /** eSIM 信息。 */
  esim_infos?: Nullable<EsimInfo[]>;
  /** SIM 卡信息。 */
  sim_info?: Nullable<SimInfo>;
}

export interface PositionState {
  /** 是否收敛。 */
  is_fixed?: Nullable<number>;
  /** 搜星档位。 */
  quality?: Nullable<number>;
  /** GPS 搜星数量。 */
  gps_number?: Nullable<number>;
  /** RTK 搜星数量。 */
  rtk_number?: Nullable<number>;
}

export interface DockPositionState extends PositionState {
  /** 是否标定。 */
  is_calibration?: Nullable<number>;
}

export interface DockSubDeviceState {
  /** 子设备序列号（SN）。 */
  device_sn?: Nullable<string>;
  /** 子设备枚举值，格式为 {domain-type-subtype}。 */
  device_model_key?: Nullable<string>;
  /** 0 关机 / 1 开机。 */
  device_online_status?: Nullable<number>;
  /** 0 未对频 / 1 已对频。 */
  device_paired?: Nullable<number>;
}

export interface AircraftBatteryCell {
  /** 电池序号。 */
  index?: Nullable<number>;
  /** 电池序列号（SN）。 */
  sn?: Nullable<string>;
  /** 电池剩余电量。 */
  capacity_percent?: Nullable<number>;
  /** 温度，单位 °C。 */
  temperature?: Nullable<number>;
  /** 电压，单位 mV。 */
  voltage?: Nullable<number>;
  /** 固件版本。 */
  firmware_version?: Nullable<string>;
  /** 电池循环次数。 */
  loop_times?: Nullable<number>;
  /** 高电压存储天数。 */
  high_voltage_storage_days?: Nullable<number>;
  /** 电池类型。 */
  type?: Nullable<number>;
  /** 电池子类型。 */
  sub_type?: Nullable<number>;
}

export interface AircraftBatteryInfo {
  /** 电池的总剩余电量。 */
  capacity_percent?: Nullable<number>;
  /** 剩余飞行时间，单位 s。 */
  remain_flight_time?: Nullable<number>;
  /** 返航所需电量百分比。 */
  return_home_power?: Nullable<number>;
  /** 强制降落电量百分比。 */
  landing_power?: Nullable<number>;
  /** 电池详细信息。 */
  batteries?: Nullable<AircraftBatteryCell[]>;
}

export interface MaintainStatusItem {
  /** 保养状态。 */
  state?: Nullable<number>;
  /** 上一次保养类型。 */
  last_maintain_type?: Nullable<number>;
  /** 上一次保养时间，单位 s。 */
  last_maintain_time?: Nullable<number>;
}

export interface DockMaintainStatusItem extends MaintainStatusItem {
  /** 上一次保养时作业架次。 */
  last_maintain_work_sorties?: Nullable<number>;
}

export interface AircraftMaintainStatusItem extends MaintainStatusItem {
  /** 上一次保养时飞行航时，单位 h。 */
  last_maintain_flight_time?: Nullable<number>;
  /** 上一次保养时飞行架次。 */
  last_maintain_flight_sorties?: Nullable<number>;
}

export interface Coordinate3D {
  latitude?: Nullable<number>;
  longitude?: Nullable<number>;
  height?: Nullable<number>;
}

/** DRC 高频 OSD 信息上报：thing/product/{gateway_sn}/drc/up，method=osd_info_push。 */
export interface DrcOsdInfo {
  /** 飞行器姿态 head 角，单位 °。 */
  attitude_head?: Nullable<number>;
  /** 飞行器纬度，单位 °。 */
  latitude?: Nullable<number>;
  /** 飞行器经度，单位 °。 */
  longitude?: Nullable<number>;
  /** 飞行器海拔高度。 */
  height?: Nullable<number>;
  /** 相对起飞点高度，实际消息中存在。 */
  elevation?: Nullable<number>;
  /** 距离 Home 点的距离，实际消息中存在。 */
  home_distance?: Nullable<number>;
  /** 当前飞行器 x 坐标方向速度，单位 m/s。 */
  speed_x?: Nullable<number>;
  /** 当前飞行器 y 坐标方向速度，单位 m/s。 */
  speed_y?: Nullable<number>;
  /** 当前飞行器 z 坐标方向速度，单位 m/s。 */
  speed_z?: Nullable<number>;
  /** 水平速度，实际消息中存在。 */
  horizontal_speed?: Nullable<number>;
  /** 垂直速度，实际消息中存在。 */
  vertical_speed?: Nullable<number>;
  /** 超声波高度，实际消息中存在。 */
  ultrasonic_height?: Nullable<number>;
  /** 云台 pitch 角，单位 °。 */
  gimbal_pitch?: Nullable<number>;
  /** 云台 roll 角，单位 °。 */
  gimbal_roll?: Nullable<number>;
  /** 云台 yaw 角，单位 °。 */
  gimbal_yaw?: Nullable<number>;
  /** 当前风向，实际消息中存在。 */
  wind_direction?: Nullable<number>;
  /** 当前风速，实际消息中存在。 */
  wind_speed?: Nullable<number>;
}

export interface DrcOsdInfoPush {
  method: "osd_info_push";
  data: DrcOsdInfo;
  seq?: Nullable<number>;
  timestamp?: Nullable<number>;
}

export interface DockProperties {
  /** home 点有效性。 */
  home_position_is_valid?: Nullable<number>;
  /** 机场朝向角，单位 °。 */
  heading?: Nullable<number>;
  /** 机场 RTK 标定源。 */
  rtcm_info?: Nullable<{
    mount_point?: Nullable<string>;
    port?: Nullable<string>;
    host?: Nullable<string>;
    rtcm_device_type?: Nullable<number>;
    source_type?: Nullable<number>;
  }>;
  /** 图传连接拓扑。 */
  wireless_link_topo?: Nullable<WirelessLinkTopo>;
  /** 机场空调工作状态信息。 */
  air_conditioner?: Nullable<{
    air_conditioner_state?: Nullable<number>;
    switch_time?: Nullable<number>;
  }>;
  /** 空中回传。 */
  air_transfer_enable?: Nullable<boolean>;
  /** 机场静音模式。 */
  silent_mode?: Nullable<number>;
  /** 用户体验改善计划。 */
  user_experience_improvement?: Nullable<number>;
  /** 4G Dongle 信息。 */
  dongle_infos?: Nullable<DongleInfo[]>;
  /** 飞行器电池保养信息。 */
  drone_battery_maintenance_info?: Nullable<{
    maintenance_state?: Nullable<number>;
    maintenance_time_left?: Nullable<number>;
    heat_state?: Nullable<number>;
    batteries?: Nullable<
      Array<{
        capacity_percent?: Nullable<number>;
        index?: Nullable<number>;
        voltage?: Nullable<number>;
        temperature?: Nullable<number>;
      }>
    >;
  }>;
  /** 保养信息。 */
  maintain_status?: Nullable<{
    maintain_status_array?: Nullable<DockMaintainStatusItem[]>;
  }>;
  /** 搜星状态。 */
  position_state?: Nullable<DockPositionState>;
  /** 紧急停止按钮状态。 */
  emergency_stop_state?: Nullable<number>;
  /** 飞行器充电状态。 */
  drone_charge_state?: Nullable<{
    capacity_percent?: Nullable<number>;
    state?: Nullable<number>;
  }>;
  /** 机场备用电池信息。 */
  backup_battery?: Nullable<{
    switch?: Nullable<number>;
    voltage?: Nullable<number>;
    temperature?: Nullable<number>;
  }>;
  /** 机场声光报警状态。 */
  alarm_state?: Nullable<number>;
  /** 电池运行模式。 */
  battery_store_mode?: Nullable<number>;
  /** 机场激活时间，Unix 时间戳，单位 s。 */
  activation_time?: Nullable<number>;
  /** 椭球高度，单位 m。 */
  height?: Nullable<number>;
  /** 备降点。 */
  alternate_land_point?: Nullable<{
    longitude?: Nullable<number>;
    latitude?: Nullable<number>;
    safe_land_height?: Nullable<number>;
    is_configured?: Nullable<number>;
    height?: Nullable<number>;
  }>;
  /** 固件一致性。 */
  compatible_status?: Nullable<number>;
  /** 机场累计运行时长，单位 s。 */
  acc_time?: Nullable<number>;
  /** 首次上电时间，单位 ms。 */
  first_power_on?: Nullable<number>;
  /** 存储容量。 */
  storage?: Nullable<DeviceStorage>;
  /** 工作电流，单位 mA。 */
  working_current?: Nullable<number>;
  /** 工作电压，单位 mV。 */
  working_voltage?: Nullable<number>;
  /** 舱内湿度，单位 %RH。 */
  humidity?: Nullable<number>;
  /** 舱内温度，单位 °C。 */
  temperature?: Nullable<number>;
  /** 环境温度，单位 °C。 */
  environment_temperature?: Nullable<number>;
  /** 风速，单位 m/s。 */
  wind_speed?: Nullable<number>;
  /** 降雨量。 */
  rainfall?: Nullable<number>;
  /** 网关设备直播能力。 */
  live_capacity?: Nullable<{
    available_video_number?: Nullable<number>;
    coexist_video_number_max?: Nullable<number>;
    device_list?: Nullable<
      Array<{
        sn?: Nullable<string>;
        available_video_number?: Nullable<number>;
        coexist_video_number_max?: Nullable<number>;
        camera_list?: Nullable<
          Array<{
            camera_index?: Nullable<string>;
            available_video_number?: Nullable<number>;
            coexist_video_number_max?: Nullable<number>;
            video_list?: Nullable<
              Array<{
                video_index?: Nullable<string>;
                video_type?: Nullable<string>;
                switchable_video_types?: Nullable<string[]>;
              }>
            >;
          }>
        >;
      }>
    >;
  }>;
  /** 网关当前整体直播状态推送。 */
  live_status?: Nullable<
    Array<{
      video_id?: Nullable<string>;
      video_type?: Nullable<string>;
      video_quality?: Nullable<number>;
      status?: Nullable<number>;
      error_status?: Nullable<number>;
    }>
  >;
  /** 图传链路。 */
  wireless_link?: Nullable<{
    dongle_number?: Nullable<number>;
    "4g_link_state"?: Nullable<number>;
    sdr_link_state?: Nullable<number>;
    link_workmode?: Nullable<number>;
    sdr_quality?: Nullable<number>;
    "4g_quality"?: Nullable<number>;
    "4g_uav_quality"?: Nullable<number>;
    "4g_gnd_quality"?: Nullable<number>;
    sdr_freq_band?: Nullable<number>;
    "4g_freq_band"?: Nullable<number>;
  }>;
  /** 媒体文件上传细节。 */
  media_file_detail?: Nullable<{
    remain_upload?: Nullable<number>;
  }>;
  /** 机场累计作业次数。 */
  job_number?: Nullable<number>;
  /** 飞行器是否在舱。 */
  drone_in_dock?: Nullable<number>;
  /** 网络状态。 */
  network_state?: Nullable<{
    type?: Nullable<number>;
    quality?: Nullable<number>;
    rate?: Nullable<number>;
  }>;
  /** 补光灯状态。 */
  supplement_light_state?: Nullable<number>;
  /** 舱盖状态。 */
  cover_state?: Nullable<number>;
  /** 子设备状态。 */
  sub_device?: Nullable<DockSubDeviceState>;
  /** 机场任务状态。 */
  flighttask_step_code?: Nullable<number>;
  /** 机场状态。 */
  mode_code?: Nullable<number>;
  /** 固件升级状态。 */
  firmware_upgrade_status?: Nullable<number>;
  /** 固件版本。 */
  firmware_version?: Nullable<string>;
  /** 纬度。 */
  latitude?: Nullable<number>;
  /** 经度。 */
  longitude?: Nullable<number>;
  /** DRC 链路的状态。 */
  drc_state?: Nullable<number>;
  /** 自收敛坐标。 */
  self_converge_coordinate?: Nullable<Coordinate3D>;
}

export interface ThermalPoint {
  x?: Nullable<number>;
  y?: Nullable<number>;
  temperature?: Nullable<number>;
}

export interface AircraftCameraInfo {
  remain_photo_num?: Nullable<number>;
  remain_record_duration?: Nullable<number>;
  record_time?: Nullable<number>;
  payload_index?: Nullable<string>;
  camera_mode?: Nullable<number>;
  photo_state?: Nullable<number>;
  screen_split_enable?: Nullable<boolean>;
  recording_state?: Nullable<number>;
  zoom_factor?: Nullable<number>;
  ir_zoom_factor?: Nullable<number>;
  liveview_world_region?: Nullable<{
    left?: Nullable<number>;
    top?: Nullable<number>;
    right?: Nullable<number>;
    bottom?: Nullable<number>;
  }>;
  photo_storage_settings?: Nullable<string[]>;
  video_storage_settings?: Nullable<string[]>;
  wide_exposure_mode?: Nullable<number>;
  wide_iso?: Nullable<number>;
  wide_shutter_speed?: Nullable<number>;
  wide_exposure_value?: Nullable<number>;
  zoom_exposure_mode?: Nullable<number>;
  zoom_iso?: Nullable<number>;
  zoom_shutter_speed?: Nullable<number>;
  zoom_exposure_value?: Nullable<number>;
  zoom_focus_mode?: Nullable<number>;
  zoom_focus_value?: Nullable<number>;
  zoom_max_focus_value?: Nullable<number>;
  zoom_min_focus_value?: Nullable<number>;
  zoom_calibrate_farthest_focus_value?: Nullable<number>;
  zoom_calibrate_nearest_focus_value?: Nullable<number>;
  zoom_focus_state?: Nullable<number>;
  ir_metering_mode?: Nullable<number>;
  ir_metering_point?: Nullable<ThermalPoint>;
  ir_metering_area?: Nullable<{
    x?: Nullable<number>;
    y?: Nullable<number>;
    width?: Nullable<number>;
    height?: Nullable<number>;
    aver_temperature?: Nullable<number>;
    min_temperature_point?: Nullable<ThermalPoint>;
    max_temperature_point?: Nullable<ThermalPoint>;
  }>;
}

export interface AircraftPayloadInfo {
  gimbal_pitch?: Nullable<number>;
  gimbal_roll?: Nullable<number>;
  gimbal_yaw?: Nullable<number>;
  measure_target_longitude?: Nullable<number>;
  measure_target_latitude?: Nullable<number>;
  measure_target_altitude?: Nullable<number>;
  measure_target_distance?: Nullable<number>;
  measure_target_error_state?: Nullable<number>;
  payload_index?: Nullable<string>;
  zoom_factor?: Nullable<number>;
  thermal_current_palette_style?: Nullable<number>;
  thermal_supported_palette_styles?: Nullable<number[]>;
  thermal_gain_mode?: Nullable<number>;
  thermal_isotherm_state?: Nullable<number>;
  thermal_isotherm_upper_limit?: Nullable<number>;
  thermal_isotherm_lower_limit?: Nullable<number>;
  thermal_global_temperature_min?: Nullable<number>;
  thermal_global_temperature_max?: Nullable<number>;
}

/** M4D/M4TD 设备属性。字段名来自 M4D/M4TD 设备属性文档。 */
export interface M4dM4tdProperties {
  /** 飞行器图传连接质量最好的网关 SN。 */
  best_link_gateway?: Nullable<string>;
  /** 图传连接拓扑。 */
  wireless_link_topo?: Nullable<WirelessLinkTopo>;
  /** 飞行器相机信息。 */
  cameras?: Nullable<AircraftCameraInfo[]>;
  /** 飞行安全数据库版本。 */
  flysafe_database_version?: Nullable<string>;
  /** 离线地图开关。 */
  offline_map_enable?: Nullable<boolean>;
  /** 4G Dongle 信息。 */
  dongle_infos?: Nullable<DongleInfo[]>;
  /** 返航高度模式当前值。 */
  current_rth_mode?: Nullable<number>;
  /** 返航高度模式设置值。 */
  rth_mode?: Nullable<number>;
  /** 飞行器避障状态。 */
  obstacle_avoidance?: Nullable<{
    horizon?: Nullable<number>;
    upside?: Nullable<number>;
    downside?: Nullable<number>;
  }>;
  /** 是否接近限飞区。 */
  is_near_area_limit?: Nullable<number>;
  /** 是否接近设定的限制高度。 */
  is_near_height_limit?: Nullable<number>;
  /** 飞行器限高。 */
  height_limit?: Nullable<number>;
  /** 飞行器夜航灯状态。 */
  night_lights_state?: Nullable<number>;
  /** 飞行器激活时间，Unix 时间戳，单位 s。 */
  activation_time?: Nullable<number>;
  /** 保养信息。 */
  maintain_status?: Nullable<{
    maintain_status_array?: Nullable<AircraftMaintainStatusItem[]>;
  }>;
  /** 飞行器累计飞行总架次。 */
  total_flight_sorties?: Nullable<number>;
  /** 负载编号，属性名由文档中的 type-subtype-gimbalindex 表示。 */
  type_subtype_gimbalindex?: Nullable<AircraftPayloadInfo>;
  /** 航迹 ID。 */
  track_id?: Nullable<string>;
  /** 搜星状态。 */
  position_state?: Nullable<PositionState>;
  /** 存储容量。 */
  storage?: Nullable<DeviceStorage>;
  /** 飞行器电池信息。 */
  battery?: Nullable<AircraftBatteryInfo>;
  /** 飞行器累计飞行总里程，单位 m。 */
  total_flight_distance?: Nullable<number>;
  /** 飞行器累计飞行航时，单位 s。 */
  total_flight_time?: Nullable<number>;
  /** 严重低电量告警。 */
  serious_low_battery_warning_threshold?: Nullable<number>;
  /** 低电量告警。 */
  low_battery_warning_threshold?: Nullable<number>;
  /** 当前控制源。 */
  control_source?: Nullable<string>;
  /** 当前风向。 */
  wind_direction?: Nullable<number>;
  /** 风速，文档单位为 0.1 m/s。 */
  wind_speed?: Nullable<number>;
  /** 距离 Home 点的距离。 */
  home_distance?: Nullable<number>;
  /** Home 点纬度。 */
  home_latitude?: Nullable<number>;
  /** Home 点经度。 */
  home_longitude?: Nullable<number>;
  /** 偏航轴角度。 */
  attitude_head?: Nullable<number>;
  /** 横滚轴角度。 */
  attitude_roll?: Nullable<number>;
  /** 俯仰轴角度。 */
  attitude_pitch?: Nullable<number>;
  /** 相对起飞点高度。 */
  elevation?: Nullable<number>;
  /** 绝对高度。 */
  height?: Nullable<number>;
  /** 当前位置纬度。 */
  latitude?: Nullable<number>;
  /** 当前位置经度。 */
  longitude?: Nullable<number>;
  /** 垂直速度。 */
  vertical_speed?: Nullable<number>;
  /** 水平速度。 */
  horizontal_speed?: Nullable<number>;
  /** 固件升级状态。 */
  firmware_upgrade_status?: Nullable<number>;
  /** 固件一致性。 */
  compatible_status?: Nullable<number>;
  /** 固件版本。 */
  firmware_version?: Nullable<string>;
  /** 档位。 */
  gear?: Nullable<number>;
  /** 飞行器进入当前状态的原因。 */
  mode_code_reason?: Nullable<number>;
  /** 指点飞行高度。 */
  commander_flight_height?: Nullable<number>;
  /** 指点飞行模式设置值。 */
  commander_flight_mode?: Nullable<number>;
  /** 指点飞行失控动作。 */
  commander_mode_lost_action?: Nullable<number>;
  /** 相机水印设置。 */
  camera_watermark_settings?: Nullable<{
    global_enable?: Nullable<number>;
    drone_type_enable?: Nullable<number>;
    drone_sn_enable?: Nullable<number>;
    datetime_enable?: Nullable<number>;
    gps_enable?: Nullable<number>;
    user_custom_string_enable?: Nullable<number>;
    user_custom_string?: Nullable<string>;
    layout?: Nullable<number>;
  }>;
  /** 飞行器状态。 */
  mode_code?: Nullable<number>;
  /** 飞行器限远状态。 */
  distance_limit_status?: Nullable<{
    state?: Nullable<number>;
    distance_limit?: Nullable<number>;
    is_near_distance_limit?: Nullable<number>;
  }>;
  /** 返航高度。 */
  rth_altitude?: Nullable<number>;
  /** PSDK UI 资源包。 */
  psdk_ui_resource?: Nullable<
    Array<{
      psdk_index?: Nullable<number>;
      psdk_ready?: Nullable<number>;
      object_key?: Nullable<string>;
    }>
  >;
  /** PSDK 负载设备属性值。 */
  psdk_widget_values?: Nullable<
    Array<{
      psdk_index?: Nullable<number>;
      psdk_name?: Nullable<string>;
      psdk_sn?: Nullable<string>;
      psdk_version?: Nullable<string>;
      psdk_lib_version?: Nullable<string>;
      speaker?: Nullable<{
        work_mode?: Nullable<number>;
        play_mode?: Nullable<number>;
        play_volume?: Nullable<number>;
        system_state?: Nullable<number>;
        play_file_name?: Nullable<string>;
        play_file_md5?: Nullable<string>;
      }>;
      values?: Nullable<
        Array<{
          index?: Nullable<number>;
          value?: Nullable<number>;
        }>
      >;
    }>
  >;
  /** 返航预留电量。 */
  remaining_power_for_return_home?: Nullable<number>;
}

export function createDefaultM4dM4tdProperties(): M4dM4tdProperties {
  return {
    mode_code: null,
    mode_code_reason: null,
    firmware_version: null,
    battery: {
      capacity_percent: null,
      remain_flight_time: null,
      return_home_power: null,
      landing_power: null,
      batteries: [],
    },
    wind_speed: null,
    wind_direction: null,
    home_distance: null,
    elevation: null,
    height: null,
    latitude: null,
    longitude: null,
    horizontal_speed: null,
    vertical_speed: null,
    storage: null,
  };
}

/** 创建一个默认的机场属性快照。 */
export function createDefaultDockProperties(): DockProperties {
  return {
    mode_code: 0,
    cover_state: 0,
    emergency_stop_state: 0,
    drone_in_dock: 1,
    wind_speed: 0,
    environment_temperature: 0,
    temperature: 0,
    rainfall: 0,
    firmware_version: null,
    latitude: null,
    longitude: null,
    height: null,
    storage: null,
    sub_device: null,
  };
}
