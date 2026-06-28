import { useNavigate } from "react-router-dom";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Float, Sparkles, Environment } from "@react-three/drei";
import { motion } from "framer-motion";
import {
  Plus,
  FileText,
  Target,
  GraduationCap,
  ArrowRight,
  Activity,
  Boxes,
  PenTool,
  TrendingUp,
} from "lucide-react";
import { useProjectStore } from "@/stores/projectStore";
import { useSimulationStore } from "@/stores/simulationStore";
import clsx from "clsx";

// 首页3D背景：旋转的抽象几何
function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 50 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.3} />
      <pointLight position={[5, 5, 5]} intensity={0.6} color="#00D4FF" />
      <pointLight position={[-5, 3, -5]} intensity={0.4} color="#0066FF" />
      <Environment preset="city" />

      <Float speed={1.5} rotationIntensity={0.4} floatIntensity={0.6}>
        {/* 中心核心 */}
        <mesh>
          <icosahedronGeometry args={[1.2, 0]} />
          <meshStandardMaterial
            color="#0066FF"
            metalness={0.7}
            roughness={0.2}
            emissive="#0066FF"
            emissiveIntensity={0.3}
            wireframe
          />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial
            color="#00D4FF"
            metalness={0.9}
            roughness={0.1}
            transparent
            opacity={0.15}
          />
        </mesh>
      </Float>

      <Float speed={1} rotationIntensity={0.3} floatIntensity={0.8}>
        <mesh position={[-2.5, 1, -1]}>
          <octahedronGeometry args={[0.3]} />
          <meshStandardMaterial color="#00C896" emissive="#00C896" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[2.5, -1, -1]}>
          <tetrahedronGeometry args={[0.35]} />
          <meshStandardMaterial color="#FF8800" emissive="#FF8800" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[2, 1.5, -2]}>
          <dodecahedronGeometry args={[0.2]} />
          <meshStandardMaterial color="#9333EA" emissive="#9333EA" emissiveIntensity={0.5} />
        </mesh>
      </Float>

      <Sparkles count={60} scale={8} size={2} speed={0.4} color="#00D4FF" opacity={0.6} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.5}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 1.8}
      />
    </Canvas>
  );
}

const quickActions = [
  {
    title: "新建编排",
    desc: "从空白画布开始编排实验",
    icon: Plus,
    color: "#0066FF",
    to: "/canvas",
  },
  {
    title: "加载国标模板",
    desc: "一键加载 GB/T 5750 方法",
    icon: FileText,
    color: "#9333EA",
    to: "/canvas",
  },
  {
    title: "能力验证预演",
    desc: "CMA/CNAS 盲样测试沙箱",
    icon: Target,
    color: "#FF8800",
    to: "/pt",
  },
  {
    title: "进入培训",
    desc: "学时记录 · 持证考核",
    icon: GraduationCap,
    color: "#00C896",
    to: "/academy",
  },
];

const statusBadges = {
  draft: { label: "草稿", color: "#5C6885", bg: "rgba(92,104,133,0.15)" },
  ready: { label: "待运行", color: "#00D4FF", bg: "rgba(0,212,255,0.15)" },
  completed: { label: "已完成", color: "#00C896", bg: "rgba(0,200,150,0.15)" },
} as const;

export default function HomePage() {
  const navigate = useNavigate();
  const projects = useProjectStore((s) => s.projects);
  const loadProject = useProjectStore((s) => s.loadProject);
  const anomalies = useSimulationStore((s) => s.anomalies.length);

  const handleOpenProject = (id: string) => {
    loadProject(id);
    navigate("/canvas");
  };

  return (
    <div className="h-full overflow-y-auto bg-ink-950">
      {/* Hero 区 */}
      <div className="relative h-[420px] overflow-hidden border-b border-ink-700/60">
        {/* 3D 背景 */}
        <div className="absolute inset-0">
          <HeroScene />
        </div>
        {/* 渐变遮罩 */}
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-transparent" />

        {/* 内容 */}
        <div className="relative h-full max-w-7xl mx-auto px-8 flex items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="px-2 py-0.5 rounded-full bg-brand-500/20 border border-brand-500/40 text-brand-300 text-[10px] font-mono">
                v0.1 · MVP
              </div>
              <div className="px-2 py-0.5 rounded-full bg-accent-success/15 border border-accent-success/30 text-accent-success text-[10px] font-mono">
                GB/T 5750-2023
              </div>
            </div>
            <h1 className="font-display text-5xl font-bold tracking-tight leading-tight">
              <span className="text-text-primary">水质检验无人检测</span>
              <br />
              <span className="bg-gradient-to-r from-brand-400 via-cyan-glow to-accent-success bg-clip-text text-transparent">
                编排沙箱
              </span>
            </h1>
            <p className="mt-4 text-text-secondary text-base leading-relaxed max-w-xl">
              3D 可视化编排仪器、零部件与实验步骤，国标方法从"纸面 SOP"变成"可运行的数字孪生流程"。
              覆盖 GB/T 5750-2023 全量方法，赋能检验检疫机构方法学习、人员培训与能力验证预演。
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                onClick={() => navigate("/canvas")}
                className="px-5 py-2.5 rounded-md bg-brand-500 hover:bg-brand-400 text-white text-sm font-medium shadow-glow hover:shadow-glow-cyan transition-all flex items-center gap-2"
              >
                <PenTool className="w-4 h-4" />
                开始编排
              </button>
              <button
                onClick={() => navigate("/assets")}
                className="px-5 py-2.5 rounded-md bg-ink-800 hover:bg-ink-700 text-text-primary text-sm font-medium border border-ink-700 transition-colors flex items-center gap-2"
              >
                <Boxes className="w-4 h-4" />
                浏览资产库
              </button>
            </div>
          </motion.div>
        </div>

        {/* 统计数据条 */}
        <div className="absolute bottom-0 left-0 right-0 px-8 pb-4">
          <div className="max-w-7xl mx-auto grid grid-cols-4 gap-4">
            {[
              { label: "支持国标方法", value: "10+", suffix: "项", color: "#00D4FF" },
              { label: "3D 设备模型", value: "5", suffix: "台", color: "#00C896" },
              { label: "可编排零部件", value: "13", suffix: "种", color: "#9333EA" },
              { label: "异常场景库", value: "5", suffix: "种", color: "#FF8800" },
            ].map((s) => (
              <div key={s.label} className="glass-card px-4 py-2.5">
                <div className="text-[10px] text-text-tertiary font-mono uppercase">{s.label}</div>
                <div className="font-display font-bold text-xl" style={{ color: s.color }}>
                  {s.value}
                  <span className="text-xs ml-1 text-text-tertiary">{s.suffix}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 快捷入口 */}
      <div className="max-w-7xl mx-auto px-8 py-8">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-4 h-4 text-cyan-glow" />
          <h2 className="font-display text-lg font-bold text-text-primary">快捷入口</h2>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {quickActions.map((a, i) => {
            const Icon = a.icon;
            return (
              <motion.button
                key={a.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => navigate(a.to)}
                className="group p-4 rounded-lg bg-ink-900/60 hover:bg-ink-800 border border-ink-700/60 hover:border-brand-500/40 transition-all text-left relative overflow-hidden"
              >
                <div
                  className="absolute -right-8 -top-8 w-24 h-24 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity"
                  style={{ background: a.color }}
                />
                <div
                  className="w-9 h-9 rounded-md flex items-center justify-center mb-3"
                  style={{
                    background: `${a.color}22`,
                    border: `1px solid ${a.color}55`,
                  }}
                >
                  <Icon className="w-4 h-4" style={{ color: a.color }} />
                </div>
                <div className="text-sm font-medium text-text-primary mb-1">{a.title}</div>
                <div className="text-xs text-text-tertiary">{a.desc}</div>
                <ArrowRight className="w-3.5 h-3.5 text-text-tertiary group-hover:text-brand-300 group-hover:translate-x-1 transition-all mt-2" />
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* 我的项目 */}
      <div className="max-w-7xl mx-auto px-8 pb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-glow" />
            <h2 className="font-display text-lg font-bold text-text-primary">我的项目</h2>
            <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-ink-800 text-text-secondary">
              {projects.length}
            </span>
          </div>
          <button
            onClick={() => navigate("/canvas")}
            className="text-xs text-text-secondary hover:text-brand-300 transition-colors flex items-center gap-1"
          >
            查看全部 <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {projects.map((p, i) => {
            const badge = statusBadges[p.status];
            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => handleOpenProject(p.id)}
                className="group p-4 rounded-lg bg-ink-900/60 hover:bg-ink-800 border border-ink-700/60 hover:border-brand-500/40 transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between mb-3">
                  <div
                    className="w-12 h-12 rounded-md flex items-center justify-center relative overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${p.thumbColor}33, ${p.thumbColor}11)`,
                      border: `1px solid ${p.thumbColor}55`,
                    }}
                  >
                    <div
                      className="w-6 h-6 rounded-sm"
                      style={{ background: p.thumbColor, boxShadow: `0 0 12px ${p.thumbColor}` }}
                    />
                  </div>
                  <span
                    className="px-1.5 py-0.5 text-[10px] font-mono rounded"
                    style={{ background: badge.bg, color: badge.color }}
                  >
                    {badge.label}
                  </span>
                </div>

                <div className="text-sm font-medium text-text-primary truncate group-hover:text-brand-300 transition-colors">
                  {p.name}
                </div>
                <div className="text-xs text-text-secondary mt-1 line-clamp-2 min-h-[32px]">
                  {p.description}
                </div>

                <div className="mt-3 pt-3 border-t border-ink-700/60 flex items-center justify-between text-[10px] font-mono">
                  <span className="text-text-tertiary">{p.methodLabel}</span>
                  <span className="text-brand-300">{p.gbTag}</span>
                </div>

                <div className="mt-2 flex items-center gap-3 text-[10px] font-mono text-text-tertiary">
                  <span>
                    <span className="text-cyan-glow font-bold">{p.deviceCount}</span> 设备
                  </span>
                  <span>
                    <span className="text-cyan-glow font-bold">{p.stepCount}</span> 步骤
                  </span>
                  <span className="ml-auto">{p.updatedAt}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* 底部 */}
      <div className="border-t border-ink-700/60 px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-[10px] font-mono text-text-tertiary">
          <div>© 2026 HydroSim Lab · 卫生检验检疫水质检验无人检测编排沙箱</div>
          <div className="flex items-center gap-3">
            <span>当前异常注入数: {anomalies}</span>
            <span>·</span>
            <span className="text-accent-success">系统正常</span>
          </div>
        </div>
      </div>
    </div>
  );
}
