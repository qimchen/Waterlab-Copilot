import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Play,
  Save,
  Share2,
  FileText,
  ChevronDown,
  Box,
  Workflow,
  SplitSquareHorizontal,
  Trash2,
} from "lucide-react";
import { useProjectStore, allMethods } from "@/stores/projectStore";
import { useUIStore } from "@/stores/uiStore";
import { assetById } from "@/data/assets";
import SceneViewport from "@/components/three/SceneViewport";
import FlowViewport from "./FlowViewport";
import AssetPanel from "./AssetPanel";
import PropertyPanel from "./PropertyPanel";
import StepTimeline from "./StepTimeline";
import clsx from "clsx";
import type { CanvasViewMode } from "@/stores/uiStore";

const viewModes: { value: CanvasViewMode; label: string; icon: typeof Box }[] = [
  { value: "3d", label: "3D", icon: Box },
  { value: "flow", label: "流程图", icon: Workflow },
  { value: "split", label: "双视图", icon: SplitSquareHorizontal },
];

export default function CanvasPage() {
  const navigate = useNavigate();
  const viewMode = useUIStore((s) => s.canvasViewMode);
  const setViewMode = useUIStore((s) => s.setCanvasViewMode);
  const currentProject = useProjectStore((s) => s.currentProject);
  const instances = useProjectStore((s) => s.instances);
  const steps = useProjectStore((s) => s.steps);
  const loadMethodTemplate = useProjectStore((s) => s.loadMethodTemplate);
  const reset = useProjectStore((s) => s.reset);
  const [templateOpen, setTemplateOpen] = useState(false);

  const sceneRef = useRef<HTMLDivElement>(null);

  // 拖入设备到 3D 场景
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const assetId = e.dataTransfer.getData("application/asset");
    if (!assetId) return;
    // 简化：按当前实例数放置
    const count = useProjectStore.getState().instances.length;
    const positions: [number, number, number][] = [
      [0, 0, 0],
      [-2.5, 0, 0],
      [2.5, 0, 0],
      [-2.5, 0, -2.5],
      [2.5, 0, -2.5],
    ];
    useProjectStore.getState().addDeviceInstance(assetId, positions[count % positions.length]);
  };

  return (
    <div className="flex flex-col h-full w-full">
      {/* 顶部工具栏 */}
      <div className="h-12 flex items-center px-3 gap-2 bg-ink-950 border-b border-ink-700/60">
        {/* 项目名 */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-2 h-2 rounded-full bg-accent-success animate-pulse-slow" />
          <span className="text-sm font-medium text-text-primary truncate">
            {currentProject?.name ?? "未命名项目"}
          </span>
          {currentProject?.gbTag && (
            <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-brand-500/15 text-brand-300 border border-brand-500/30">
              {currentProject.gbTag}
            </span>
          )}
        </div>

        {/* 视图切换 */}
        <div className="ml-4 flex bg-ink-900 border border-ink-700 rounded-md p-0.5">
          {viewModes.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.value}
                onClick={() => setViewMode(m.value)}
                className={clsx(
                  "px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 transition-all",
                  viewMode === m.value
                    ? "bg-brand-500/20 text-brand-300 shadow-glow"
                    : "text-text-secondary hover:text-text-primary",
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {m.label}
              </button>
            );
          })}
        </div>

        {/* 模板加载 */}
        <div className="relative">
          <button
            onClick={() => setTemplateOpen((o) => !o)}
            className="px-3 py-1.5 rounded-md bg-ink-800 hover:bg-ink-700 text-xs font-medium text-text-primary border border-ink-700 flex items-center gap-1.5 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            加载国标模板
            <ChevronDown className={clsx("w-3 h-3 transition-transform", templateOpen && "rotate-180")} />
          </button>
          {templateOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setTemplateOpen(false)} />
              <div className="absolute left-0 top-full mt-1 w-80 bg-ink-900 border border-ink-700 rounded-md shadow-panel z-20 overflow-hidden">
                <div className="p-2 max-h-96 overflow-y-auto">
                  {allMethods.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        loadMethodTemplate(m.id);
                        setTemplateOpen(false);
                      }}
                      className="w-full text-left p-2 rounded hover:bg-ink-800 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-medium text-text-primary">{m.indicator}</div>
                        <span className="px-1.5 py-0.5 text-[9px] font-mono rounded bg-brand-500/15 text-brand-300">
                          {m.standardCode}
                        </span>
                      </div>
                      <div className="text-[10px] text-text-secondary font-mono mt-0.5">
                        {m.methodType} · {m.stepTemplates.length} 步
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="ml-auto flex items-center gap-2">
          {/* 设备数 / 步骤数 */}
          <div className="flex items-center gap-3 text-[10px] font-mono text-text-tertiary">
            <span>
              <span className="text-cyan-glow font-bold">{instances.length}</span> 设备
            </span>
            <span>
              <span className="text-cyan-glow font-bold">{steps.length}</span> 步骤
            </span>
          </div>

          <button
            onClick={() => reset()}
            className="px-2 py-1.5 rounded-md bg-ink-800 hover:bg-ink-700 text-text-secondary hover:text-text-primary text-xs flex items-center gap-1 transition-colors border border-ink-700"
            title="清空画布"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button className="px-2 py-1.5 rounded-md bg-ink-800 hover:bg-ink-700 text-text-secondary hover:text-text-primary text-xs flex items-center gap-1 transition-colors border border-ink-700">
            <Save className="w-3.5 h-3.5" />
          </button>
          <button className="px-2 py-1.5 rounded-md bg-ink-800 hover:bg-ink-700 text-text-secondary hover:text-text-primary text-xs flex items-center gap-1 transition-colors border border-ink-700">
            <Share2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => navigate("/sandbox/demo")}
            disabled={instances.length === 0}
            className="px-3 py-1.5 rounded-md bg-brand-500 hover:bg-brand-400 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-medium flex items-center gap-1.5 transition-all shadow-glow hover:shadow-glow-cyan"
          >
            <Play className="w-3.5 h-3.5" />
            运行仿真
          </button>
        </div>
      </div>

      {/* 主体三栏 */}
      <div className="flex-1 flex min-h-0">
        <AssetPanel />

        {/* 视口区 */}
        <div
          ref={sceneRef}
          className="flex-1 flex flex-col min-w-0 relative"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
        >
          <div className="flex-1 flex min-h-0">
            {viewMode === "3d" && (
              <div className="flex-1 relative">
                <SceneViewport />
                <CanvasOverlay />
              </div>
            )}
            {viewMode === "flow" && <FlowViewport />}
            {viewMode === "split" && (
              <>
                <div className="flex-1 relative border-r border-ink-700/60">
                  <SceneViewport />
                  <CanvasOverlay />
                </div>
                <div className="flex-1 flex flex-col">
                  <FlowViewport />
                </div>
              </>
            )}
          </div>

          {/* 底部步骤时间轴 */}
          <StepTimeline />
        </div>

        <PropertyPanel />
      </div>
    </div>
  );
}

// Canvas 上的悬浮信息
function CanvasOverlay() {
  const selectedId = useProjectStore((s) => s.selectedInstanceId);
  const instances = useProjectStore((s) => s.instances);
  const instance = instances.find((i) => i.id === selectedId);
  const asset = instance ? assetById(instance.assetId) : null;

  return (
    <>
      {/* 左下：操作提示 */}
      <div className="absolute left-3 bottom-3 z-10 glass-card px-2.5 py-1.5 pointer-events-none">
        <div className="text-[10px] font-mono text-text-tertiary">
          <div>
            <span className="text-cyan-glow">L-Click</span> 选中设备 ·{" "}
            <span className="text-cyan-glow">Drag</span> 拖动位置
          </div>
          <div>
            <span className="text-cyan-glow">R-Drag</span> 旋转视角 ·{" "}
            <span className="text-cyan-glow">Wheel</span> 缩放
          </div>
        </div>
      </div>

      {/* 右上：当前选中 */}
      {asset && (
        <div className="absolute right-3 top-3 z-10 glass-card px-3 py-2 pointer-events-none min-w-[140px]">
          <div className="text-[9px] text-text-tertiary font-mono uppercase">当前选中</div>
          <div className="text-sm font-display font-bold text-text-primary">{asset.name}</div>
          <div className="text-[10px] text-cyan-glow font-mono">{asset.manufacturer}</div>
        </div>
      )}
    </>
  );
}
