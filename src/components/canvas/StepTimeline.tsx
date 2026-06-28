import { useProjectStore } from "@/stores/projectStore";
import { assetById } from "@/data/assets";
import clsx from "clsx";
import { Clock, AlertTriangle, Plus } from "lucide-react";

export default function StepTimeline() {
  const steps = useProjectStore((s) => s.steps);
  const instances = useProjectStore((s) => s.instances);
  const selectedInstanceId = useProjectStore((s) => s.selectedInstanceId);

  const totalDuration = steps.reduce((acc, s) => acc + s.duration, 0);

  return (
    <div className="h-[140px] bg-ink-950 border-t border-ink-700/60 flex flex-col">
      {/* 头部 */}
      <div className="h-8 flex items-center px-3 border-b border-ink-700/60 gap-3">
        <div className="text-[10px] text-text-tertiary font-mono uppercase tracking-wider">步骤时间轴</div>
        <div className="text-xs text-text-secondary font-mono">
          共 <span className="text-cyan-glow font-bold">{steps.length}</span> 步 · 总时长{" "}
          <span className="text-cyan-glow font-bold">
            {Math.floor(totalDuration / 60)}m {totalDuration % 60}s
          </span>
        </div>
        <button className="ml-auto px-2 py-1 rounded bg-ink-800 hover:bg-ink-700 text-xs text-text-secondary hover:text-text-primary flex items-center gap-1 transition-colors">
          <Plus className="w-3 h-3" /> 添加步骤
        </button>
      </div>

      {/* 步骤条 */}
      <div className="flex-1 overflow-x-auto p-3">
        {steps.length === 0 ? (
          <div className="h-full flex items-center justify-center text-text-tertiary text-xs">
            <Clock className="w-4 h-4 mr-2" />
            加载国标方法模板后将自动生成步骤时间轴
          </div>
        ) : (
          <div className="flex items-stretch gap-2 min-w-max h-full">
            {steps.map((step, idx) => {
              const inst = step.instanceId
                ? instances.find((i) => i.id === step.instanceId)
                : null;
              const asset = inst ? assetById(inst.assetId) : null;
              const width = Math.max(80, (step.duration / Math.max(totalDuration, 1)) * 600);
              const isCurrentDevice =
                selectedInstanceId && step.instanceId === selectedInstanceId;

              return (
                <div
                  key={step.id}
                  className="relative flex flex-col"
                  style={{ width: `${width}px` }}
                >
                  {/* 序号 */}
                  <div className="flex items-center gap-1 mb-1">
                    <span className="text-[9px] font-mono text-text-tertiary">
                      T{idx}
                    </span>
                    <span className="text-[10px] text-text-secondary truncate">
                      {step.operation}
                    </span>
                    {step.anomalies.length > 0 && (
                      <AlertTriangle className="w-2.5 h-2.5 text-accent-warning" />
                    )}
                  </div>

                  {/* 步骤色块 */}
                  <div
                    className={clsx(
                      "flex-1 rounded-md border relative overflow-hidden cursor-pointer transition-all hover:scale-[1.02]",
                      isCurrentDevice
                        ? "border-cyan-glow shadow-glow-cyan"
                        : "border-ink-700/50",
                    )}
                    style={{
                      background: `linear-gradient(135deg, ${step.color}22 0%, ${step.color}11 100%)`,
                      borderColor: isCurrentDevice ? undefined : `${step.color}44`,
                    }}
                  >
                    {/* 顶部色条 */}
                    <div
                      className="absolute top-0 left-0 right-0 h-1"
                      style={{ background: step.color }}
                    />
                    {/* 内容 */}
                    <div className="p-2 pt-2.5 h-full flex flex-col">
                      <div className="text-[10px] font-mono text-text-tertiary">
                        {(step.duration / 60).toFixed(1)} min
                      </div>
                      {asset && (
                        <div className="text-[10px] text-text-secondary truncate mt-auto">
                          {asset.name}
                        </div>
                      )}
                      {/* 参数 */}
                      {Object.keys(step.parameters).length > 0 && (
                        <div className="mt-1 space-y-0.5">
                          {Object.entries(step.parameters).slice(0, 2).map(([k, v]) => (
                            <div key={k} className="text-[9px] font-mono text-text-tertiary truncate">
                              <span className="opacity-60">{k}:</span> {String(v)}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 连接箭头 */}
                    {idx < steps.length - 1 && (
                      <div className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-ink-950 border border-ink-700 flex items-center justify-center z-10">
                        <div className="w-1 h-1 rounded-full bg-cyan-glow" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
