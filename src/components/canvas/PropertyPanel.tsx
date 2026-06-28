import { Trash2, Anchor, X, Settings2 } from "lucide-react";
import { useProjectStore } from "@/stores/projectStore";
import { assetById } from "@/data/assets";
import clsx from "clsx";

const anchorTypeColor = {
  input: { bg: "bg-accent-success/15", text: "text-accent-success", label: "输入" },
  output: { bg: "bg-accent-warning/15", text: "text-accent-warning", label: "输出" },
  control: { bg: "bg-cyan-glow/15", text: "text-cyan-glow", label: "控制" },
};

export default function PropertyPanel() {
  const instances = useProjectStore((s) => s.instances);
  const selectedInstanceId = useProjectStore((s) => s.selectedInstanceId);
  const removeDeviceInstance = useProjectStore((s) => s.removeDeviceInstance);
  const selectInstance = useProjectStore((s) => s.selectInstance);

  const instance = instances.find((i) => i.id === selectedInstanceId);
  const asset = instance ? assetById(instance.assetId) : null;

  if (!instance || !asset) {
    return (
      <div className="w-[280px] bg-ink-950 border-l border-ink-700/60 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-full bg-ink-800/60 flex items-center justify-center mb-3">
          <Settings2 className="w-5 h-5 text-text-tertiary" />
        </div>
        <div className="text-sm text-text-secondary font-medium">未选中设备</div>
        <div className="text-xs text-text-tertiary mt-1">在 3D 场景中点击设备查看属性</div>
      </div>
    );
  }

  return (
    <div className="w-[280px] bg-ink-950 border-l border-ink-700/60 flex flex-col">
      {/* 头部 */}
      <div className="p-3 border-b border-ink-700/60 flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <div className="text-[10px] text-text-tertiary font-mono uppercase tracking-wider">
            {asset.manufacturer}
          </div>
          <div className="text-sm font-display font-bold text-text-primary truncate">{asset.name}</div>
          <div className="text-[10px] text-text-secondary font-mono">{asset.model}</div>
        </div>
        <button
          onClick={() => selectInstance(null)}
          className="w-6 h-6 flex items-center justify-center rounded text-text-tertiary hover:text-text-primary hover:bg-ink-800 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 描述 */}
      <div className="p-3 border-b border-ink-700/60">
        <div className="text-[10px] text-text-tertiary font-mono uppercase tracking-wider mb-1.5">描述</div>
        <div className="text-xs text-text-secondary leading-relaxed">{asset.description}</div>
      </div>

      {/* 参数 */}
      <div className="p-3 border-b border-ink-700/60">
        <div className="text-[10px] text-text-tertiary font-mono uppercase tracking-wider mb-2">参数</div>
        <div className="space-y-1.5">
          {asset.parameters.map((p) => (
            <div key={p.key} className="flex items-center justify-between text-xs">
              <span className="text-text-secondary">{p.label}</span>
              <span className="font-mono text-text-primary">
                {p.value}
                {p.unit && <span className="text-text-tertiary ml-1">{p.unit}</span>}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 操作锚点 */}
      <div className="p-3 border-b border-ink-700/60 flex-1 overflow-y-auto">
        <div className="flex items-center gap-1.5 mb-2">
          <Anchor className="w-3 h-3 text-cyan-glow" />
          <div className="text-[10px] text-text-tertiary font-mono uppercase tracking-wider">操作锚点</div>
        </div>
        <div className="space-y-1.5">
          {asset.anchors.map((a) => {
            const cfg = anchorTypeColor[a.type];
            return (
              <div
                key={a.id}
                className={clsx("p-2 rounded border border-ink-700/50 flex items-center justify-between")}
              >
                <div className="flex items-center gap-2">
                  <span className={clsx("w-1.5 h-1.5 rounded-full", cfg.bg)} />
                  <span className="text-xs text-text-primary">{a.name}</span>
                </div>
                <span className={clsx("text-[9px] font-mono px-1.5 py-0.5 rounded", cfg.bg, cfg.text)}>
                  {cfg.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 国标引用 */}
      <div className="p-3 border-b border-ink-700/60">
        <div className="text-[10px] text-text-tertiary font-mono uppercase tracking-wider mb-1.5">国标引用</div>
        <div className="flex flex-wrap gap-1">
          {asset.gbReferences.map((gb) => (
            <span
              key={gb}
              className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-brand-500/15 text-brand-300 border border-brand-500/30"
            >
              {gb}
            </span>
          ))}
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="p-3 space-y-2">
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2 rounded bg-ink-900 border border-ink-700/50">
            <div className="text-[9px] text-text-tertiary font-mono">实例ID</div>
            <div className="font-mono text-text-secondary truncate">{instance.id}</div>
          </div>
          <div className="p-2 rounded bg-ink-900 border border-ink-700/50">
            <div className="text-[9px] text-text-tertiary font-mono">位置</div>
            <div className="font-mono text-text-secondary text-[10px]">
              {instance.position[0].toFixed(1)}, {instance.position[2].toFixed(1)}
            </div>
          </div>
        </div>
        <button
          onClick={() => removeDeviceInstance(instance.id)}
          className="w-full px-3 py-2 rounded-md bg-accent-danger/10 hover:bg-accent-danger/20 text-accent-danger text-xs font-medium border border-accent-danger/30 transition-colors flex items-center justify-center gap-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" />
          删除设备
        </button>
      </div>
    </div>
  );
}
