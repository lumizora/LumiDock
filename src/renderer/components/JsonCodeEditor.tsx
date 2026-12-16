import { Card } from "@astryxdesign/core/Card";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { json } from "@codemirror/lang-json";
import CodeMirror from "@uiw/react-codemirror";
import { useMemo } from "react";
import { useUiStore } from "@/stores/uiStore";

interface JsonCodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  height?: string;
  readOnly?: boolean;
}

const JSON_EXTENSIONS = [json()];

export default function JsonCodeEditor({
  value,
  onChange,
  height = "132px",
  readOnly = false,
}: JsonCodeEditorProps) {
  const themeMode = useUiStore((s) => s.themeMode);

  const syntaxError = useMemo(() => {
    try {
      const parsed = JSON.parse(value);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return "顶层必须为 JSON 对象";
      }
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : "JSON 语法错误";
    }
  }, [value]);

  return (
    <VStack gap={1} width="100%">
      <Card padding={0} elevation="none">
        <CodeMirror
          value={value}
          height={height}
          theme={themeMode === "dark" ? "dark" : "light"}
          extensions={JSON_EXTENSIONS}
          readOnly={readOnly}
          basicSetup={{
            lineNumbers: true,
            foldGutter: true,
            highlightActiveLine: false,
            autocompletion: false,
          }}
          onChange={onChange}
        />
      </Card>
      <HStack justify="between" align="center">
        <Text type="supporting" color="secondary" maxLines={1} hasTruncateTooltip={false}>
          {syntaxError ? `语法错误：${syntaxError}` : "JSON 语法校验通过"}
        </Text>
      </HStack>
    </VStack>
  );
}
