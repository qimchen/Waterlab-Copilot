import { useState, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, ContactShadows, Float } from "@react-three/drei";
import { Search, X, Anchor, CheckCircle2, ChevronRight } from "lucide-react";
import { assets, assetById } from "@/data/assets";
import DeviceModel from "@/components/three/DeviceModel";
import { useProjectStore } from "@/stores/projectStore";
import clsx from "clsx";
import type { Asset, AssetCategory } from "@/types";
import { useNavigate } from "react-router-dom";

const categories: { value: AssetCategory | "all"; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "device", label: "仪器" },
  { value: "component", label: "零部件" },
  { value: "reagent", label: "试剂" },
  { value: "environment", label: "环境" },
];

// 资产3D预览
function AssetPreview({ asset }: { asset: Asset }) {
  return (
    <Canvas camera={{ position: [2, 1.5, 2.5], fov: 50 }} dpr={[1, 2]}>
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 5, 3]} intensity={0.8} castShadow />
      <pointLight position={[-3, 2, -2]} intensity={0.4} color="#00D4FF" />
      <Environment preset="city" />

      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.3}>
        <DeviceModel
          proceduralModel={asset.proceduralModel}
          color={asset.color ?? "#1E40AF"}
          selected
          animating
        />
      </Float>

      <ContactShadows position={[0, -0.6, 0]} opacity={0.3} scale={6} blur={2} far={4} />
      <OrbitControls
        enablePan={false}
        autoRotate
        autoRotateSpeed={3}
        minDistance={2}
        maxDistance={6}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 2 - 0.05}
      />
    </Canvas>
  );
}

export default function AssetLibraryPage() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState<AssetCategory | "all">("all");
  const [search, setSearch] = useState("");
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const addDeviceInstance = useProjectStore((s) => s.addDeviceInstance);

  const filtered = useMemo(() => {
    return assets.filter((a) => {
      if (activeCategory !== "all" && a.category !== activeCategory) return false;
      if (
        search &&
        !a.name.toLowerCase().includes(search.toLowerCase()) &&
        !a.manufacturer.toLowerCase().includes(search.toLowerCase()) &&
        !a.gbReferences.some((g) => g.toLowerCase().includes(search.toLowerCase()))
      )
        return false;
      return true;
    });
  }, [activeCategory, search]);

  const handleAddToCanvas = (asset: Asset) => {
    const id = addDeviceInstance(asset.id, [0, 0, 0]);
    navigate("/canvas");
    return id;
  };

  return (
    <div className="h-full flex flex-col bg-ink-950">
      {/* 顶部 */}
      <div className="px-6 py-4 border-b border-ink-700/60">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="font-display text-xl font-bold text-text-primary">3D 资产库</h1>
            <div className="text-xs text-text-tertiary mt-0.5">
              共 <span className="text-cyan-glow font-bold">{assets.length}</span> 项资产 ·
              支持拖拽到编排画布
            </div>
          </div>
          <div className="relative w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
            <input
              type="text"
              placeholder="按名称、厂商、国标搜索..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-ink-900 border border-ink-700 rounded-md text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-brand-500/50 focus:shadow-glow transition-all"
            />
          </div>
        </div>

        {/* 分类 */}
        <div className="flex gap-1">
          {categories.map((c) => (
            <button
              key={c.value}
              onClick={() => setActiveCategory(c.value)}
              className={clsx(
                "px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                activeCategory === c.value
                  ? "bg-brand-500/20 text-brand-300 border border-brand-500/40 shadow-glow"
                  : "bg-ink-900 text-text-secondary hover:text-text-primary border border-ink-700",
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* 卡片网格 */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-4 gap-4">
          {filtered.map((asset) => (
            <div
              key={asset.id}
              onClick={() => setSelectedAsset(asset)}
              className="group bg-ink-900/60 hover:bg-ink-800 border border-ink-700/60 hover:border-brand-500/40 rounded-lg overflow-hidden cursor-pointer transition-all"
            >
              {/* 3D 预览 */}
              <div
                className="aspect-[4/3] relative"
                style={{
                  background: `radial-gradient(circle at 50% 50%, ${asset.color}22 0%, transparent 70%)`,
                }}
              >
                <AssetPreview asset={asset} />
                {/* 国标标签 */}
                {asset.gbReferences[0] && (
                  <div className="absolute top-2 left-2 px-1.5 py-0.5 text-[9px] font-mono rounded bg-ink-950/80 backdrop-blur text-brand-300 border border-brand-500/30">
                    {asset.gbReferences[0]}
                  </div>
                )}
              </div>

              {/* 信息 */}
              <div className="p-3">
                <div className="flex items-center gap-2 mb-1">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ background: asset.color, boxShadow: `0 0 6px ${asset.color}` }}
                  />
                  <div className="text-[10px] text-text-tertiary font-mono uppercase tracking-wider">
                    {asset.category}
                  </div>
                </div>
                <div className="text-sm font-medium text-text-primary truncate group-hover:text-brand-300 transition-colors">
                  {asset.name}
                </div>
                <div className="text-[10px] text-text-tertiary font-mono truncate">
                  {asset.manufacturer} · {asset.model}
                </div>

                {asset.parameters[0] && (
                  <div className="mt-2 pt-2 border-t border-ink-700/40 flex items-center justify-between text-[10px]">
                    <span className="text-text-secondary">{asset.parameters[0].label}</span>
                    <span className="font-mono text-cyan-glow">
                      {asset.parameters[0].value} {asset.parameters[0].unit}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-text-tertiary">
            <Search className="w-12 h-12 mb-3 opacity-50" />
            <div>未找到匹配的资产</div>
          </div>
        )}
      </div>

      {/* 详情抽屉 */}
      {selectedAsset && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setSelectedAsset(null)}
          />
          <div className="relative w-[480px] bg-ink-950 border-l border-ink-700/60 overflow-y-auto">
            {/* 顶部 3D 预览 */}
            <div className="aspect-[16/10] relative border-b border-ink-700/60">
              <AssetPreview asset={selectedAsset} />
              <button
                onClick={() => setSelectedAsset(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-ink-950/80 backdrop-blur border border-ink-700 flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-3 left-3 px-2 py-1 rounded bg-ink-950/80 backdrop-blur text-[10px] font-mono text-text-tertiary">
                拖拽旋转 · 滚轮缩放
              </div>
            </div>

            {/* 信息 */}
            <div className="p-6">
              <div className="text-[10px] text-text-tertiary font-mono uppercase tracking-wider">
                {selectedAsset.manufacturer} · {selectedAsset.model}
              </div>
              <h2 className="font-display text-2xl font-bold text-text-primary mt-1">
                {selectedAsset.name}
              </h2>
              <p className="text-sm text-text-secondary mt-3 leading-relaxed">
                {selectedAsset.description}
              </p>

              {/* 参数 */}
              <div className="mt-6">
                <div className="text-[10px] text-text-tertiary font-mono uppercase tracking-wider mb-2">
                  技术参数
                </div>
                <div className="space-y-1">
                  {selectedAsset.parameters.map((p) => (
                    <div
                      key={p.key}
                      className="flex items-center justify-between py-2 px-3 bg-ink-900/60 rounded border border-ink-700/40"
                    >
                      <span className="text-xs text-text-secondary">{p.label}</span>
                      <span className="text-sm font-mono text-text-primary">
                        {p.value}
                        {p.unit && <span className="text-text-tertiary ml-1 text-xs">{p.unit}</span>}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 锚点 */}
              <div className="mt-6">
                <div className="flex items-center gap-1.5 mb-2">
                  <Anchor className="w-3 h-3 text-cyan-glow" />
                  <div className="text-[10px] text-text-tertiary font-mono uppercase tracking-wider">
                    操作锚点 ({selectedAsset.anchors.length})
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {selectedAsset.anchors.map((a) => (
                    <div
                      key={a.id}
                      className="p-2 rounded border border-ink-700/40 bg-ink-900/60"
                    >
                      <div className="text-xs text-text-primary">{a.name}</div>
                      <div className="text-[9px] font-mono text-text-tertiary">{a.type}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 兼容性 */}
              {selectedAsset.compatibleWith.length > 0 && (
                <div className="mt-6">
                  <div className="text-[10px] text-text-tertiary font-mono uppercase tracking-wider mb-2">
                    兼容设备 ({selectedAsset.compatibleWith.length})
                  </div>
                  <div className="space-y-1">
                    {selectedAsset.compatibleWith.map((id) => {
                      const a = assetById(id);
                      if (!a) return null;
                      return (
                        <div key={id} className="flex items-center gap-2 text-xs">
                          <CheckCircle2 className="w-3 h-3 text-accent-success" />
                          <span className="text-text-primary">{a.name}</span>
                          <span className="text-text-tertiary font-mono">{a.model}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 国标 */}
              <div className="mt-6">
                <div className="text-[10px] text-text-tertiary font-mono uppercase tracking-wider mb-2">
                  国标引用
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedAsset.gbReferences.map((gb) => (
                    <span
                      key={gb}
                      className="px-2 py-1 text-[10px] font-mono rounded bg-brand-500/15 text-brand-300 border border-brand-500/30"
                    >
                      {gb}
                    </span>
                  ))}
                </div>
              </div>

              {/* 操作 */}
              <button
                onClick={() => {
                  handleAddToCanvas(selectedAsset);
                  setSelectedAsset(null);
                }}
                className="w-full mt-6 px-4 py-3 rounded-md bg-brand-500 hover:bg-brand-400 text-white text-sm font-medium shadow-glow hover:shadow-glow-cyan transition-all flex items-center justify-center gap-2"
              >
                添加到编排画布
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
