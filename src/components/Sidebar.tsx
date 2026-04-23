import React from 'react';
import React from 'react';
import { Moon, Sun, Sparkles, PenTool } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { cn } from '../lib/utils';

export default function Sidebar() {
  const { 
    activeTab, setActiveTab, 
    isDarkMode, toggleDarkMode
  } = useAppContext();

  const navItems = [
    { id: 'lab', label: 'مساعد الباوربوينت التفاعلي', icon: Sparkles },
    { id: 'polisher', label: 'المحرر الأكاديمي', icon: PenTool },
  ];

  return (
    <div className="w-64 h-screen bg-white dark:bg-[#0F172A] border-l border-slate-200 dark:border-[#334155] flex flex-col transition-colors z-10 shrink-0">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          MOSAND <span className="text-[#10B981]">AI</span>
        </h1>
        <p className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 inline-block mt-3 tracking-widest uppercase">
          V2.4 PPT CO-PILOT
        </p>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
              activeTab === item.id 
                ? "bg-slate-100 dark:bg-[#1E293B] text-[#10B981] border border-slate-200 dark:border-[#334155] shadow-sm" 
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#1E293B]/50 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent"
            )}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-[#334155]/50">
        <div className="text-xs text-slate-500 mb-3 px-2">وضع العرض</div>
        <button
          onClick={toggleDarkMode}
          className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1E293B] hover:text-slate-900 dark:hover:text-slate-200 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-[#334155]"
        >
          <span className="flex items-center gap-3">
             {isDarkMode ? <Sun className="w-5 h-5 flex-shrink-0" /> : <Moon className="w-5 h-5 flex-shrink-0" />}
             {isDarkMode ? 'الوضع الفاتح' : 'الوضع الداكن'}
          </span>
          <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${isDarkMode ? 'bg-[#334155]' : 'bg-[#10B981]'}`}>
             <div className={`w-3 h-3 rounded-full bg-white transition-transform ${isDarkMode ? 'translate-x-4' : 'translate-x-0'}`}></div>
          </div>
        </button>
      </div>
    </div>
  );
}
