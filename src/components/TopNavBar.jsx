import React from 'react';
import { Play, Pause, StepForward, Power, Cpu, ShieldAlert, Monitor, Activity } from 'lucide-react';
import { useOSStore } from '../store/osStore';

const TopNavBar = () => {
  const { isPaused, isStepMode, simSpeed, togglePause, toggleStepMode, setSimSpeed, killAll, tick } = useOSStore();

  return (
    <div className="h-14 border-b border-white/10 bg-black/60 backdrop-blur-xl flex items-center justify-between px-6 shrink-0 z-20">
      
      {/* Branding */}
      <div className="flex items-center gap-3">
         <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-cyan to-accent-purple flex items-center justify-center shadow-[0_0_15px_rgba(0,242,255,0.3)]">
            <Cpu size={16} className="text-black" />
         </div>
         <div className="flex flex-col">
            <h1 className="text-xs font-black uppercase tracking-widest text-white leading-none">OS Architect</h1>
            <span className="text-[9px] text-accent-cyan font-mono">Kernel Visualizer v10.0</span>
         </div>
      </div>

      {/* Global Controls */}
      <div className="flex items-center gap-4 bg-white/5 rounded-xl p-1 border border-white/10">
         <button
            onClick={togglePause}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${isPaused ? 'bg-accent-yellow/20 text-accent-yellow hover:bg-accent-yellow/30' : 'bg-accent-green/20 text-accent-green hover:bg-accent-green/30'}`}
         >
            {isPaused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
            {isPaused ? 'RESUME' : 'PAUSED'}
         </button>
         
         <button
            onClick={toggleStepMode}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${isStepMode ? 'bg-accent-purple/20 text-accent-purple' : 'hover:bg-white/10 text-gray-400'}`}
         >
            <StepForward size={14} />
            STEP
         </button>
         
         {isStepMode && isPaused && (
            <button
               onClick={tick}
               className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold bg-white/10 text-white hover:bg-white/20"
            >
               +1 TICK
            </button>
         )}

         <div className="w-px h-4 bg-white/20 mx-2" />

         <div className="flex items-center gap-2 px-2">
            <span className="text-[10px] font-black text-gray-500 uppercase">Clock</span>
            <input 
               type="range" min="0.1" max="2" step="0.1" 
               value={simSpeed} 
               onChange={(e) => setSimSpeed(parseFloat(e.target.value))}
               className="w-20 accent-accent-cyan"
            />
            <span className="text-[10px] font-mono text-accent-cyan w-6">{simSpeed.toFixed(1)}x</span>
         </div>

         <div className="w-px h-4 bg-white/20 mx-2" />

         <button
            onClick={killAll}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-accent-red/20 text-accent-red hover:bg-accent-red/40 border border-accent-red/30 transition-colors"
         >
            <Power size={14} />
            SIGKILL ALL
         </button>
      </div>

      {/* Right Side Stats */}
      <div className="flex items-center gap-6">
         <div className="flex items-center gap-2">
            <Activity size={14} className="text-gray-500" />
            <span className="text-[10px] text-gray-400 font-mono">System Normal</span>
         </div>
         <div className="flex items-center gap-2">
            <Monitor size={14} className="text-accent-cyan" />
            <span className="text-[10px] text-accent-cyan font-bold uppercase tracking-widest">Multi-Core</span>
         </div>
      </div>

    </div>
  );
};

export default TopNavBar;
