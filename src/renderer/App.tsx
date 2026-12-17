import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import { Spinner } from "@astryxdesign/core/Spinner";
import { VStack } from "@astryxdesign/core/Stack";
import { Theme } from "@astryxdesign/core/theme";
import type { CloudConfig } from "@shared/dji";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { AddCloudDialog } from "@/components/AddCloudDialog";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { TitleBar } from "@/components/TitleBar";
import { useCloudStore } from "@/stores/cloudStore";
import { useDeviceStore } from "@/stores/deviceStore";
import { initAppStores } from "@/stores/mqttBridge";
import { usePacketStore } from "@/stores/packetStore";
import { useUiStore } from "@/stores/uiStore";
import { lumiTheme } from "@/theme";
import { AirportGridView } from "@/views/AirportGridView";
import { NoCloudView } from "@/views/NoCloudView";

const AirportDetailView = lazy(async () => ({
  default: (await import("@/views/AirportDetailView")).AirportDetailView,
}));

const TopologyView = lazy(async () => ({
  default: (await import("@/views/TopologyView")).TopologyView,
}));

const HmsCenterView = lazy(async () => ({
  default: (await import("@/views/HmsCenterView")).HmsCenterView,
}));

const MediaLibraryView = lazy(async () => ({
  default: (await import("@/views/MediaLibraryView")).MediaLibraryView,
}));

const InspectorView = lazy(async () => ({
  default: (await import("@/views/InspectorView")).InspectorView,
}));

const DrcStationView = lazy(async () => ({
  default: (await import("@/views/DrcStationView")).DrcStationView,
}));

const RouteFallback = () => (
  <VStack width="100%" minHeight={320} align="center" justify="center">
    <Spinner size="md" label="加载视图中…" />
  </VStack>
);

const MonitorShell = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const clouds = useCloudStore((s) => s.clouds);
  const activeCloudId = useCloudStore((s) => s.activeCloudId);
  const status = useCloudStore((s) => s.mqttStatus);
  const workMode = useCloudStore((s) => s.workMode);
  const addCloud = useCloudStore((s) => s.addCloud);
  const updateCloud = useCloudStore((s) => s.updateCloud);
  const deleteCloud = useCloudStore((s) => s.deleteCloud);
  const selectCloud = useCloudStore((s) => s.selectCloud);
  const reconnect = useCloudStore((s) => s.reconnect);
  const setWorkMode = useCloudStore((s) => s.setWorkMode);

  const clearDeviceCloud = useDeviceStore((s) => s.clearCloud);
  const clearPacketCloud = usePacketStore((s) => s.clearCloud);

  const colorMode = useUiStore((s) => s.themeMode);
  const toggleColorMode = useUiStore((s) => s.toggleThemeMode);

  const [cloudDialogOpen, setCloudDialogOpen] = useState(false);
  const [editingCloud, setEditingCloud] = useState<CloudConfig | null>(null);
  const [deletingCloud, setDeletingCloud] = useState<CloudConfig | null>(null);

  const activeCloud = useMemo(
    () => clouds.find((c) => c.id === activeCloudId) ?? null,
    [activeCloudId, clouds],
  );

  const openAddCloud = () => {
    setEditingCloud(null);
    setCloudDialogOpen(true);
  };

  const openEditCloud = (cloud: CloudConfig) => {
    setEditingCloud(cloud);
    setCloudDialogOpen(true);
  };

  return (
    <Theme theme={lumiTheme} mode={colorMode}>
      <Layout
        height="fill"
        header={
          <TitleBar
            currentPath={location.pathname}
            clouds={clouds}
            activeCloudId={activeCloudId}
            status={status}
            workMode={workMode}
            colorMode={colorMode}
            onNavigate={(path) => navigate(path)}
            onChangeWorkMode={(mode) => {
              void setWorkMode(mode);
            }}
            onToggleColorMode={toggleColorMode}
            onSwitchCloud={(id) => {
              selectCloud(id);
              navigate("/");
            }}
            onAddCloud={openAddCloud}
            onReconnect={reconnect}
            onGoHome={() => navigate("/")}
          />
        }
        content={
          <LayoutContent padding={5} isScrollable>
            <VStack maxWidth={1280} width="100%" className="mx-auto">
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route
                    path="/"
                    element={
                      activeCloud ? (
                        <AirportGridView
                          cloud={activeCloud}
                          onEditCloud={() => openEditCloud(activeCloud)}
                          onDeleteCloud={() => setDeletingCloud(activeCloud)}
                        />
                      ) : (
                        <NoCloudView onAddCloud={openAddCloud} />
                      )
                    }
                  />
                  <Route path="/topology" element={<TopologyView />} />
                  <Route path="/hms" element={<HmsCenterView />} />
                  <Route path="/media" element={<MediaLibraryView />} />
                  <Route path="/inspector" element={<InspectorView />} />
                  <Route path="/dock/:sn" element={<AirportDetailView />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </VStack>
          </LayoutContent>
        }
      />

      <AddCloudDialog
        isOpen={cloudDialogOpen}
        editingCloud={editingCloud}
        onOpenChange={(open) => {
          setCloudDialogOpen(open);
          if (!open) setEditingCloud(null);
        }}
        onSave={(cloud, editingId) => {
          if (editingId) {
            updateCloud(editingId, cloud);
          } else {
            addCloud(cloud);
            navigate("/");
          }
          setCloudDialogOpen(false);
          setEditingCloud(null);
        }}
      />

      <AlertDialog
        isOpen={deletingCloud != null}
        onOpenChange={(open) => {
          if (!open) setDeletingCloud(null);
        }}
        title={`删除「${deletingCloud?.name ?? ""}」？`}
        description={`将移除该 DJI Cloud 配置（${deletingCloud?.brokerUrl ?? ""}），若当前已连接则会断开 MQTT 会话。`}
        actionLabel="确认删除"
        cancelLabel="取消"
        actionVariant="destructive"
        onAction={() => {
          if (deletingCloud) {
            const wasActive = deletingCloud.id === activeCloudId;
            deleteCloud(deletingCloud.id);
            clearDeviceCloud(deletingCloud.id);
            clearPacketCloud(deletingCloud.id);
            void window.commands.mediaClear(deletingCloud.id);
            if (wasActive) navigate("/");
          }
          setDeletingCloud(null);
        }}
      />
    </Theme>
  );
};

const App = () => {
  useEffect(() => {
    void initAppStores();
  }, []);

  return (
    <ErrorBoundary>
      <HashRouter>
        <Routes>
          <Route
            path="/drc-station"
            element={
              <Theme theme={lumiTheme} mode="dark">
                <Suspense fallback={<RouteFallback />}>
                  <DrcStationView />
                </Suspense>
              </Theme>
            }
          />
          <Route path="/*" element={<MonitorShell />} />
        </Routes>
      </HashRouter>
    </ErrorBoundary>
  );
};

export default App;
