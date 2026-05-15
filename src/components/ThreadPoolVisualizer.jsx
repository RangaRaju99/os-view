import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Server, Play, Plus } from 'lucide-react';

const ThreadPoolVisualizer = () => {
  const [taskQueue, setTaskQueue] = useState([1, 2, 3]);
  const [workers, setWorkers] = useState([
    { id: 1, activeTask: null, state: 'IDLE' },
    { id: 2, activeTask: null, state: 'IDLE' },
    { id: 3, activeTask: null, state: 'IDLE' },
    { id: 4, activeTask: null, state: 'IDLE' }
  ]);

  const addTask = () => {
    setTaskQueue(q => [...q, Date.now()]);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setWorkers(currentWorkers => {
        let tasksToAssign = [...taskQueue];
        let queueChanged = false;

        const nextWorkers = currentWorkers.map(w => {
          // If worker is busy, chance to finish
          if (w.state === 'RUNNING') {
            if (Math.random() > 0.6) {
              return { ...w, state: 'IDLE', activeTask: null };
            }
            return w;
          }
          
          // If worker is idle and tasks are available, assign task
          if (w.state === 'IDLE' && tasksToAssign.length > 0) {
            const task = tasksToAssign.shift();
            queueChanged = true;
            return { ...w, state: 'RUNNING', activeTask: task };
          }
          
          return w;
        });

        if (queueChanged) {
          setTaskQueue(tasksToAssign);
        }

        return nextWorkers;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [taskQueue]);

  return (
    <div className="h-full flex flex-col gap-8 p-12 bg-black/20 overflow-y-auto no-scrollbar">
      <div className="text-center space-y-3 mb-4">
         <div className="text-accent-cyan text-[10px] font-black uppercase tracking-[0.4em] flex items-center justify-center gap-2">
            <Server size={14} /> Concurrency Execution
         </div>
         <h2 className="text-5xl font-black tracking-tighter uppercase leading-none">ExecutorService</h2>
         <p className="text-gray-500 font-mono text-xs">Visualizing a FixedThreadPool with a BlockingQueue.</p>
      </div>

      <div className="flex gap-4 justify-center mb-8">
         <button onClick={addTask} className="btn-neon bg-accent-cyan/10 text-accent-cyan border-accent-cyan/30 text-xs px-6 py-2 flex items-center gap-2">
            <Plus size={14} /> `executor.submit(new Task())`
         </button>
      </div>

      <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col gap-12">
         
         {/* Blocking Queue */}
         <div className="glass p-8 rounded-[2.5rem] border-white/10 relative">
            <div className="absolute -top-3 left-8 bg-black px-4 py-1 border border-white/10 rounded-full text-[9px] font-black uppercase tracking-widest text-accent-yellow">
               BlockingQueue (Task Buffer)
            </div>
            
            <div className="w-full h-24 border-2 border-dashed border-white/20 rounded-2xl flex items-center p-4 gap-2 overflow-x-auto no-scrollbar">
               <AnimatePresence>
                  {taskQueue.map((id) => (
                     <motion.div 
                       key={id}
                       initial={{ x: -50, opacity: 0 }}
                       animate={{ x: 0, opacity: 1 }}
                       exit={{ scale: 0, opacity: 0 }}
                       className="min-w-[60px] h-full bg-accent-yellow/20 border border-accent-yellow text-accent-yellow rounded-xl flex flex-col items-center justify-center shadow-[0_0_20px_rgba(255,187,0,0.1)]"
                     >
                        <Activity size={16} className="mb-1" />
                        <span className="text-[8px] font-mono font-bold">TASK</span>
                     </motion.div>
                  ))}
               </AnimatePresence>
               {taskQueue.length === 0 && (
                  <div className="w-full text-center text-[10px] font-black uppercase text-gray-500 tracking-widest">
                     Queue Empty
                  </div>
               )}
            </div>
         </div>

         {/* Worker Pool */}
         <div className="glass p-8 rounded-[2.5rem] border-accent-cyan/20 bg-accent-cyan/5 relative flex-1">
            <div className="absolute -top-3 left-8 bg-black px-4 py-1 border border-accent-cyan/30 rounded-full text-[9px] font-black uppercase tracking-widest text-accent-cyan flex items-center gap-2">
               <Server size={12} /> ThreadPoolExecutor (Workers)
            </div>
            
            <div className="grid grid-cols-4 gap-6 mt-4 h-full">
               {workers.map(w => (
                  <div key={w.id} className={`rounded-2xl border-2 p-6 flex flex-col items-center justify-center gap-4 transition-all duration-500 ${w.state === 'RUNNING' ? 'bg-accent-cyan/10 border-accent-cyan shadow-[0_0_40px_rgba(0,242,255,0.2)]' : 'bg-black/60 border-white/10'}`}>
                     <div className="relative">
                        <Play size={48} className={w.state === 'RUNNING' ? 'text-accent-cyan animate-pulse' : 'text-gray-700'} />
                        {w.state === 'RUNNING' && (
                           <div className="absolute inset-0 border-4 border-t-accent-cyan border-accent-cyan/20 rounded-full animate-spin" />
                        )}
                     </div>
                     
                     <div className="text-center">
                        <h4 className="text-[12px] font-black uppercase text-white">Worker-{w.id}</h4>
                        <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${w.state === 'RUNNING' ? 'bg-accent-cyan/20 text-accent-cyan' : 'bg-white/10 text-gray-500'}`}>
                           {w.state}
                        </span>
                     </div>

                     <div className="h-16 w-full flex items-center justify-center">
                        <AnimatePresence mode="wait">
                           {w.activeTask ? (
                              <motion.div 
                                key="task"
                                initial={{ y: -20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: 20, opacity: 0 }}
                                className="w-full bg-accent-yellow/10 border border-accent-yellow/50 rounded-lg py-2 flex flex-col items-center"
                              >
                                 <Activity size={14} className="text-accent-yellow mb-1" />
                                 <span className="text-[8px] font-mono text-accent-yellow">Executing Task</span>
                              </motion.div>
                           ) : (
                              <motion.span 
                                key="idle"
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                className="text-[10px] font-black text-gray-600 uppercase"
                              >
                                 Waiting for task...
                              </motion.span>
                           )}
                        </AnimatePresence>
                     </div>
                  </div>
               ))}
            </div>
         </div>

      </div>
    </div>
  );
};

export default ThreadPoolVisualizer;
