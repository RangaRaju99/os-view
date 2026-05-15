import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOSStore, STATES } from '../store/osStore';
import { Cpu, ArrowRight, Layers } from 'lucide-react';

const Core = ({ core, processes }) => {
  const process = processes.find(p => p.id === core.processId);
  const thread = process?.threads.find(t => t.id === core.threadId);

  return (
    <motion.div 
      animate={{ 
        boxShadow: thread ? "0 0 20px rgba(0, 242, 255, 0.2)" : "0 0 0px rgba(0,0,0,0)",
        borderColor: thread ? "rgba(0, 242, 255, 0.4)" : "rgba(255,255,255,0.05)"
      }}
      className="relative aspect-square glass flex flex-col items-center justify-center rounded-2xl border transition-colors group"
    >
      <div className="absolute top-2 left-2 text-[8px] font-black opacity-30 group-hover:opacity-100 transition-opacity uppercase tracking-tighter">
        CORE-{core.id}
      </div>

      <AnimatePresence mode="wait">
        {thread ? (
          <motion.div
            key={`${core.processId}-${core.threadId}`}
            layoutId={`thread-${core.threadId}`}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.2, opacity: 0 }}
            className="flex flex-col items-center gap-1 w-full px-2"
          >
            <div className="text-[10px] font-bold text-accent-cyan truncate w-full text-center">{process.name}</div>
            <div className="text-[8px] font-mono text-gray-500">TID:{thread.id}</div>
            
            <div className="w-full bg-white/5 h-1 rounded-full mt-2 overflow-hidden">
              <motion.div 
                className="h-full bg-accent-green" 
                animate={{ width: `${thread.progress}%` }}
              />
            </div>
            
            {/* Animated Micro-Registers */}
            <div className="grid grid-cols-4 gap-0.5 mt-2 opacity-50">
               {[1,2,3,4].map(i => (
                 <motion.div 
                   key={i}
                   animate={{ opacity: [0.2, 1, 0.2] }}
                   transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                   className="w-1 h-1 bg-accent-cyan rounded-full"
                 />
               ))}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 0.1 }}
            className="text-[10px] font-mono uppercase tracking-widest"
          >
            Idle
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const SchedulerVisualizer = () => {
  const { processes, cores } = useOSStore();
  
  const readyThreads = processes.flatMap(p => 
    p.threads.filter(t => t.state === STATES.READY).map(t => ({ ...t, processName: p.name }))
  );

  return (
    <div className="h-full flex flex-col gap-8 p-4 overflow-hidden">
      {/* 8-Core Processor Grid */}
      <div className="flex-1 flex flex-col items-center justify-center gap-6">
        <header className="flex items-center gap-3">
           <Cpu className="text-accent-cyan" size={20} />
           <h2 className="text-sm font-black uppercase tracking-[0.2em]">Multicore Processor Unit</h2>
        </header>
        
        <div className="grid grid-cols-4 gap-4 w-full max-w-2xl">
          {cores.map(core => (
            <Core key={core.id} core={core} processes={processes} />
          ))}
        </div>
      </div>

      {/* Ready Queue Container */}
      <div className="h-32 glass border border-white/5 rounded-3xl p-6 relative overflow-hidden flex flex-col">
        <div className="absolute top-0 left-0 bottom-0 w-32 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
        <div className="absolute top-0 right-0 bottom-0 w-32 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
        
        <div className="flex items-center gap-4 mb-4 z-20">
          <Layers size={14} className="text-accent-yellow" />
          <h3 className="stat-label">Global Ready Queue</h3>
          <span className="text-[10px] font-bold text-accent-yellow ml-auto">{readyThreads.length} Threads Waiting</span>
        </div>

        <div className="flex-1 flex gap-3 overflow-x-auto no-scrollbar items-center pb-2 px-8">
          <AnimatePresence mode="popLayout">
            {readyThreads.map((t) => (
              <motion.div
                key={t.id}
                layoutId={`thread-${t.id}`}
                initial={{ x: -20, opacity: 0, scale: 0.9 }}
                animate={{ x: 0, opacity: 1, scale: 1 }}
                exit={{ y: -50, opacity: 0 }}
                className="min-w-[120px] h-12 glass-card flex items-center gap-3 !p-2 !rounded-xl border-accent-yellow/20"
              >
                <div className="w-8 h-8 rounded-lg bg-accent-yellow/10 flex items-center justify-center text-accent-yellow font-bold text-[10px]">
                  T{t.id.toString().slice(-2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[9px] font-bold truncate">{t.processName}</div>
                  <div className="text-[8px] text-gray-500 font-mono">{t.name}</div>
                </div>
              </motion.div>
            ))}
            {readyThreads.length === 0 && (
              <div className="w-full text-center text-xs text-gray-600 font-mono italic">No threads in queue...</div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default SchedulerVisualizer;
