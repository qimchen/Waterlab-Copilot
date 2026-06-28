import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Boxes,
  PenTool,
  PlayCircle,
  Target,
  GraduationCap,
  ChevronLeft,
  Activity,
} from "lucide-react";
import { useUIStore } from "@/stores/uiStore";
import clsx from "clsx";

const navItems = [
  { to: "/workspace", label: "工作台", icon: LayoutDashboard },
  { to: "/assets", label: "3D 资产库", icon: Boxes },
  { to: "/canvas", label: "编排画布", icon: PenTool },
  { to: "/sandbox", label: "仿真沙箱", icon: PlayCircle },
  { to: "/pt", label: "能力验证", icon: Target },
  { to: "/academy", label: "培训中心", icon: GraduationCap },
];

export default function Sidebar() {
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const toggle = useUIStore((s) => s.toggleSidebar);
  const location = useLocation();

  return (
    <aside
      className={clsx(
        "flex flex-col bg-ink-950 border-r border-ink-700/60 transition-all duration-300 relative z-20",
        collapsed ? "w-[68px]" : "w-[220px]",
      )}
    >
      {/* Logo */}
      <div className="h-14 flex items-center px-4 border-b border-ink-700/60">
        <div className="w-9 h-9 rounded-md bg-gradient-to-br from-brand-500 to-cyan-glow flex items-center justify-center shadow-glow shrink-0">
          <Activity className="w-5 h-5 text-white" strokeWidth={2.5} />
        </div>
        {!collapsed && (
          <div className="ml-3 overflow-hidden">
            <div className="font-display font-bold text-base text-text-primary leading-tight tracking-tight">
              HydroSim Lab
            </div>
            <div className="text-[10px] text-text-tertiary font-mono leading-tight">
              v0.1 · 水质检测编排沙箱
            </div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            location.pathname === item.to ||
            (item.to !== "/workspace" && location.pathname.startsWith(item.to));
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={clsx(
                "flex items-center px-3 py-2.5 rounded-md text-sm transition-all duration-200 group relative",
                active
                  ? "bg-brand-500/15 text-brand-300 shadow-glow"
                  : "text-text-secondary hover:bg-ink-800 hover:text-text-primary",
              )}
              title={collapsed ? item.label : undefined}
            >
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-brand-400 rounded-r" />
              )}
              <Icon
                className={clsx("w-4 h-4 shrink-0", active && "drop-shadow-[0_0_6px_rgba(0,212,255,0.6)]")}
                strokeWidth={active ? 2.2 : 1.8}
              />
              {!collapsed && <span className="ml-3 font-medium">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-ink-700/60">
        {!collapsed ? (
          <div className="glass-card p-2.5">
            <div className="text-[10px] text-text-tertiary font-mono mb-1">CMA/CNAS 学时</div>
            <div className="text-base font-display font-bold text-cyan-glow">24 / 30 h</div>
            <div className="mt-1.5 h-1 rounded-full bg-ink-700 overflow-hidden">
              <div className="h-full w-[80%] bg-gradient-to-r from-brand-500 to-cyan-glow" />
            </div>
          </div>
        ) : null}
      </div>

      {/* Collapse Button */}
      <button
        onClick={toggle}
        className="absolute -right-3 top-16 w-6 h-6 rounded-full bg-ink-800 border border-ink-700 flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-ink-700 transition-colors"
      >
        <ChevronLeft className={clsx("w-3.5 h-3.5 transition-transform", collapsed && "rotate-180")} />
      </button>
    </aside>
  );
}
