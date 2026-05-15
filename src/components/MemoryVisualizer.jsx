import React from 'react';
import { motion } from 'framer-motion';
import { useOSStore } from '../store/osStore';
import { Database, Monitor, Layers, Cpu, ArrowRight } from 'lucide-react';

const MemoryBlock = ({ title, icon: Icon, delay, color, active }) => (
  <motion.div 
    initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay }}
    className={`flex flex-col items-center gap-4 w-48 relative ${active ? 'z-10' : ''}`}
  >
    <div className={`w-full aspect-square glass rounded-[2.5rem] border-2 flex flex-col items-center justify-center p-6 relative overflow-hidden transition-all duration-300 ${active ? `border-${color} shadow-[0_0_40px_rgba(var(--tw-colors-${color}),0.3)] bg-${color}/10` : 'border-white/5 bg-black/40'}`}>
       {active && (
         <motion.div 
           className={`absolute inset-0 bg-${color} opacity-20`}
           animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }}
         />
       )}
       <Icon size={40} className={`mb-4 ${active ? `text-${color}` : 'text-gray-600'}`} />
       <span className="text-[11px] font-black uppercase tracking-widest text-center">{title}</span>
    </div>
  </motion.div>
);

const MemoryVisualizer = () => {
  const { cacheHitRatio, tlbMissCount, pageFaults } = useOSStore();

  return (
    <div className="h-full flex flex-col gap-10 p-12 bg-black/20 overflow-y-auto no-scrollbar">
      <div className="text-center space-y-3">
         <div className="text-accent-yellow text-[10px] font-black uppercase tracking-[0.4em] flex items-center justify-center gap-2">
            <Layers size={14} /> Memory Management Subsystem
         </div>
         <h2 className="text-5xl font-black tracking-tighter uppercase leading-none">MMU & Cache Hierarchy</h2>
         <p className="text-gray-500 font-mono text-xs">Translating Virtual Addresses to Physical Silicon.</p>
      </div>

      <div className="flex gap-8 justify-center">
         <div className="glass px-6 py-4 rounded-2xl flex items-center gap-4">
            <span className="stat-label text-accent-green">Cache Hit Ratio</span>
            <span className="text-2xl font-mono font-bold text-white">{cacheHitRatio}%</span>
         </div>
         <div className="glass px-6 py-4 rounded-2xl flex items-center gap-4">
            <span className="stat-label text-accent-yellow">TLB Misses</span>
            <span className="text-2xl font-mono font-bold text-white">{tlbMissCount}</span>
         </div>
         <div className="glass px-6 py-4 rounded-2xl flex items-center gap-4">
            <span className="stat-label text-accent-red">Page Faults</span>
            <span className="text-2xl font-mono font-bold text-white">{pageFaults}</span>
         </div>
      </div>

      <div className="w-full max-w-6xl mx-auto mt-8 relative">
         <div className="flex justify-between items-center relative z-10">
            <MemoryBlock title="CPU Execution" icon={Cpu} delay={0} color="accent-cyan" active={true} />
            <ArrowRight size={24} className="text-gray-600" />
            <MemoryBlock title="MMU / TLB" icon={Monitor} delay={0.1} color="accent-yellow" active={true} />
            <ArrowRight size={24} className="text-gray-600" />
            <MemoryBlock title="L1/L2 Cache" icon={Layers} delay={0.2} color="accent-green" active={true} />
            <ArrowRight size={24} className="text-gray-600" />
            <MemoryBlock title="Physical RAM" icon={Database} delay={0.3} color="accent-purple" active={false} />
         </div>

         {/* Data Path Animation */}
         <svg className="absolute top-1/2 left-0 w-full h-24 -translate-y-1/2 pointer-events-none -z-10">
            <motion.path 
              d="M 100,48 Q 400,48 800,48" 
              stroke="rgba(0, 255, 136, 0.5)" 
              strokeWidth="4" 
              strokeDasharray="10 10"
              fill="none" 
              animate={{ strokeDashoffset: [0, -20] }}
              transition={{ repeat: Infinity, duration: 0.5, ease: "linear" }}
            />
         </svg>
      </div>

      <div className="grid grid-cols-2 gap-12 max-w-6xl mx-auto w-full mt-8">
         <div className="glass p-8 rounded-3xl border-white/5 space-y-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-accent-yellow">Translation Lookaside Buffer</h3>
            <p className="text-[11px] text-gray-400 font-medium leading-relaxed">
               When the CPU accesses a Virtual Address, the MMU first checks the TLB (a specialized, ultra-fast hardware cache). 
               A <span className="text-white">TLB Hit</span> avoids an expensive Page Table Walk in Main Memory.
            </p>
            <div className="bg-black/40 p-4 rounded-xl border border-white/10 font-mono text-[10px] text-gray-500">
               <div>VA: 0x00400000 ➔ <span className="text-accent-green">TLB HIT</span> ➔ PA: 0x1A2B0000</div>
               <div>VA: 0x00800000 ➔ <span className="text-accent-red">TLB MISS</span> ➔ PAGE WALK</div>
            </div>
         </div>

         <div className="glass p-8 rounded-3xl border-white/5 space-y-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-accent-green">Memory Hierarchy</h3>
            <div className="flex flex-col gap-2">
               <div className="flex items-center justify-between text-[10px] font-black uppercase p-3 bg-accent-green/20 border border-accent-green/30 rounded-lg text-accent-green">
                  <span>L1 Cache (SRAM)</span>
                  <span>~1 ns latency</span>
               </div>
               <div className="flex items-center justify-between text-[10px] font-black uppercase p-3 bg-white/5 border border-white/10 rounded-lg text-gray-400">
                  <span>L2 Cache (SRAM)</span>
                  <span>~4 ns latency</span>
               </div>
               <div className="flex items-center justify-between text-[10px] font-black uppercase p-3 bg-white/5 border border-white/10 rounded-lg text-gray-400">
                  <span>Main Memory (DRAM)</span>
                  <span>~100 ns latency</span>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default MemoryVisualizer;
