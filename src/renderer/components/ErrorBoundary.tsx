import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { CodeBlock } from "@astryxdesign/core/CodeBlock";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Icon } from "@astryxdesign/core/Icon";
import { VStack } from "@astryxdesign/core/Stack";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("[renderer] Uncaught UI error:", error, info.componentStack);
  }

  private readonly handleReload = () => {
    this.setState({ error: null });
    window.location.reload();
  };

  override render(): ReactNode {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <VStack width="100vw" height="100vh" align="center" justify="center" padding={6}>
        <Card padding={6} elevation="none" maxWidth={640} width="100%">
          <VStack gap={4}>
            <EmptyState
              isCompact
              icon={<Icon icon={AlertTriangle} size="lg" color="error" />}
              title="渲染界面发生异常"
              description="已由全局 ErrorBoundary 拦截，MQTT 后台连接不受影响。你可以尝试重置界面或重新加载。"
              actions={
                <Button
                  label="重新加载界面"
                  variant="primary"
                  size="sm"
                  icon={<Icon icon={RotateCcw} size="xsm" />}
                  onClick={this.handleReload}
                />
              }
            />
            <CodeBlock
              code={`${error.name}: ${error.message}\n${error.stack ?? ""}`}
              language="plaintext"
              title="错误堆栈"
              width="100%"
              maxHeight={280}
              hasCopyButton
            />
          </VStack>
        </Card>
      </VStack>
    );
  }
}
