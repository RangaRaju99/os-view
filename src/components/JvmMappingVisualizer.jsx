import React from 'react';
import { motion } from 'framer-motion';
import { Layers, ArrowDown, Cpu, Activity } from 'lucide-react';
import { useOSStore } from '../store/osStore';

const JvmMappingVisualizer = () => {
  const { cores } = useOSStore();

  return (
    <div className="h-full flex flex-col gap-10 p-12 bg-black/20 overflow-y-auto no-scrollbar">
      <div className="text-center space-y-3">
         <div className="text-accent-green text-[10px] font-black uppercase tracking-[0.4em] flex items-center justify-center gap-2">
            <Layers size={14} /> Runtime Environment
         </div>
         <h2 className="text-5xl font-black tracking-tighter uppercase leading-none">JVM Thread Mapping</h2>
         <p className="text-gray-500 font-mono text-xs">Visualizing Language-Level Threads → Native OS Threads → CPU Cores (1:1 Model).</p>
      </div>

      <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col gap-8 relative">
         
         {/* Language Level */}
         <div className="glass p-8 rounded-[2.5rem] border-white/10 relative">
            <div className="absolute -top-3 left-8 bg-black px-4 py-1 border border-white/10 rounded-full text-[9px] font-black uppercase tracking-widest text-accent-green">
               Language Level (Java Virtual Machine)
            </div>
            <div className="grid grid-cols-4 gap-4 mt-4">
               {['Main-Thread', 'GC-Thread', 'Pool-Worker-1', 'Pool-Worker-2'].map((name, i) => (
                  <div key={name} className="bg-accent-green/10 border border-accent-green/30 rounded-xl p-4 flex flex-col items-center gap-2 text-accent-green relative group">
                     <Activity size={24} />
                     <span className="text-[10px] font-black uppercase truncate w-full text-center">{name}</span>
                     
                     {/* Mapping arrow down */}
                     <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-gray-600 opacity-50 group-hover:text-accent-cyan transition-colors">
                        <ArrowDown size={20} />
                     </div>
                  </div>
               ))}
            </div>
         </div>

         {/* Space for arrows */}
         <div className="h-4 w-full" />

         {/* OS Level */}
         <div className="glass p-8 rounded-[2.5rem] border-accent-cyan/20 bg-accent-cyan/5 relative">
            <div className="absolute -top-3 left-8 bg-black px-4 py-1 border border-accent-cyan/30 rounded-full text-[9px] font-black uppercase tracking-widest text-accent-cyan">
               Kernel Level (OS Scheduler)
            </div>
            <div className="grid grid-cols-4 gap-4 mt-4">
               {[101, 102, 103, 104].map((id, i) => (
                  <div key={id} className="bg-black/60 border border-accent-cyan/30 rounded-xl p-4 flex flex-col items-center gap-2 text-accent-cyan relative group">
                     <span className="text-xs font-mono font-bold">KThread-{id}</span>
                     <span className="text-[8px] bg-accent-cyan/20 px-2 py-0.5 rounded text-accent-cyan uppercase">Native Thread</span>
                     
                     {/* Mapping arrow down */}
                     <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-gray-600 opacity-50 group-hover:text-accent-purple transition-colors">
                        <ArrowDown size={20} />
                     </div>
                  </div>
               ))}
            </div>
         </div>

         {/* Space for arrows */}
         <div className="h-4 w-full" />

         {/* Hardware Level */}
         <div className="glass p-8 rounded-[2.5rem] border-white/10 relative">
            <div className="absolute -top-3 left-8 bg-black px-4 py-1 border border-white/10 rounded-full text-[9px] font-black uppercase tracking-widest text-accent-purple">
               Hardware Level (Silicon Cores)
            </div>
            <div className="grid grid-cols-4 gap-4 mt-4">
               {cores.slice(0, 4).map((core, i) => (
                  <div key={core.id} className="bg-accent-purple/10 border border-accent-purple/30 rounded-xl p-4 flex flex-col items-center gap-2 text-accent-purple">
                     <Cpu size={24} />
                     <span className="text-[10px] font-black uppercase">Core {core.id}</span>
                     <div className="text-[8px] font-mono opacity-60 mt-1">L1 / L2 Cache</div>
                  </div>
               ))}
            </div>
         </div>

         {/* Side note panel */}
         <div className="absolute right-[-250px] top-1/2 -translate-y-1/2 w-56 glass p-6 rounded-2xl border-white/5 space-y-4">
            <h3 className="text-xs font-black uppercase text-accent-green tracking-widest">1:1 Threading Model</h3>
            <p className="text-[10px] text-gray-400 leading-relaxed font-medium">
               Modern JVMs (like HotSpot on Windows/Linux) map every Java Thread directly to a single native OS Kernel Thread. The OS Scheduler handles time-slicing across the physical CPU cores.
            </p>
         </div>

      </div>
    </div>
  );
};

export default JvmMappingVisualizer;
