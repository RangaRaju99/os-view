import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOSStore, STATES } from '../store/osStore';
import { Cpu, Layers, Activity, Zap, Play, Pause, Square, Power, PauseCircle } from 'lucide-react';

const Core = ({ core, processes }) => {
  const process = processes.find(p => p.id === core.processId);
  const thread = process?.threads.find(t => t.id === core.threadId);

  return (
    <motion.div 
      animate={{ 
        boxShadow: thread ? "0 0 30px rgba(0, 242, 255, 0.3)" : "0 0 0px rgba(0,0,0,0)",
        borderColor: thread ? "rgba(0, 242, 255, 0.6)" : "rgba(255,255,255,0.05)",
        background: thread ? "rgba(0, 242, 255, 0.05)" : "rgba(255,255,255,0.02)"
      }}
      className="relative aspect-square glass flex flex-col items-center justify-center rounded-[2rem] border-2 transition-all duration-500 group overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent-cyan/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="absolute top-3 left-4 text-[9px] font-black text-gray-600 uppercase tracking-widest flex items-center gap-1.5">
        <div className={`w-1.5 h-1.5 rounded-full ${thread ? 'bg-accent-green animate-pulse' : 'bg-gray-800'}`} />
        CORE {core.id}
      </div>

      <AnimatePresence mode="wait">
        {thread ? (
          <motion.div
            key={`${core.processId}-${core.threadId}`}
            layoutId={`thread-${core.threadId}`}
            initial={{ scale: 0.5, opacity: 0, rotateY: 90 }}
            animate={{ scale: 1, opacity: 1, rotateY: 0 }}
            exit={{ scale: 1.5, opacity: 0, rotateY: -90 }}
            className="flex flex-col items-center gap-2 w-full px-4"
          >
            <div className="text-xs font-black text-accent-cyan tracking-tight truncate w-full text-center uppercase">{process.name}</div>
            <div className="text-[10px] font-mono text-gray-500 font-bold">PC: {thread.registers.PC}</div>
            
            <div className="w-full h-1.5 bg-white/5 rounded-full mt-3 border border-white/5 overflow-hidden">
              <motion.div 
                className="h-full bg-gradient-to-r from-accent-cyan to-accent-green" 
                animate={{ width: `${thread.progress}%` }}
              />
            </div>
            
            <div className="flex gap-1 mt-3">
               {['EAX', 'EBX', 'ECX'].map((reg, i) => (
                 <div key={reg} className="flex flex-col items-center">
                    <div className="text-[7px] font-black text-gray-600 mb-0.5">{reg}</div>
                    <motion.div 
                      animate={{ opacity: [0.3, 1, 0.3], scale: [0.9, 1.1, 0.9] }}
                      transition={{ repeat: Infinity, duration: 1, delay: i * 0.3 }}
                      className="w-4 h-1 bg-accent-cyan/40 rounded-full"
                    />
                 </div>
               ))}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 0.15 }}
            className="flex flex-col items-center gap-3"
          >
            <Cpu size={32} className="text-gray-500" strokeWidth={1} />
            <div className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-500">IDLE</div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute inset-0 -z-10 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '10px 10px' }} />
    </motion.div>
  );
};

const QueueRow = ({ title, icon: Icon, threads, colorClass, emptyMessage }) => (
  <div className="flex flex-col gap-2">
    <div className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest ${colorClass}`}>
      <Icon size={12} />
      {title}
      <span className="ml-auto bg-white/10 px-2 py-0.5 rounded-full">{threads.length}</span>
    </div>
    <div className="h-16 bg-black/40 border border-white/5 rounded-2xl flex items-center gap-2 px-4 overflow-x-auto no-scrollbar shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]">
       <AnimatePresence mode="popLayout">
          {threads.map(t => (
            <motion.div
               key={t.id}
               layoutId={`thread-${t.id}`}
               initial={{ scale: 0.8, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.8, opacity: 0 }}
               className={`shrink-0 px-3 py-1.5 rounded-xl flex items-center gap-2 text-[9px] font-black uppercase border ${colorClass.replace('text-', 'bg-').replace('text-', 'border-').replace(/(\w+)-(\w+)/, '$1-$2/10')} border-opacity-30 backdrop-blur-sm`}
               style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
            >
               <span>{t.processName}</span>
               <span className="text-gray-500 font-mono">T{t.id}</span>
            </motion.div>
          ))}
          {threads.length === 0 && (
             <span className="text-[9px] font-mono italic text-gray-600">{emptyMessage}</span>
          )}
       </AnimatePresence>
    </div>
  </div>
);

const SchedulerVisualizer = () => {
  const { processes, cores } = useOSStore();
  
  const getThreadsByState = (state) => processes.flatMap(p => 
    p.threads.filter(t => t.state === state).map(t => ({ ...t, processName: p.name }))
  );

  return (
    <div className="h-full flex flex-col gap-8 p-2 overflow-hidden">
      {/* Multicore Processor Unit */}
      <div className="h-[280px] flex flex-col items-center justify-center gap-8 relative shrink-0">
        <div className="grid grid-cols-8 gap-4 w-full h-full max-w-6xl">
          {cores.map(core => (
            <Core key={core.id} core={core} processes={processes} />
          ))}
        </div>
      </div>

      {/* Advanced Queue Matrix */}
      <div className="flex-1 glass border-2 border-white/5 rounded-[2.5rem] p-6 flex flex-col gap-4 overflow-y-auto no-scrollbar">
         <h3 className="stat-label">System Queue Matrix</h3>
         <div className="grid grid-cols-2 gap-6">
            <QueueRow 
              title="Ready Queue" 
              icon={Play} 
              threads={getThreadsByState(STATES.READY)} 
              colorClass="text-accent-yellow"
              emptyMessage="No threads waiting for CPU"
            />
            <QueueRow 
              title="Running (In Core)" 
              icon={Activity} 
              threads={getThreadsByState(STATES.RUNNING)} 
              colorClass="text-accent-green"
              emptyMessage="All cores idle"
            />
            <QueueRow 
              title="Blocked (I/O Wait)" 
              icon={PauseCircle} 
              threads={getThreadsByState(STATES.BLOCKED)} 
              colorClass="text-accent-red"
              emptyMessage="No threads waiting for I/O"
            />
            <QueueRow 
              title="Terminated (GC)" 
              icon={Power} 
              threads={getThreadsByState(STATES.TERMINATED)} 
              colorClass="text-gray-500"
              emptyMessage="No zombies"
            />
         </div>
      </div>
    </div>
  );
};

export default SchedulerVisualizer;
