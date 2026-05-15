import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Box, RotateCcw, Trash, Database, Monitor } from 'lucide-react';

const JvmMemoryVisualizer = () => {
  const [edenObjects, setEdenObjects] = useState([1, 2, 3]);
  const [survivorObjects, setSurvivorObjects] = useState([]);
  const [oldObjects, setOldObjects] = useState([101, 102]);
  const [isCollecting, setIsCollecting] = useState(false);

  const allocateObject = () => {
    if (edenObjects.length >= 8) {
      triggerMinorGC();
      return;
    }
    setEdenObjects([...edenObjects, Date.now()]);
  };

  const triggerMinorGC = () => {
    if (isCollecting) return;
    setIsCollecting(true);
    
    setTimeout(() => {
      // 30% chance object dies, otherwise survives
      const survivors = edenObjects.filter(() => Math.random() > 0.3);
      
      setSurvivorObjects(prev => {
        const next = [...prev, ...survivors];
        // If survivor space gets too full, promote to Old Gen
        if (next.length > 4) {
          const toPromote = next.slice(0, 2);
          setOldObjects(old => [...old, ...toPromote]);
          return next.slice(2);
        }
        return next;
      });
      
      setEdenObjects([]); // Clear Eden
      setIsCollecting(false);
    }, 1500);
  };

  return (
    <div className="h-full flex flex-col gap-8 p-12 bg-black/20 overflow-y-auto no-scrollbar">
      <div className="text-center space-y-3 mb-4">
         <div className="text-accent-purple text-[10px] font-black uppercase tracking-[0.4em] flex items-center justify-center gap-2">
            <Monitor size={14} /> Java Virtual Machine
         </div>
         <h2 className="text-5xl font-black tracking-tighter uppercase leading-none">JVM Memory Model</h2>
         <p className="text-gray-500 font-mono text-xs">Visualizing the Heap, Garbage Collection, and Stack frames.</p>
      </div>

      <div className="flex gap-4 justify-center mb-8">
         <button onClick={allocateObject} className="btn-neon bg-accent-cyan/10 text-accent-cyan border-accent-cyan/30 text-xs px-6 py-2">
            `new Object()` (Allocate)
         </button>
         <button onClick={triggerMinorGC} disabled={isCollecting} className="btn-neon bg-accent-yellow/10 text-accent-yellow border-accent-yellow/30 text-xs px-6 py-2 flex items-center gap-2 disabled:opacity-50">
            {isCollecting ? <RotateCcw size={14} className="animate-spin" /> : <Trash size={14} />}
            Trigger Minor GC
         </button>
      </div>

      <div className="flex-1 w-full max-w-6xl mx-auto flex gap-8">
         
         {/* Heap Area */}
         <div className="flex-[2] glass rounded-[2.5rem] border-white/10 p-8 flex flex-col gap-6">
            <h3 className="stat-label text-accent-cyan flex items-center gap-2"><Database size={16}/> JVM Heap (Shared)</h3>
            
            <div className="flex gap-6 h-full">
               {/* Young Gen */}
               <div className="flex-1 flex flex-col gap-4">
                  <div className="text-[10px] font-black uppercase text-gray-500 tracking-widest text-center">Young Generation</div>
                  
                  {/* Eden Space */}
                  <div className={`flex-1 rounded-2xl border-2 p-4 relative transition-all duration-500 ${isCollecting ? 'border-accent-yellow shadow-[0_0_30px_rgba(255,187,0,0.2)] bg-accent-yellow/10' : 'border-white/5 bg-black/40'}`}>
                     <div className="absolute top-2 left-3 text-[9px] font-black uppercase text-accent-cyan">Eden Space</div>
                     <div className="mt-6 flex flex-wrap gap-2">
                        <AnimatePresence>
                           {edenObjects.map((id) => (
                              <motion.div 
                                key={id}
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0, opacity: 0, rotate: 90 }}
                                className={`w-8 h-8 rounded border flex items-center justify-center ${isCollecting ? 'bg-accent-yellow/20 border-accent-yellow text-accent-yellow' : 'bg-accent-cyan/20 border-accent-cyan text-accent-cyan'}`}
                              >
                                 <Box size={14} />
                              </motion.div>
                           ))}
                        </AnimatePresence>
                     </div>
                     {isCollecting && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                           <RotateCcw size={48} className="text-accent-yellow/30 animate-spin" />
                        </div>
                     )}
                  </div>
                  
                  {/* Survivor Space */}
                  <div className="h-32 rounded-2xl border-2 border-white/5 bg-black/40 p-4 relative">
                     <div className="absolute top-2 left-3 text-[9px] font-black uppercase text-accent-green">Survivor (S0/S1)</div>
                     <div className="mt-6 flex flex-wrap gap-2">
                        <AnimatePresence>
                           {survivorObjects.map((id, i) => (
                              <motion.div 
                                key={i}
                                initial={{ y: -20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                className="w-8 h-8 rounded border bg-accent-green/20 border-accent-green text-accent-green flex items-center justify-center"
                              >
                                 <Box size={14} />
                              </motion.div>
                           ))}
                        </AnimatePresence>
                     </div>
                  </div>
               </div>
               
               {/* Old Gen */}
               <div className="flex-1 flex flex-col gap-4">
                  <div className="text-[10px] font-black uppercase text-gray-500 tracking-widest text-center">Old Generation</div>
                  <div className="flex-1 rounded-2xl border-2 border-white/5 bg-black/40 p-4 relative">
                     <div className="absolute top-2 left-3 text-[9px] font-black uppercase text-accent-purple">Tenured Space</div>
                     <div className="mt-6 flex flex-wrap gap-2">
                        {oldObjects.map((id, i) => (
                           <motion.div 
                             key={i}
                             initial={{ scale: 0.8, opacity: 0 }}
                             animate={{ scale: 1, opacity: 1 }}
                             className="w-8 h-8 rounded border bg-accent-purple/20 border-accent-purple text-accent-purple flex items-center justify-center"
                           >
                              <Box size={14} />
                           </motion.div>
                        ))}
                     </div>
                  </div>
               </div>
            </div>
         </div>

         {/* Non-Heap Area */}
         <div className="flex-1 flex flex-col gap-6">
            <div className="glass rounded-[2.5rem] border-white/10 p-8 flex-1 flex flex-col gap-4 relative overflow-hidden">
               <h3 className="stat-label text-accent-yellow">Thread Stacks (Private)</h3>
               <div className="flex-1 flex justify-center gap-4">
                  {[1, 2, 3].map(threadId => (
                     <div key={threadId} className="w-12 h-full border-x border-b border-white/10 flex flex-col justify-end p-1 gap-1 relative">
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-[8px] font-mono text-gray-500">T{threadId}</div>
                        {[...Array(Math.floor(Math.random() * 3) + 2)].map((_, i) => (
                           <div key={i} className="w-full h-8 bg-white/10 rounded border border-white/20" />
                        ))}
                     </div>
                  ))}
               </div>
               <p className="text-[9px] text-gray-500 text-center font-medium mt-4">Contains primitive local variables and object references.</p>
            </div>

            <div className="glass rounded-[2.5rem] border-white/10 p-8 h-40 relative overflow-hidden">
               <h3 className="stat-label text-gray-400">Metaspace / Method Area</h3>
               <div className="mt-4 flex gap-2">
                  <span className="text-[10px] bg-white/5 px-2 py-1 rounded border border-white/10">.class Definitions</span>
                  <span className="text-[10px] bg-white/5 px-2 py-1 rounded border border-white/10">Static Fields</span>
               </div>
            </div>
         </div>

      </div>
    </div>
  );
};

export default JvmMemoryVisualizer;
