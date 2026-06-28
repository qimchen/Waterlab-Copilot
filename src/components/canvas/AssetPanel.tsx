import { useMemo, useState } from "react";
import { Search, Box, Wrench, FlaskConical, Layers } from "lucide-react";
import { assets } from "@/data/assets";
import { useProjectStore } from "@/stores/projectStore";
import clsx from "clsx";
import type { Asset, AssetCategory } from "@/types";

const categoryConfig: Record<
  AssetCategory,
  { label: string; icon: typeof Box; color: string }
> = {
  device: { label: "仪器", icon: Box, color: "#0066FF" },
  component: { label: "零部件", icon: Wrench, color: "#00D4FF" },
  reagent: { label: "试剂", icon: FlaskConical, color: "#00C896" },
  environment: { label: "环境", icon: Layers, color: "#FF8800" },
};

export default function AssetPanel() {
  const [activeCategory, setActiveCategory] = useState<AssetCategory | "all">("all");
  const [search, setSearch] = useState("");
  const addDeviceInstance = useProjectStore((s) => s.addDeviceInstance);

  const filtered = useMemo(() => {
    return assets.filter((a) => {
      if (activeCategory !== "all" && a.category !== activeCategory) return false;
      if (search && !a.name.toLowerCase().includes(search.toLowerCase()) && !a.manufacturer.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [activeCategory, search]);

  const handleDragStart = (e: React.DragEvent, asset: Asset) => {
    e.dataTransfer.setData("application/asset", asset.id);
    e.dataTransfer.effectAllowed = "copy";
  };

  const handleAdd = (asset: Asset) => {
    // 点击快速添加到中心
    const positions: [number, number, number][] = [
      [0, 0, 0],
      [-2, 0, 0],
      [2, 0, 0],
      [-2, 0, -2],
      [2, 0, -2],
    ];
    const count = useProjectStore.getState().instances.length;
    addDeviceInstance(asset.id, positions[count % positions.length]);
  };

  return (
    <div className="flex flex-col h-full w-[260px] bg-ink-950 border-r border-ink-700/60">
      {/* 顶部搜索 */}
      <div className="p-3 border-b border-ink-700/60">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-tertiary" />
          <input
            type="text"
            placeholder="搜索资产..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-2 py-1.5 bg-ink-900 border border-ink-700 rounded text-xs text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-brand-500/50"
          />
        </div>
      </div>

      {/* 分类切换 */}
      <div className="flex border-b border-ink-700/60">
        <button
          onClick={() => setActiveCategory("all")}
          className={clsx(
            "flex-1 py-2 text-[11px] font-medium transition-colors",
            activeCategory === "all"
              ? "text-brand-300 bg-brand-500/10 border-b-2 border-brand-500"
              : "text-text-secondary hover:text-text-primary",
          )}
        >
          全部
        </button>
        {Object.entries(categoryConfig).map(([key, cfg]) => {
          const Icon = cfg.icon;
          return (
            <button
              key={key}
              onClick={() => setActiveCategory(key as AssetCategory)}
              className={clsx(
                "flex-1 py-2 flex items-center justify-center transition-colors",
                activeCategory === key
                  ? "text-brand-300 bg-brand-500/10 border-b-2 border-brand-500"
                  : "text-text-secondary hover:text-text-primary",
              )}
            >
              <Icon className="w-3.5 h-3.5" />
            </button>
          );
        })}
      </div>

      {/* 资产列表 */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
        {filtered.map((asset) => {
          const cfg = categoryConfig[asset.category];
          const Icon = cfg.icon;
          return (
            <div
              key={asset.id}
              draggable
              onDragStart={(e) => handleDragStart(e, asset)}
              onDoubleClick={() => handleAdd(asset)}
              className="group p-2 rounded-md bg-ink-900/60 hover:bg-ink-800 border border-ink-700/40 hover:border-brand-500/40 cursor-grab active:cursor-grabbing transition-all"
              title="拖拽到 3D 场景或双击添加"
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-7 h-7 rounded flex items-center justify-center shrink-0"
                  style={{
                    background: `${asset.color}22`,
                    border: `1px solid ${asset.color}66`,
                  }}
                >
                  <Icon className="w-3.5 h-3.5" style={{ color: asset.color }} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-text-primary truncate">{asset.name}</div>
                  <div className="text-[10px] text-text-tertiary font-mono truncate">
                    {asset.manufacturer} · {asset.model}
                  </div>
                </div>
              </div>
              {asset.gbReferences.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {asset.gbReferences.slice(0, 2).map((gb) => (
                    <span
                      key={gb}
                      className="px-1.5 py-0.5 text-[9px] font-mono rounded bg-brand-500/15 text-brand-300 border border-brand-500/30"
                    >
                      {gb}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-8 text-text-tertiary text-xs">无匹配资产</div>
        )}
      </div>

      {/* 底部说明 */}
      <div className="p-2 border-t border-ink-700/60 text-[10px] text-text-tertiary font-mono">
        💡 拖拽到场景或双击添加
      </div>
    </div>
  );
}
