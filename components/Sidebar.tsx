import React from 'react';
import { AppMode } from '../types';
import { MODE_CONFIGS } from '../constants';
import { Zap, Info } from 'lucide-react';
import * as Icons from 'lucide-react';

interface SidebarProps {
  currentMode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentMode, onModeChange }) => {
  return (
    <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-full hidden md:flex">
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-900/20">
          <Zap className="text-white" fill="currentColor" size={24} />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">Volt-Mind</h1>
          <span className="text-xs text-cyan-400 font-mono uppercase tracking-wider">v3.0 Deep Think</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
        <div className="px-3 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Operational Modes
        </div>
        
        {Object.entries(MODE_CONFIGS).map(([key, config]) => {
          const modeKey = key as AppMode;
          const isActive = currentMode === modeKey;
          // Dynamic icon rendering
          const IconComponent = (Icons as any)[config.icon] || Icons.HelpCircle;

          return (
            <button
              key={key}
              onClick={() => onModeChange(modeKey)}
              className={`w-full text-left px-3 py-3 rounded-lg flex items-center gap-3 transition-all duration-200 border ${
                isActive
                  ? 'bg-slate-800 border-blue-500/50 text-white shadow-md'
                  : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              <IconComponent 
                size={20} 
                className={isActive ? config.color : 'text-slate-500'} 
              />
              <div>
                <div className={`text-sm font-medium ${isActive ? 'text-white' : ''}`}>
                  {config.name}
                </div>
                <div className="text-[10px] opacity-70 leading-tight mt-0.5">
                  {config.description}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-950/50 rounded-lg p-3 border border-slate-800 text-xs text-slate-400">
          <div className="flex gap-2 mb-2 text-blue-400 font-semibold">
            <Info size={14} />
            <span>Active Model</span>
          </div>
          <div className="font-mono">{MODE_CONFIGS[currentMode].model}</div>
          {currentMode === AppMode.DEEP_THINK && (
            <div className="mt-1 text-purple-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse"></span>
              High Reasoning Budget
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
