import { GraduationCap, PlayCircle, Clock, Award, BookOpen, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

const courses = [
  {
    id: "c1",
    title: "GB/T 5750.5 氰化物流动注射法",
    duration: "2.5 h",
    chapters: 8,
    progress: 100,
    level: "中级",
    color: "#9333EA",
  },
  {
    id: "c2",
    title: "GB/T 5750.5 氨氮纳氏试剂法",
    duration: "1.5 h",
    chapters: 6,
    progress: 60,
    level: "初级",
    color: "#0066FF",
  },
  {
    id: "c3",
    title: "GB/T 5750.7 总磷钼酸铵法",
    duration: "2 h",
    chapters: 7,
    progress: 30,
    level: "中级",
    color: "#0E7490",
  },
  {
    id: "c4",
    title: "GB/T 5750.6 重金属ICP-MS法",
    duration: "3 h",
    chapters: 6,
    progress: 0,
    level: "高级",
    color: "#DC2626",
  },
  {
    id: "c5",
    title: "GB/T 5750.7 COD重铬酸钾法",
    duration: "2 h",
    chapters: 6,
    progress: 0,
    level: "中级",
    color: "#16A34A",
  },
  {
    id: "c6",
    title: "CMA/CNAS 能力验证应对策略",
    duration: "1 h",
    chapters: 4,
    progress: 0,
    level: "通用",
    color: "#FF8800",
  },
];

const capabilities = [
  { label: "方法掌握", value: 78, color: "#0066FF" },
  { label: "设备操作", value: 92, color: "#00D4FF" },
  { label: "质控意识", value: 65, color: "#00C896" },
  { label: "异常处理", value: 48, color: "#FF8800" },
  { label: "数据合规", value: 85, color: "#9333EA" },
];

export default function AcademyPage() {
  return (
    <div className="h-full overflow-y-auto bg-ink-950 p-6">
      <div className="max-w-6xl mx-auto">
        {/* 头部 */}
        <div className="flex items-center gap-2 mb-6">
          <GraduationCap className="w-5 h-5 text-accent-success" />
          <h1 className="font-display text-2xl font-bold text-text-primary">培训中心</h1>
        </div>

        {/* 顶部统计 + 雷达 */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {/* 学时档案 */}
          <div className="col-span-2 glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Award className="w-4 h-4 text-cyan-glow" />
              <div className="text-sm font-medium text-text-primary">CMA/CNAS 学时档案</div>
              <span className="ml-auto text-[10px] font-mono text-text-tertiary">2026 年度</span>
            </div>
            <div className="flex items-end gap-6">
              <div>
                <div className="text-[10px] text-text-tertiary font-mono">已完成学时</div>
                <div className="font-display text-4xl font-bold text-cyan-glow">
                  24<span className="text-base text-text-tertiary ml-1">/ 30 h</span>
                </div>
                <div className="text-[10px] text-accent-success mt-1">还需 6h 即可完成年度要求</div>
              </div>
              <div className="flex-1">
                <div className="h-2 rounded-full bg-ink-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brand-500 via-cyan-glow to-accent-success transition-all"
                    style={{ width: "80%" }}
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono text-text-tertiary">
                  <span>0h</span>
                  <span>15h</span>
                  <span className="text-cyan-glow">24h ✓</span>
                  <span>30h</span>
                </div>
              </div>
            </div>
          </div>

          {/* 能力雷达（简化版条形） */}
          <div className="glass-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-3.5 h-3.5 text-accent-success" />
              <div className="text-xs font-medium text-text-primary">能力画像</div>
            </div>
            <div className="space-y-2">
              {capabilities.map((c) => (
                <div key={c.label}>
                  <div className="flex items-center justify-between text-[10px] mb-1">
                    <span className="text-text-secondary">{c.label}</span>
                    <span className="font-mono text-text-tertiary">{c.value}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-ink-800 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${c.value}%` }}
                      transition={{ duration: 0.6 }}
                      className="h-full rounded-full"
                      style={{ background: c.color, boxShadow: `0 0 6px ${c.color}` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 课程列表 */}
        <div className="flex items-center gap-2 mb-3">
          <BookOpen className="w-4 h-4 text-cyan-glow" />
          <h2 className="font-display text-lg font-bold text-text-primary">国标方法课程</h2>
          <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-ink-800 text-text-secondary">
            {courses.length} 门
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {courses.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="group p-4 rounded-lg bg-ink-900/60 hover:bg-ink-800 border border-ink-700/60 hover:border-brand-500/40 transition-all cursor-pointer"
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-12 h-12 rounded-md flex items-center justify-center shrink-0 relative overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${c.color}33, ${c.color}11)`,
                    border: `1px solid ${c.color}55`,
                  }}
                >
                  <PlayCircle className="w-5 h-5" style={{ color: c.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-text-primary group-hover:text-brand-300 transition-colors line-clamp-1">
                    {c.title}
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-[10px] font-mono text-text-tertiary">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {c.duration}
                    </span>
                    <span>{c.chapters} 章节</span>
                    <span
                      className="px-1.5 py-0.5 rounded"
                      style={{ background: `${c.color}22`, color: c.color }}
                    >
                      {c.level}
                    </span>
                  </div>

                  {/* 进度条 */}
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-1 rounded-full bg-ink-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${c.progress}%`, background: c.color }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-text-tertiary">{c.progress}%</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* 底部 */}
        <div className="mt-6 p-4 glass-card">
          <div className="flex items-start gap-3">
            <Award className="w-4 h-4 text-cyan-glow shrink-0 mt-0.5" />
            <div className="text-xs text-text-secondary leading-relaxed">
              <span className="text-cyan-glow font-medium">持证要求：</span>
              检验检测机构资质认定（CMA）要求技术人员每年度完成不少于 30 学时的持续培训，其中含国标方法变更相关学时不少于 6h。本平台学时记录可对接中国认证认可协会培训系统。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
