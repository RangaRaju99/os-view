import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOSStore, STATES } from '../store/osStore';
import { Monitor, Cpu, Settings, Zap, HardDrive, Database, Shield, Layout } from 'lucide-react';

const ArchitectureMap = () => {
  const { cpuUsage, cores, processes } = useOSStore();
  
  const activeThreadCount = cores.filter(c => c.threadId).length;

  return (
    <div className="h-full flex flex-col items-center justify-center p-12 bg-black/20">
      <div className="text-center mb-16 space-y-3">
         <div className="text-accent-cyan text-[10px] font-black uppercase tracking-[0.4em]">Hardware-Software Interface</div>
         <h2 className="text-6xl font-black tracking-tighter uppercase leading-none">System Topology Map</h2>
      </div>

      <div className="relative w-full max-w-5xl aspect-[21/9] flex items-center justify-between">
         {/* User Land */}
         <div className="flex flex-col gap-12 z-10">
            <h3 className="stat-label text-center mb-4">Application Layer</h3>
            <div className="space-y-4">
               {processes.filter(p => p.state !== STATES.TERMINATED).slice(0, 3).map(p => (
                 <motion.div 
                   key={p.id}
                   initial={{ x: -50, opacity: 0 }}
                   animate={{ x: 0, opacity: 1 }}
                   className="w-48 glass p-4 rounded-2xl border-white/5 flex items-center gap-3"
                 >
                    <div className="w-8 h-8 rounded-lg bg-accent-cyan/10 flex items-center justify-center text-accent-cyan">
                       <Layout size={16} />
                    </div>
                    <span className="text-[10px] font-black uppercase truncate">{p.name}</span>
                 </motion.div>
               ))}
            </div>
         </div>

         {/* Connection Paths: App to Kernel */}
         <svg className="absolute top-0 left-48 w-[calc(100%-384px)] h-full pointer-events-none opacity-20">
            <path d="M 0,150 Q 150,150 300,200" stroke="white" strokeWidth="1" fill="none" />
            <path d="M 0,250 Q 150,250 300,200" stroke="white" strokeWidth="1" fill="none" />
            <path d="M 0,350 Q 150,350 300,200" stroke="white" strokeWidth="1" fill="none" />
            
            {/* Animated Particles */}
            <motion.circle r="3" fill="#00f2ff" animate={{ cx: [0, 300], cy: [150, 200] }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} />
            <motion.circle r="3" fill="#7000ff" animate={{ cx: [0, 300], cy: [350, 200] }} transition={{ repeat: Infinity, duration: 2.5, ease: "linear", delay: 1 }} />
         </svg>

         {/* Kernel Land */}
         <div className="flex flex-col items-center gap-12 z-10">
            <h3 className="stat-label text-center mb-4">Privileged Kernel</h3>
            <div className="relative">
               {/* Pulse Ring */}
               <motion.div 
                 animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.3, 0.1] }}
                 transition={{ repeat: Infinity, duration: 3 }}
                 className="absolute inset-0 bg-accent-purple rounded-full blur-3xl"
               />
               <div className="w-48 h-48 glass rounded-[3rem] border-2 border-accent-purple/30 flex flex-col items-center justify-center text-accent-purple relative z-10">
                  <Shield size={64} strokeWidth={1} />
                  <div className="mt-4 text-[10px] font-black uppercase tracking-widest">OS SCHEDULER</div>
               </div>
            </div>
         </div>

         {/* Connection Paths: Kernel to Hardware */}
         <svg className="absolute top-0 right-48 w-[calc(100%-384px)] h-full pointer-events-none opacity-20">
            <path d="M 180,200 Q 330,200 480,150" stroke="white" strokeWidth="1" fill="none" />
            <path d="M 180,200 Q 330,200 480,250" stroke="white" strokeWidth="1" fill="none" />
            <path d="M 180,200 Q 330,200 480,350" stroke="white" strokeWidth="1" fill="none" />
            
            {/* Animated Particles */}
            <motion.circle r="3" fill="#00ff88" animate={{ cx: [180, 480], cy: [200, 150] }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }} />
            <motion.circle r="3" fill="#00ff88" animate={{ cx: [180, 480], cy: [200, 350] }} transition={{ repeat: Infinity, duration: 1.8, ease: "linear", delay: 0.5 }} />
         </svg>

         {/* Hardware Land */}
         <div className="flex flex-col gap-12 z-10 items-end">
            <h3 className="stat-label text-right mb-4">Hardware Silicon</h3>
            <div className="space-y-4">
               <div className="w-48 glass p-6 rounded-2xl border-white/5 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                     <Cpu size={24} className="text-accent-green" />
                     <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">8x CORES</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                     {cores.map(c => (
                        <div key={c.id} className={`h-2 rounded-sm ${c.threadId ? 'bg-accent-green shadow-[0_0_8px_#00ff88]' : 'bg-gray-800'}`} />
                     ))}
                  </div>
               </div>
               <div className="w-48 glass p-4 rounded-2xl border-white/5 flex items-center gap-3 opacity-50">
                  <div className="w-8 h-8 rounded-lg bg-accent-purple/10 flex items-center justify-center text-accent-purple">
                     <Database size={16} />
                  </div>
                  <span className="text-[10px] font-black uppercase">Main Memory</span>
               </div>
               <div className="w-48 glass p-4 rounded-2xl border-white/5 flex items-center gap-3 opacity-50">
                  <div className="w-8 h-8 rounded-lg bg-accent-yellow/10 flex items-center justify-center text-accent-yellow">
                     <HardDrive size={16} />
                  </div>
                  <span className="text-[10px] font-black uppercase">Disk Controller</span>
               </div>
            </div>
         </div>
      </div>

      <div className="mt-20 flex gap-20">
         <div className="flex flex-col items-center">
            <span className="stat-label">Bus Speed</span>
            <span className="text-2xl font-mono font-bold text-accent-cyan">4.8 GT/s</span>
         </div>
         <div className="flex flex-col items-center">
            <span className="stat-label">Cache L3</span>
            <span className="text-2xl font-mono font-bold text-accent-purple">16 MB</span>
         </div>
         <div className="flex flex-col items-center">
            <span className="stat-label">Voltage</span>
            <span className="text-2xl font-mono font-bold text-accent-green">1.12 V</span>
         </div>
      </div>
    </div>
  );
};

export default ArchitectureMap;
