import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOSStore, STATES } from '../store/osStore';
import { Cpu, ArrowRight } from 'lucide-react';

const SchedulerVisualizer = () => {
  const { processes, runningProcessId } = useOSStore();
  
  const runningProcess = processes.find(p => p.id === runningProcessId);
  const readyQueue = processes.filter(p => p.state === STATES.READY);

  return (
    <div className="h-full flex flex-col items-center justify-center gap-16">
      {/* Ready Queue */}
      <div className="flex flex-col items-center gap-4">
        <h3 className="stat-label flex items-center gap-2">
          Ready Queue <ArrowRight size={12} className="text-accent-yellow" />
        </h3>
        <div className="flex gap-4 min-h-[100px] items-center">
          <AnimatePresence mode="popLayout">
            {readyQueue.length === 0 && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 0.5 }}
                className="text-xs text-gray-600 italic"
              >
                Queue Empty
              </motion.div>
            )}
            {readyQueue.map((p) => (
              <motion.div
                key={p.id}
                layoutId={`proc-${p.id}`}
                initial={{ x: -50, opacity: 0, scale: 0.8 }}
                animate={{ x: 0, opacity: 1, scale: 1 }}
                exit={{ x: 50, opacity: 0, scale: 0.8 }}
                className="w-24 h-24 glass-card flex flex-col items-center justify-center gap-1"
              >
                <div className="text-[10px] font-mono text-gray-500">PID:{p.id}</div>
                <div className="text-[10px] font-bold truncate w-full text-center">{p.name}</div>
                <div className="w-full bg-white/5 h-1 rounded-full mt-2 overflow-hidden">
                   <div 
                    className="h-full bg-accent-yellow" 
                    style={{ width: `${p.progress}%` }}
                   />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* CPU Core */}
      <div className="relative">
        <motion.div 
          animate={{ 
            boxShadow: runningProcess ? "0 0 40px rgba(0, 242, 255, 0.2)" : "0 0 0px rgba(0,0,0,0)",
            borderColor: runningProcess ? "rgba(0, 242, 255, 0.5)" : "rgba(255,255,255,0.1)"
          }}
          className="w-64 h-64 glass flex flex-col items-center justify-center rounded-3xl border-2 transition-colors"
        >
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-background border border-white/10 rounded-full flex items-center gap-2">
            <Cpu size={14} className={runningProcess ? "text-accent-cyan animate-pulse" : "text-gray-600"} />
            <span className="text-[10px] font-black tracking-widest uppercase">CPU Core 0</span>
          </div>

          <AnimatePresence mode="wait">
            {runningProcess ? (
              <motion.div
                key={runningProcess.id}
                layoutId={`proc-${runningProcess.id}`}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.5, opacity: 0 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="text-2xl font-bold text-accent-cyan">{runningProcess.name}</div>
                <div className="text-xs font-mono text-gray-500 tracking-widest">PID: {runningProcess.id}</div>
                
                {/* Registers Animation */}
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {['EAX', 'EBX', 'ECX', 'EDX'].map(reg => (
                    <div key={reg} className="flex flex-col items-center p-2 bg-white/5 rounded border border-white/5 min-w-[60px]">
                      <span className="text-[8px] text-gray-500 uppercase">{reg}</span>
                      <motion.span 
                        animate={{ opacity: [1, 0.5, 1] }}
                        transition={{ repeat: Infinity, duration: 1 }}
                        className="text-[10px] font-mono text-accent-green"
                      >
                        0x{(Math.random() * 0xFF).toString(16).toUpperCase().padStart(2, '0')}
                      </motion.span>
                    </div>
                  ))}
                </div>

                {/* Progress Circle */}
                <svg className="w-32 h-32 absolute -z-10 opacity-20">
                   <circle 
                    cx="64" cy="64" r="60" 
                    fill="none" stroke="currentColor" strokeWidth="2" 
                    className="text-accent-cyan"
                    strokeDasharray={377}
                    strokeDashoffset={377 - (377 * runningProcess.progress) / 100}
                   />
                </svg>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 0.3 }}
                className="text-sm uppercase tracking-[0.3em] font-mono"
              >
                System Idle
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Memory Flow Visual (conceptual) */}
        <div className="absolute -right-24 top-1/2 -translate-y-1/2 flex flex-col gap-2">
           <div className="w-12 h-1 bg-gradient-to-r from-accent-cyan to-transparent animate-pulse" />
           <div className="w-8 h-1 bg-gradient-to-r from-accent-purple to-transparent animate-pulse delay-75" />
           <div className="w-10 h-1 bg-gradient-to-r from-accent-green to-transparent animate-pulse delay-150" />
        </div>
      </div>
    </div>
  );
};

export default SchedulerVisualizer;
