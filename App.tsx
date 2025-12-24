
import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { HandTrackingData, VisualTemplate } from './types';
import Visualizer from './components/Visualizer';
import HandTracker from './components/HandTracker';
import Sidebar from './components/Sidebar';
import AirCanvas, { AirCanvasRef } from './components/AirCanvas';
import { Shield, Activity, Trash2 } from 'lucide-react';

const App: React.FC = () => {
  const [handData, setHandData] = useState<HandTrackingData>({ hands: [] });
  const [template, setTemplate] = useState<VisualTemplate>(VisualTemplate.CORE);
  const [color, setColor] = useState<string>('#00f2ff');
  const [timestamp, setTimestamp] = useState(new Date().toLocaleTimeString());
  const airCanvasRef = useRef<AirCanvasRef>(null);

  useEffect(() => {
    const timer = setInterval(() => setTimestamp(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleUpdate = useCallback((data: HandTrackingData) => {
    setHandData(data);
  }, []);

  // Calculate real-time metrics
  const telemetry = useMemo(() => {
    let totalFingers = 0;
    let avgConfidence = 0;
    
    handData.hands.forEach(hand => {
      avgConfidence += hand.score;
      
      const isRightHand = hand.label === 'Right';
      if (isRightHand) {
        if (hand.points[4].x < hand.points[3].x) totalFingers++;
      } else {
        if (hand.points[4].x > hand.points[3].x) totalFingers++;
      }

      if (hand.points[8].y < hand.points[6].y) totalFingers++;
      if (hand.points[12].y < hand.points[10].y) totalFingers++;
      if (hand.points[16].y < hand.points[14].y) totalFingers++;
      if (hand.points[20].y < hand.points[18].y) totalFingers++;
    });

    return {
      fingerCount: totalFingers,
      handCount: handData.hands.length,
      confidence: handData.hands.length > 0 ? (avgConfidence / handData.hands.length) : 0
    };
  }, [handData]);

  const clearCanvas = () => {
    airCanvasRef.current?.clear();
  };

  return (
    <div className="relative w-screen h-screen bg-[#00080f] overflow-hidden select-none font-mono">
      {/* Background HUD elements */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0 flex items-center justify-center">
           <div className="w-[80vh] h-[80vh] border border-[#00f2ff] rounded-full animate-pulse" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
           <div className="w-[60vh] h-[60vh] border border-[#00f2ff]/50 rounded-full border-dashed animate-spin-slow" />
        </div>
      </div>

      {/* 3D Visualizer Layer */}
      <div className={`absolute inset-0 z-0 transition-opacity duration-700 ${template === VisualTemplate.AIR_PAINTING ? 'opacity-30' : 'opacity-100'}`}>
        <Visualizer data={handData} color={color} />
      </div>

      {/* 2D Air Painting Layer */}
      <AirCanvas 
        ref={airCanvasRef}
        data={handData} 
        color={color} 
        isActive={template === VisualTemplate.AIR_PAINTING} 
      />

      <HandTracker onUpdate={handleUpdate} />

      {/* Control Sidebar - Left Side */}
      <div className="absolute left-8 top-1/2 -translate-y-1/2 w-72 z-30 pointer-events-auto">
        <Sidebar 
          currentTemplate={template}
          onTemplateChange={setTemplate}
          currentColor={color}
          onColorChange={setColor}
          telemetry={telemetry}
        />
      </div>

      {/* JARVIS HUD LAYERS */}
      <div className="absolute top-0 left-0 right-0 p-8 flex justify-between items-start z-10 pointer-events-none">
        <div className="flex gap-4 items-center">
          <div className="p-4 glass border-l-4 border-l-[#00f2ff]">
            <Shield className="w-8 h-8 text-[#00f2ff]" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#00f2ff] tracking-[0.2em] uppercase">Tactical Hand Link</h1>
            <div className="text-[10px] text-[#00f2ff]/60 tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 bg-[#00f2ff] rounded-full animate-pulse" />
              NEURAL_OS_v4.2 // {timestamp}
            </div>
          </div>
        </div>

        <div className="text-right flex flex-col items-end gap-2">
           <div className="glass px-6 py-2 text-xs font-bold text-[#00f2ff] tracking-[0.3em] uppercase">
             Sync: {handData.hands.length > 0 ? 'Optimal' : 'Offline'}
           </div>
           <div className="flex gap-2 h-12 items-end">
             {[0.2, 0.5, 0.8, 0.4, 0.9].map((h, i) => (
               <div key={i} className="w-1 bg-[#00f2ff]/40" style={{ height: `${h * 100}%` }} />
             ))}
           </div>
        </div>
      </div>

      {/* Action Buttons (Painting Mode) */}
      {template === VisualTemplate.AIR_PAINTING && (
        <div className="absolute top-32 right-8 flex flex-col gap-4 z-40 pointer-events-auto">
          <button 
            onClick={clearCanvas}
            className="group flex flex-col items-center gap-2 bg-[#ff3e3e]/10 hover:bg-[#ff3e3e]/20 border border-[#ff3e3e]/30 p-4 transition-all duration-300"
          >
            <Trash2 className="w-6 h-6 text-[#ff3e3e]" />
            <span className="text-[8px] font-bold text-[#ff3e3e] uppercase tracking-widest">Wipe Canvas</span>
          </button>
          
          <div className="glass p-3 border-r-4 border-r-[#00f2ff] text-center">
            <p className="text-[7px] text-[#00f2ff]/60 uppercase leading-tight">
              Instruction:<br/>Point index to draw<br/>Fist to stop
            </p>
          </div>
        </div>
      )}

      {/* Telemetry sidebar */}
      <div className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col gap-4 pointer-events-none">
        {handData.hands.map((hand, i) => (
          <div key={i} className="glass p-4 border-r-4 border-r-[#00f2ff] w-48 transition-all animate-in fade-in slide-in-from-right-4">
            <h4 className="text-[10px] font-bold text-[#00f2ff]/40 mb-2 uppercase tracking-tighter">Hand_{i} Data</h4>
            <div className="space-y-2 text-[9px] text-[#00f2ff]">
              <div className="flex justify-between"><span>LABEL:</span> <span className="text-white">{hand.label}</span></div>
              <div className="flex justify-between"><span>SYNC:</span> <span className="text-white">{(hand.score * 100).toFixed(1)}%</span></div>
              <div className="flex justify-between"><span>X:</span> <span className="text-white">{hand.points[0].x.toFixed(2)}</span></div>
              <div className="flex justify-between"><span>Y:</span> <span className="text-white">{hand.points[0].y.toFixed(2)}</span></div>
            </div>
          </div>
        ))}
      </div>

      <div className="absolute bottom-8 left-8 flex flex-col gap-2 z-10 pointer-events-none">
        <div className="flex items-center gap-4 text-[#00f2ff]/40">
           <Activity className="w-4 h-4 animate-pulse" />
           <span className="text-[9px] uppercase tracking-widest font-bold">Neural Engine Operational</span>
        </div>
        <div className="w-64 h-[2px] bg-gradient-to-r from-[#00f2ff] to-transparent" />
      </div>

      {/* Center Reticle */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-12 h-12 border-2 border-[#00f2ff]/10 rounded-full flex items-center justify-center">
          <div className="w-1 h-1 bg-[#00f2ff]/30 rounded-full" />
        </div>
      </div>
    </div>
  );
};

export default App;
