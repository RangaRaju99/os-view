import React from 'react';
import { useOSStore } from '../store/osStore';
import { Layers, Activity, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const ExecutionTimeline = () => {
  const { history, cores } = useOSStore();

  return (
    <div className="h-full flex flex-col gap-6 p-8">
       <header className="flex justify-between items-center mb-4">
          <div className="space-y-2">
            <h2 className="text-4xl font-black tracking-tighter uppercase text-white flex items-center gap-4">
               <Clock className="text-accent-cyan" size={32} />
               Execution Chronicle
            </h2>
            <p className="text-gray-500 text-[11px] uppercase tracking-widest font-bold ml-12">
               Historical Thread Dispatch & CPU Utilization Log
            </p>
          </div>
          <div className="flex gap-6 bg-black/40 p-4 rounded-2xl border border-white/5">
             <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-accent-green rounded-sm shadow-[0_0_10px_#00ff88]" />
                <span className="text-[10px] uppercase font-bold text-gray-400">Executing</span>
             </div>
             <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-accent-purple rounded-sm shadow-[0_0_10px_#7000ff]" />
                <span className="text-[10px] uppercase font-bold text-gray-400">Context Switch Gap</span>
             </div>
          </div>
       </header>

       <div className="flex-1 glass rounded-3xl border border-white/10 p-8 overflow-y-auto space-y-8 no-scrollbar relative shadow-[inset_0_0_50px_rgba(0,0,0,0.5)]">
          {cores.map(core => {
            // Filter history for this core
            const coreHistory = history.filter(h => h.coreId === core.id).slice(0, 10);
            
            return (
              <div key={core.id} className="space-y-3 relative group">
                 <div className="flex justify-between text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 group-hover:text-accent-cyan transition-colors">
                    <span className="flex items-center gap-2">
                       <Activity size={12} />
                       Core-{core.id} Timeline
                    </span>
                 </div>
                 <div className="h-16 w-full bg-black/40 rounded-2xl border border-white/5 flex overflow-hidden relative group-hover:border-accent-cyan/30 transition-colors">
                    {/* Background grid */}
                    <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(90deg, white 1px, transparent 1px)', backgroundSize: '40px 100%' }} />
                    
                    {coreHistory.length > 0 ? (
                       coreHistory.map((h, i) => (
                          <motion.div 
                             key={i}
                             initial={{ opacity: 0, x: -20 }}
                             animate={{ opacity: 1, x: 0 }}
                             className="h-full border-r border-black flex flex-col justify-center px-3"
                             style={{ 
                                width: '20%', 
                                backgroundColor: i % 2 === 0 ? 'rgba(0,255,136,0.15)' : 'rgba(0,242,255,0.1)' 
                             }}
                          >
                             <div className="text-[9px] font-black text-white truncate">{h.processName}</div>
                             <div className="text-[8px] font-mono text-gray-400">TID:{h.threadId}</div>
                          </motion.div>
                       ))
                    ) : (
                       <div className="h-full flex items-center justify-center w-full text-[10px] text-gray-600 font-mono italic">
                          No recent execution history
                       </div>
                    )}
                 </div>
              </div>
            );
          })}
       </div>
    </div>
  );
};

export default ExecutionTimeline;
