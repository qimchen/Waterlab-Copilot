import { useNavigate } from "react-router-dom";
import { Target, ChevronRight, CheckCircle2, AlertCircle, Clock, Award } from "lucide-react";
import { ptTests } from "@/data/ptTests";
import { useProjectStore } from "@/stores/projectStore";
import clsx from "clsx";

const difficultyColor = {
  easy: { label: "简单", color: "#00C896", bg: "rgba(0,200,150,0.15)" },
  medium: { label: "中等", color: "#FF8800", bg: "rgba(255,136,0,0.15)" },
  hard: { label: "困难", color: "#FF4D4F", bg: "rgba(255,77,79,0.15)" },
};

const statusColor = {
  not_started: { label: "未开始", color: "#5C6885", bg: "rgba(92,104,133,0.15)" },
  in_progress: { label: "进行中", color: "#00D4FF", bg: "rgba(0,212,255,0.15)" },
  completed: { label: "已完成", color: "#00C896", bg: "rgba(0,200,150,0.15)" },
};

export default function PTCenterPage() {
  const navigate = useNavigate();
  const loadMethodTemplate = useProjectStore((s) => s.loadMethodTemplate);

  const handleStart = (id: string) => {
    // 简化：根据 indicator 加载对应方法模板
    const test = ptTests.find((t) => t.id === id);
    if (!test) return;
    const methodIdMap: Record<string, string> = {
      "pt-001": "m-ammonia-nessler",
      "pt-002": "m-cyanide-fia",
      "pt-003": "m-heavymetals",
      "pt-004": "m-totalphosphorus",
      "pt-005": "m-cyanide-fia",
      "pt-006": "m-cod",
    };
    const methodId = methodIdMap[id] ?? "m-ammonia-nessler";
    loadMethodTemplate(methodId);
    navigate("/sandbox/demo");
  };

  const stats = {
    total: ptTests.length,
    completed: ptTests.filter((t) => t.status === "completed").length,
    satisfactory: ptTests.filter((t) => t.lastResult === "satisfactory").length,
    avgScore: Math.round(
      ptTests.filter((t) => t.lastScore).reduce((a, t) => a + (t.lastScore ?? 0), 0) /
        Math.max(ptTests.filter((t) => t.lastScore).length, 1),
    ),
  };

  return (
    <div className="h-full overflow-y-auto bg-ink-950 p-6">
      <div className="max-w-6xl mx-auto">
        {/* 头部 */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Target className="w-5 h-5 text-accent-warning" />
              <h1 className="font-display text-2xl font-bold text-text-primary">能力验证中心</h1>
            </div>
            <div className="text-sm text-text-tertiary">
              CMA/CNAS 盲样测试预演 · 自动 Z 比分评分 · 根因分析
            </div>
          </div>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { label: "总任务", value: stats.total, color: "#0066FF", icon: Target },
            { label: "已完成", value: stats.completed, color: "#00C896", icon: CheckCircle2 },
            { label: "合格数", value: stats.satisfactory, color: "#00D4FF", icon: Award },
            { label: "平均分", value: stats.avgScore || "-", color: "#FF8800", icon: Clock },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="glass-card p-4">
                <div className="flex items-center justify-between mb-2">
                  <div
                    className="w-9 h-9 rounded-md flex items-center justify-center"
                    style={{ background: `${s.color}22`, border: `1px solid ${s.color}55` }}
                  >
                    <Icon className="w-4 h-4" style={{ color: s.color }} />
                  </div>
                </div>
                <div className="text-[10px] text-text-tertiary font-mono uppercase">{s.label}</div>
                <div className="font-display text-2xl font-bold" style={{ color: s.color }}>
                  {s.value}
                </div>
              </div>
            );
          })}
        </div>

        {/* 任务列表 */}
        <div className="grid grid-cols-2 gap-3">
          {ptTests.map((test) => {
            const diff = difficultyColor[test.difficulty];
            const stat = statusColor[test.status];
            return (
              <div
                key={test.id}
                className="group p-4 rounded-lg bg-ink-900/60 hover:bg-ink-800 border border-ink-700/60 hover:border-brand-500/40 transition-all cursor-pointer"
                onClick={() => handleStart(test.id)}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-text-primary group-hover:text-brand-300 transition-colors">
                      {test.title}
                    </div>
                    <div className="text-[10px] text-text-tertiary font-mono mt-0.5">
                      {test.gbTag} · {test.indicator}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-tertiary group-hover:text-brand-300 group-hover:translate-x-1 transition-all" />
                </div>

                <div className="text-xs text-text-secondary mt-2 mb-3 line-clamp-2 min-h-[32px]">
                  {test.description}
                </div>

                <div className="flex items-center gap-2 text-[10px] font-mono">
                  <span
                    className="px-1.5 py-0.5 rounded"
                    style={{ background: diff.bg, color: diff.color }}
                  >
                    {diff.label}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded"
                    style={{ background: stat.bg, color: stat.color }}
                  >
                    {stat.label}
                  </span>
                  {test.lastScore !== undefined && (
                    <span
                      className={clsx(
                        "ml-auto px-1.5 py-0.5 rounded font-bold",
                        test.lastResult === "satisfactory"
                          ? "bg-accent-success/15 text-accent-success"
                          : "bg-accent-danger/15 text-accent-danger",
                      )}
                    >
                      {test.lastResult === "satisfactory" ? "✓" : "✗"} {test.lastScore}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* 底部说明 */}
        <div className="mt-6 p-4 glass-card border-accent-warning/30">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-accent-warning shrink-0 mt-0.5" />
            <div className="text-xs text-text-secondary leading-relaxed">
              <span className="text-accent-warning font-medium">能力验证说明：</span>
              每个盲样任务基于历史国家级/省级能力验证数据生成。完成预演后将按 Z 比分自动评分（|Z|≤2 满意，2&lt;|Z|≤3 可疑，|Z|&gt;3 不满意），不满意时自动生成根因分析报告，定位到具体步骤。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
