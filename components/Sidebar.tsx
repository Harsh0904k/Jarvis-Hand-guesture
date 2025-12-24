
import React from 'react';
import { VisualTemplate } from '../types';
import { Target, Zap, ShieldAlert, Palette } from 'lucide-react';

interface SidebarProps {
  currentTemplate: VisualTemplate;
  onTemplateChange: (t: VisualTemplate) => void;
  currentColor: string;
  onColorChange: (c: string) => void;
  telemetry: {
    fingerCount: number;
    handCount: number;
    confidence: number;
  };
}

const templates = [
  { id: VisualTemplate.CORE, label: 'FINGER MAPPING', icon: Target },
  { id: VisualTemplate.AIR_PAINTING, label: 'AIR PAINTING', icon: Palette },
];

const Sidebar: React.FC<SidebarProps> = ({ 
  currentTemplate, 
  onTemplateChange, 
  currentColor, 
  onColorChange,
  telemetry
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <Zap className="w-3 h-3 text-[#00f2ff]" />
        <h3 className="text-[10px] font-black text-[#00f2ff] uppercase tracking-[0.4em]">Sub-Systems</h3>
      </div>
      
      <div className="flex flex-col gap-1">
        {templates.map((t) => (
          <button
            key={t.id}
            onClick={() => onTemplateChange(t.id)}
            className={`flex items-center justify-between w-full px-4 py-4 transition-all duration-500 group relative overflow-hidden ${
              currentTemplate === t.id 
                ? 'bg-[#00f2ff]/10 border-l-4 border-l-[#00f2ff]' 
                : 'bg-white/5 hover:bg-white/10 border-l-4 border-l-transparent'
            }`}
          >
            <div className="flex items-center gap-4 z-10">
              <t.icon className={`w-4 h-4 transition-colors ${currentTemplate === t.id ? 'text-[#00f2ff]' : 'text-white'}`} />
              <span className={`text-[10px] font-bold tracking-[0.2em] uppercase font-mono ${currentTemplate === t.id ? 'text-white' : 'text-white/30'}`}>
                {t.label}
              </span>
            </div>
            {currentTemplate === t.id && (
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-end gap-[2px] h-4">
                <div className="w-[2px] bg-[#00f2ff] animate-pulse h-full" />
                <div className="w-[2px] bg-[#00f2ff] animate-pulse h-1/2 delay-75" />
                <div className="w-[2px] bg-[#00f2ff] animate-pulse h-3/4 delay-150" />
              </div>
            )}
          </button>
        ))}
      </div>

      <div className="pt-6">
        <div className="flex items-center gap-3 mb-4">
          <ShieldAlert className="w-3 h-3 text-[#00f2ff]/40" />
          <h3 className="text-[10px] font-black text-[#00f2ff]/40 uppercase tracking-[0.4em]">Chromatics</h3>
        </div>
        <div className="grid grid-cols-4 gap-2 px-2">
          {['#00f2ff', '#ff3e3e', '#00ff88', '#ffd000'].map((c) => (
            <button
              key={c}
              onClick={() => onColorChange(c)}
              className={`aspect-square border transition-all duration-300 ${
                currentColor === c ? 'border-white scale-110' : 'border-white/10 opacity-40'
              }`}
              style={{ backgroundColor: c, boxShadow: currentColor === c ? `0 0 15px ${c}66` : 'none' }}
            />
          ))}
        </div>
      </div>
      
      <div className="mt-12 bg-[#00f2ff]/5 p-4 border border-[#00f2ff]/10">
        <h4 className="text-[10px] font-black text-[#00f2ff] mb-3 uppercase tracking-[0.2em]">Live Telemetry</h4>
        <div className="space-y-3">
          <div className="flex flex-col gap-1">
            <span className="text-[8px] text-[#00f2ff]/40 uppercase">Hands Detected</span>
            <span className="text-lg font-black text-white">{telemetry.handCount}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[8px] text-[#00f2ff]/40 uppercase">Active Fingers</span>
            <span className="text-lg font-black text-white">{telemetry.fingerCount}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[8px] text-[#00f2ff]/40 uppercase">Sync Confidence</span>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#00f2ff] transition-all duration-300" 
                  style={{ width: `${telemetry.confidence * 100}%` }}
                />
              </div>
              <span className="text-[10px] font-bold text-[#00f2ff]">{(telemetry.confidence * 100).toFixed(1)}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
