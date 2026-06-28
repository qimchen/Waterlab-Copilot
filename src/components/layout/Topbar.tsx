import { Search, Bell, Settings, ChevronDown, HelpCircle } from "lucide-react";

export default function Topbar() {
  return (
    <header className="h-14 flex items-center px-6 bg-ink-950/70 backdrop-blur-xl border-b border-ink-700/60 relative z-10">
      {/* Search */}
      <div className="flex-1 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
          <input
            type="text"
            placeholder="搜索方法、设备、项目... (Ctrl+K)"
            className="w-full pl-9 pr-3 py-2 bg-ink-900/60 border border-ink-700 rounded-md text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-brand-500/50 focus:shadow-glow transition-all"
          />
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-1 ml-auto">
        <button className="w-9 h-9 flex items-center justify-center rounded-md text-text-secondary hover:text-text-primary hover:bg-ink-800 transition-colors">
          <HelpCircle className="w-4 h-4" />
        </button>
        <button className="relative w-9 h-9 flex items-center justify-center rounded-md text-text-secondary hover:text-text-primary hover:bg-ink-800 transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-accent-danger shadow-glow-warning" />
        </button>
        <button className="w-9 h-9 flex items-center justify-center rounded-md text-text-secondary hover:text-text-primary hover:bg-ink-800 transition-colors">
          <Settings className="w-4 h-4" />
        </button>

        <div className="w-px h-6 bg-ink-700 mx-2" />

        <button className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-md hover:bg-ink-800 transition-colors">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-400 to-cyan-glow flex items-center justify-center text-xs font-bold text-white">
            JL
          </div>
          <div className="text-left">
            <div className="text-xs font-medium text-text-primary leading-tight">王检验</div>
            <div className="text-[10px] text-text-tertiary font-mono leading-tight">省级疾控 · 检验员</div>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-text-tertiary" />
        </button>
      </div>
    </header>
  );
}
