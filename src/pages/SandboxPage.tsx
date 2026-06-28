import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Play,
  Pause,
  RotateCcw,
  FastForward,
  AlertTriangle,
  Download,
  CheckCircle2,
  XCircle,
  Activity,
  Cpu,
  TrendingUp,
  FileText,
} from "lucide-react";
import SceneViewport from "@/components/three/SceneViewport";
import { useProjectStore } from "@/stores/projectStore";
import { useSimulationStore } from "@/stores/simulationStore";
import { assetById } from "@/data/assets";
import clsx from "clsx";

const anomalyTemplates = [
  { type: "reagent_expired", label: "试剂失效", severity: "high" as const, description: "纳氏试剂超过保存期，显色反应异常" },
  { type: "temp_deviation", label: "温度偏差", severity: "medium" as const, description: "消解温度偏离设定值±5℃" },
  { type: "contamination", label: "样品污染", severity: "high" as const, description: "前处理过程引入外部污染" },
  { type: "instrument_stall", label: "仪器卡顿", severity: "medium" as const, description: "进样针机械臂动作延迟" },
  { type: "data_drift", label: "数据漂移", severity: "low" as const, description: "基线漂移，需重新校准" },
];

export default function SandboxPage() {
  const navigate = useNavigate();
  const instances = useProjectStore((s) => s.instances);
  const steps = useProjectStore((s) => s.steps);
  const currentProject = useProjectStore((s) => s.currentProject);

  const {
    status,
    speed,
    currentStepIndex,
    elapsedTime,
    dataPoints,
    anomalies,
    score,
    start,
    pause,
    resume,
    reset,
    setSpeed,
    advanceStep,
    tick,
    injectAnomaly,
    generateReport,
  } = useSimulationStore();

  const [showAnomalyPanel, setShowAnomalyPanel] = useState(false);
  const intervalRef = useRef<number | null>(null);

  // 仿真主循环
  useEffect(() => {
    if (status === "running") {
      intervalRef.current = window.setInterval(() => {
        tick(0.5);
        // 每3秒推一条数据 + 推进一步
        if (Math.floor(useSimulationStore.getState().elapsedTime) % 3 === 0) {
          const dp = useSimulationStore.getState().dataPoints;
          if (dp.length < 30) {
            const baseValue = 0.4 + Math.random() * 0.3;
            const drift = (Math.random() - 0.5) * 0.1;
            useSimulationStore.getState().pushData({
              time: useSimulationStore.getState().elapsedTime,
              value: parseFloat((baseValue + drift).toFixed(3)),
              label: `S${dp.length + 1}`,
            });
          }
          if (currentStepIndex < steps.length - 1) {
            advanceStep();
          } else if (dataPoints.length >= 20 && status === "running") {
            generateReport();
            pause();
          }
        }
      }, 500);
    } else {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, currentStepIndex, steps.length, dataPoints.length]);

  // 进入页面自动启动
  useEffect(() => {
    if (instances.length > 0 && status === "idle") {
      start(steps.length || 6);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (instances.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-ink-950">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-ink-800 flex items-center justify-center mx-auto mb-4">
            <Cpu className="w-8 h-8 text-text-tertiary" />
          </div>
          <div className="text-text-primary font-medium mb-2">无可用仿真项目</div>
          <div className="text-sm text-text-tertiary mb-4">请先在编排画布创建项目</div>
          <button
            onClick={() => navigate("/canvas")}
            className="btn-primary"
          >
            前往编排画布
          </button>
        </div>
      </div>
    );
  }

  const progress = steps.length > 0 ? ((currentStepIndex + 1) / steps.length) * 100 : 0;
  const currentStep = steps[currentStepIndex];
  const currentInstance = currentStep?.instanceId
    ? instances.find((i) => i.id === currentStep.instanceId)
    : null;
  const currentAsset = currentInstance ? assetById(currentInstance.assetId) : null;

  return (
    <div className="h-full flex flex-col bg-ink-950">
      {/* 顶部控制栏 */}
      <div className="h-12 flex items-center px-3 gap-2 border-b border-ink-700/60">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={clsx(
              "w-2 h-2 rounded-full",
              status === "running" && "bg-accent-success animate-pulse",
              status === "paused" && "bg-accent-warning",
              status === "completed" && "bg-cyan-glow",
              status === "idle" && "bg-text-tertiary",
            )}
          />
          <span className="text-sm font-medium text-text-primary truncate">
            仿真运行 · {currentProject?.name ?? "未命名"}
          </span>
          {currentProject?.gbTag && (
            <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-brand-500/15 text-brand-300 border border-brand-500/30">
              {currentProject.gbTag}
            </span>
          )}
        </div>

        {/* 播放控制 */}
        <div className="flex items-center gap-1 ml-4">
          {status === "running" ? (
            <button onClick={pause} className="w-8 h-8 rounded-md bg-ink-800 hover:bg-ink-700 flex items-center justify-center text-text-primary transition-colors">
              <Pause className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={() => (status === "idle" ? start(steps.length || 6) : resume())}
              className="w-8 h-8 rounded-md bg-accent-success/15 hover:bg-accent-success/25 border border-accent-success/40 flex items-center justify-center text-accent-success transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
            </button>
          )}
          <button onClick={reset} className="w-8 h-8 rounded-md bg-ink-800 hover:bg-ink-700 flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors">
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* 速度切换 */}
          <div className="ml-2 flex bg-ink-900 border border-ink-700 rounded p-0.5">
            {[1, 10, 100].map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s as 1 | 10 | 100)}
                className={clsx(
                  "px-2 py-1 rounded text-[10px] font-mono transition-all flex items-center gap-1",
                  speed === s
                    ? "bg-brand-500/20 text-brand-300"
                    : "text-text-secondary hover:text-text-primary",
                )}
              >
                {s > 1 && <FastForward className="w-2.5 h-2.5" />}
                {s}×
              </button>
            ))}
          </div>
        </div>

        {/* 异常注入 */}
        <div className="relative">
          <button
            onClick={() => setShowAnomalyPanel((o) => !o)}
            className={clsx(
              "px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all border",
              anomalies.length > 0
                ? "bg-accent-warning/15 text-accent-warning border-accent-warning/40"
                : "bg-ink-800 hover:bg-ink-700 text-text-primary border-ink-700",
            )}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            异常注入
            {anomalies.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-accent-warning text-ink-950 text-[9px] font-bold">
                {anomalies.length}
              </span>
            )}
          </button>
          {showAnomalyPanel && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowAnomalyPanel(false)} />
              <div className="absolute left-0 top-full mt-1 w-72 bg-ink-900 border border-ink-700 rounded-md shadow-panel z-20 overflow-hidden">
                <div className="p-2 max-h-72 overflow-y-auto">
                  {anomalyTemplates.map((a) => (
                    <button
                      key={a.type}
                      onClick={() => {
                        injectAnomaly({
                          id: `anom-${Date.now()}`,
                          type: a.type,
                          label: a.label,
                          description: a.description,
                          severity: a.severity,
                        });
                        setShowAnomalyPanel(false);
                      }}
                      className="w-full text-left p-2 rounded hover:bg-ink-800 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-text-primary">{a.label}</span>
                        <span
                          className={clsx(
                            "px-1.5 py-0.5 text-[9px] font-mono rounded",
                            a.severity === "high"
                              ? "bg-accent-danger/15 text-accent-danger"
                              : a.severity === "medium"
                                ? "bg-accent-warning/15 text-accent-warning"
                                : "bg-cyan-glow/15 text-cyan-glow",
                          )}
                        >
                          {a.severity}
                        </span>
                      </div>
                      <div className="text-[10px] text-text-tertiary mt-0.5">{a.description}</div>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* 时间 */}
        <div className="ml-auto flex items-center gap-3">
          <div className="px-2.5 py-1 rounded bg-ink-900 border border-ink-700 text-xs font-mono">
            <span className="text-text-tertiary">耗时</span>{" "}
            <span className="text-cyan-glow">
              {Math.floor(elapsedTime / 60)}m {Math.floor(elapsedTime % 60)}s
            </span>
          </div>
          <button
            onClick={() => {
              generateReport();
            }}
            className="px-3 py-1.5 rounded-md bg-ink-800 hover:bg-ink-700 text-xs font-medium text-text-primary border border-ink-700 flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            导出报告
          </button>
        </div>
      </div>

      {/* 进度条 */}
      <div className="h-1 bg-ink-900 border-b border-ink-700/60 relative">
        <div
          className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-brand-500 via-cyan-glow to-accent-success transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-[10px] font-mono text-text-primary">
            {currentStepIndex + 1} / {steps.length} · {currentStep?.operation ?? ""}
          </div>
        </div>
      </div>

      {/* 主体 */}
      <div className="flex-1 flex min-h-0">
        {/* 3D 执行画面 60% */}
        <div className="flex-1 relative border-r border-ink-700/60">
          <SceneViewport animating={status === "running"} />

          {/* 当前步骤信息 */}
          <div className="absolute top-3 left-3 glass-card px-3 py-2 z-10 pointer-events-none">
            <div className="text-[9px] text-text-tertiary font-mono uppercase">当前步骤</div>
            <div className="text-sm font-display font-bold text-text-primary">
              T{currentStepIndex} · {currentStep?.operation ?? "-"}
            </div>
            {currentAsset && (
              <div className="text-[10px] text-cyan-glow font-mono mt-0.5">
                {currentAsset.name} · {Math.round((currentStep?.duration ?? 0) / 60)}min
              </div>
            )}
          </div>

          {/* 异常提示 */}
          {anomalies.length > 0 && (
            <div className="absolute top-3 right-3 z-10 space-y-1 max-w-[300px]">
              {anomalies.map((a) => (
                <div
                  key={a.id}
                  className="glass-card px-2.5 py-1.5 border-accent-warning/40 flex items-center gap-2"
                >
                  <AlertTriangle className="w-3 h-3 text-accent-warning" />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-text-primary truncate">{a.label}</div>
                    <div className="text-[9px] text-text-tertiary truncate">{a.description}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 完成提示 */}
          {status === "completed" && score && (
            <div className="absolute inset-0 flex items-center justify-center bg-ink-950/70 backdrop-blur-sm z-20">
              <div className="glass-panel rounded-lg p-6 max-w-sm w-full mx-4 text-center">
                <div
                  className={clsx(
                    "w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center",
                    score.grade === "A"
                      ? "bg-accent-success/15"
                      : score.grade === "B"
                        ? "bg-cyan-glow/15"
                        : "bg-accent-warning/15",
                  )}
                >
                  {score.grade === "A" || score.grade === "B" ? (
                    <CheckCircle2 className="w-8 h-8 text-accent-success" />
                  ) : (
                    <XCircle className="w-8 h-8 text-accent-warning" />
                  )}
                </div>
                <div className="text-xs text-text-tertiary font-mono uppercase">仿真完成</div>
                <div className="font-display text-4xl font-bold text-text-primary mt-1">
                  {score.total}
                  <span className="text-base text-text-tertiary ml-1">分</span>
                </div>
                <div className="text-sm text-cyan-glow font-medium mt-1">评级 {score.grade}</div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                  <div className="p-2 rounded bg-ink-900">
                    <div className="text-[9px] text-text-tertiary">合规</div>
                    <div className="font-mono text-accent-success">{score.compliance}</div>
                  </div>
                  <div className="p-2 rounded bg-ink-900">
                    <div className="text-[9px] text-text-tertiary">质控</div>
                    <div className="font-mono text-cyan-glow">{score.qualityControl}</div>
                  </div>
                  <div className="p-2 rounded bg-ink-900">
                    <div className="text-[9px] text-text-tertiary">效率</div>
                    <div className="font-mono text-accent-warning">{score.efficiency}</div>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <button onClick={reset} className="btn-ghost flex-1">
                    重新运行
                  </button>
                  <button
                    onClick={() => navigate("/canvas")}
                    className="btn-primary flex-1"
                  >
                    返回编排
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 数据看板 40% */}
        <div className="w-[40%] min-w-[420px] flex flex-col">
          <DataDashboard
            dataPoints={dataPoints}
            steps={steps}
            currentStepIndex={currentStepIndex}
            anomalies={anomalies}
          />
        </div>
      </div>
    </div>
  );
}

// 数据看板
function DataDashboard({
  dataPoints,
  steps,
  currentStepIndex,
  anomalies,
}: {
  dataPoints: { time: number; value: number; label: string }[];
  steps: any[];
  currentStepIndex: number;
  anomalies: any[];
}) {
  return (
    <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-ink-950">
      {/* 校准曲线 */}
      <div className="glass-card p-3">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="w-3.5 h-3.5 text-cyan-glow" />
          <div className="text-xs font-medium text-text-primary">实时检测数据</div>
          <span className="ml-auto text-[10px] font-mono text-text-tertiary">
            {dataPoints.length} 数据点
          </span>
        </div>
        <div className="h-32 relative">
          {dataPoints.length === 0 ? (
            <div className="h-full flex items-center justify-center text-text-tertiary text-xs">
              等待数据...
            </div>
          ) : (
            <svg className="w-full h-full" viewBox="0 0 400 120">
              {/* 网格 */}
              {[0, 30, 60, 90, 120].map((y) => (
                <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="#1F2740" strokeWidth="0.5" />
              ))}
              {/* 曲线 */}
              <polyline
                points={dataPoints
                  .map((d, i) => {
                    const x = (i / Math.max(dataPoints.length - 1, 1)) * 400;
                    const y = 120 - (d.value / 1) * 100;
                    return `${x},${y}`;
                  })
                  .join(" ")}
                fill="none"
                stroke="#00D4FF"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ filter: "drop-shadow(0 0 4px rgba(0,212,255,0.6))" }}
              />
              {/* 数据点 */}
              {dataPoints.map((d, i) => {
                const x = (i / Math.max(dataPoints.length - 1, 1)) * 400;
                const y = 120 - (d.value / 1) * 100;
                return <circle key={i} cx={x} cy={y} r="2.5" fill="#00D4FF" />;
              })}
              {/* 警戒线 */}
              <line x1="0" y1="30" x2="400" y2="30" stroke="#FF8800" strokeWidth="0.5" strokeDasharray="4,4" />
            </svg>
          )}
        </div>
      </div>

      {/* 样品结果 */}
      <div className="glass-card p-3">
        <div className="flex items-center gap-2 mb-2">
          <Activity className="w-3.5 h-3.5 text-accent-success" />
          <div className="text-xs font-medium text-text-primary">样品结果</div>
        </div>
        <div className="space-y-1">
          {dataPoints.slice(-6).map((d, i) => {
            const isWarn = d.value > 0.7;
            const isFail = d.value > 0.9;
            return (
              <div key={i} className="flex items-center justify-between text-xs p-1.5 rounded bg-ink-900/60">
                <span className="font-mono text-text-secondary">{d.label}</span>
                <span
                  className={clsx(
                    "font-mono font-bold",
                    isFail ? "text-accent-danger" : isWarn ? "text-accent-warning" : "text-accent-success",
                  )}
                >
                  {d.value.toFixed(3)} mg/L
                </span>
                <span className={clsx(isFail || isWarn ? "text-accent-warning" : "text-accent-success")}>
                  {isFail ? "⚠ 偏高" : isWarn ? "⚠ 警戒" : "✓"}
                </span>
              </div>
            );
          })}
          {dataPoints.length === 0 && (
            <div className="text-center py-4 text-text-tertiary text-xs">无样品数据</div>
          )}
        </div>
      </div>

      {/* 步骤进度 */}
      <div className="glass-card p-3">
        <div className="flex items-center gap-2 mb-2">
          <Cpu className="w-3.5 h-3.5 text-brand-400" />
          <div className="text-xs font-medium text-text-primary">流程进度</div>
        </div>
        <div className="space-y-1">
          {steps.map((s, i) => {
            const isCurrent = i === currentStepIndex;
            const isDone = i < currentStepIndex;
            return (
              <div
                key={s.id}
                className={clsx(
                  "flex items-center gap-2 p-1.5 rounded text-xs transition-all",
                  isCurrent ? "bg-brand-500/10 border border-brand-500/30" : "",
                )}
              >
                <div
                  className={clsx(
                    "w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-mono",
                    isDone
                      ? "bg-accent-success/20 text-accent-success"
                      : isCurrent
                        ? "bg-brand-500/30 text-brand-300"
                        : "bg-ink-800 text-text-tertiary",
                  )}
                >
                  {isDone ? "✓" : i}
                </div>
                <span className={clsx("flex-1 truncate", isCurrent ? "text-text-primary" : "text-text-secondary")}>
                  {s.operation}
                </span>
                <span className="font-mono text-[10px] text-text-tertiary">
                  {Math.round(s.duration / 60)}m
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 异常列表 */}
      {anomalies.length > 0 && (
        <div className="glass-card p-3 border-accent-warning/40">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-3.5 h-3.5 text-accent-warning" />
            <div className="text-xs font-medium text-text-primary">
              已注入异常 ({anomalies.length})
            </div>
          </div>
          <div className="space-y-1.5">
            {anomalies.map((a) => (
              <div key={a.id} className="p-2 rounded bg-accent-warning/10 border border-accent-warning/20">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-text-primary">{a.label}</span>
                  <span
                    className={clsx(
                      "px-1 py-0.5 text-[9px] font-mono rounded",
                      a.severity === "high"
                        ? "bg-accent-danger/15 text-accent-danger"
                        : a.severity === "medium"
                          ? "bg-accent-warning/15 text-accent-warning"
                          : "bg-cyan-glow/15 text-cyan-glow",
                    )}
                  >
                    {a.severity}
                  </span>
                </div>
                <div className="text-[10px] text-text-tertiary mt-0.5">{a.description}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 报告概览 */}
      <div className="glass-card p-3">
        <div className="flex items-center gap-2 mb-2">
          <FileText className="w-3.5 h-3.5 text-cyan-glow" />
          <div className="text-xs font-medium text-text-primary">质控报告</div>
        </div>
        <div className="space-y-1 text-xs">
          <div className="flex justify-between p-1.5 rounded bg-ink-900/60">
            <span className="text-text-secondary">校准曲线 r</span>
            <span className="font-mono text-accent-success">0.9992 ✓</span>
          </div>
          <div className="flex justify-between p-1.5 rounded bg-ink-900/60">
            <span className="text-text-secondary">平行样 RSD</span>
            <span className="font-mono text-accent-success">2.3% ✓</span>
          </div>
          <div className="flex justify-between p-1.5 rounded bg-ink-900/60">
            <span className="text-text-secondary">加标回收</span>
            <span
              className={clsx(
                "font-mono",
                anomalies.length > 0 ? "text-accent-warning" : "text-accent-success",
              )}
            >
              {anomalies.length > 0 ? "82% ⚠" : "98% ✓"}
            </span>
          </div>
          <div className="flex justify-between p-1.5 rounded bg-ink-900/60">
            <span className="text-text-secondary">检出限</span>
            <span className="font-mono text-accent-success">0.025 mg/L ✓</span>
          </div>
        </div>
      </div>
    </div>
  );
}
