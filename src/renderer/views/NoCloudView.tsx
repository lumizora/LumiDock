import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Icon } from "@astryxdesign/core/Icon";
import { VStack } from "@astryxdesign/core/Stack";
import { CloudUpload, Plus } from "lucide-react";

interface NoCloudViewProps {
  onAddCloud: () => void;
}

export const NoCloudView = ({ onAddCloud }: NoCloudViewProps) => {
  return (
    <VStack align="center" justify="center" minHeight="70vh" padding={6}>
      <EmptyState
        headingLevel={2}
        icon={<Icon icon={CloudUpload} size="lg" />}
        title="未选择或未配置 DJI Cloud"
        description="请首先添加一个 DJI Cloud MQTT 服务（需提供 Broker 地址及鉴权凭据），系统将以 MQTT 5.0 协议自动监听其下辖的所有机场设备状态。"
        actions={
          <Button
            label="添加第一个 DJI Cloud 服务"
            variant="primary"
            icon={<Icon icon={Plus} size="sm" />}
            onClick={onAddCloud}
          />
        }
      />
    </VStack>
  );
};
