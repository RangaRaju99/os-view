import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Unlock, AlertTriangle, Play } from 'lucide-react';

const ConcurrencyVisualizer = () => {
  const [mutexState, setMutexState] = useState('UNLOCKED'); // UNLOCKED, LOCKED, DEADLOCK
  const [threadA, setThreadA] = useState('RUNNING'); // RUNNING, WAITING, BLOCKED
  const [threadB, setThreadB] = useState('RUNNING'); // RUNNING, WAITING, BLOCKED

  const simulateMutex = () => {
    setMutexState('LOCKED');
    setThreadA('IN_CRITICAL_SECTION');
    setThreadB('BLOCKED');
    
    setTimeout(() => {
      setMutexState('UNLOCKED');
      setThreadA('RUNNING');
      setThreadB('IN_CRITICAL_SECTION');
      
      setTimeout(() => {
        setThreadB('RUNNING');
      }, 3000);
    }, 3000);
  };

  const simulateDeadlock = () => {
    setMutexState('DEADLOCK');
    setThreadA('HOLDING_L1_WAITING_L2');
    setThreadB('HOLDING_L2_WAITING_L1');
  };

  const reset = () => {
    setMutexState('UNLOCKED');
    setThreadA('RUNNING');
    setThreadB('RUNNING');
  };

  return (
    <div className="h-full flex flex-col gap-8 p-12 bg-black/20 overflow-y-auto no-scrollbar">
      <div className="text-center space-y-3 mb-4">
         <div className="text-accent-red text-[10px] font-black uppercase tracking-[0.4em] flex items-center justify-center gap-2">
            <Lock size={14} /> Thread Synchronization
         </div>
         <h2 className="text-5xl font-black tracking-tighter uppercase leading-none">Concurrency & Locks</h2>
         <p className="text-gray-500 font-mono text-xs">Visualizing Mutex, Critical Sections, and Circular Deadlocks.</p>
      </div>

      <div className="flex gap-4 justify-center mb-8">
         <button onClick={simulateMutex} className="btn-neon bg-accent-cyan/10 text-accent-cyan border-accent-cyan/30 text-xs px-6 py-2">
            Simulate Mutex Acquisition
         </button>
         <button onClick={simulateDeadlock} className="btn-neon bg-accent-red/10 text-accent-red border-accent-red/30 text-xs px-6 py-2">
            Trigger Circular Deadlock
         </button>
         <button onClick={reset} className="btn-neon bg-white/5 text-gray-400 border-white/10 text-xs px-6 py-2">
            Reset State
         </button>
      </div>

      <div className="flex-1 glass rounded-[3rem] border-white/10 p-12 relative flex items-center justify-center gap-16 overflow-hidden">
         {mutexState === 'DEADLOCK' && (
           <motion.div 
             initial={{ opacity: 0 }} animate={{ opacity: 0.1 }} 
             className="absolute inset-0 bg-accent-red"
           />
         )}

         {/* Thread A Container */}
         <div className="flex flex-col items-center gap-6 z-10 w-64">
            <h3 className="stat-label">Thread A</h3>
            <motion.div 
               animate={{ 
                 y: threadA === 'IN_CRITICAL_SECTION' ? 50 : 0,
                 scale: threadA === 'IN_CRITICAL_SECTION' ? 1.1 : 1,
                 borderColor: threadA === 'BLOCKED' ? 'rgba(255,0,0,0.5)' : 'rgba(0,242,255,0.5)'
               }}
               className={`w-full h-32 glass rounded-2xl border flex items-center justify-center relative overflow-hidden ${threadA === 'IN_CRITICAL_SECTION' ? 'bg-accent-cyan/20' : 'bg-black/50'}`}
            >
               <span className="text-[10px] font-black uppercase">{threadA.replace(/_/g, ' ')}</span>
               {threadA === 'HOLDING_L1_WAITING_L2' && (
                  <div className="absolute top-2 right-2 text-accent-cyan"><Lock size={16}/> L1</div>
               )}
            </motion.div>
         </div>

         {/* The Critical Section / Locks */}
         <div className="flex flex-col items-center gap-8 z-10 w-80">
            {mutexState === 'DEADLOCK' ? (
               <motion.div 
                 initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                 className="glass p-8 rounded-full border-accent-red shadow-[0_0_50px_rgba(255,0,0,0.4)] flex flex-col items-center justify-center relative"
               >
                  <AlertTriangle size={64} className="text-accent-red animate-pulse mb-4" />
                  <span className="text-xs font-black uppercase text-accent-red text-center">Circular Dependency Detected</span>
                  
                  {/* Deadlock arrows */}
                  <svg className="absolute -left-16 top-1/2 -translate-y-1/2 w-16 h-16 pointer-events-none">
                     <path d="M 64,32 Q 32,0 0,32" fill="none" stroke="red" strokeWidth="2" strokeDasharray="4 4" />
                     <polygon points="0,32 8,24 8,40" fill="red" />
                  </svg>
                  <svg className="absolute -right-16 top-1/2 -translate-y-1/2 w-16 h-16 pointer-events-none">
                     <path d="M 0,32 Q 32,64 64,32" fill="none" stroke="red" strokeWidth="2" strokeDasharray="4 4" />
                     <polygon points="64,32 56,24 56,40" fill="red" />
                  </svg>
               </motion.div>
            ) : (
               <div className={`w-full h-48 glass rounded-[2.5rem] border-2 flex flex-col items-center justify-center transition-all duration-500 ${mutexState === 'LOCKED' ? 'border-accent-yellow shadow-[0_0_40px_rgba(255,187,0,0.2)] bg-accent-yellow/5' : 'border-accent-green shadow-[0_0_40px_rgba(0,255,136,0.1)] bg-accent-green/5'}`}>
                  {mutexState === 'LOCKED' ? (
                     <Lock size={48} className="text-accent-yellow mb-4" />
                  ) : (
                     <Unlock size={48} className="text-accent-green mb-4" />
                  )}
                  <span className="text-[11px] font-black uppercase tracking-widest">{mutexState === 'LOCKED' ? 'Critical Section Locked' : 'Critical Section Open'}</span>
               </div>
            )}
         </div>

         {/* Thread B Container */}
         <div className="flex flex-col items-center gap-6 z-10 w-64">
            <h3 className="stat-label">Thread B</h3>
            <motion.div 
               animate={{ 
                 y: threadB === 'IN_CRITICAL_SECTION' ? 50 : 0,
                 scale: threadB === 'IN_CRITICAL_SECTION' ? 1.1 : 1,
                 borderColor: threadB === 'BLOCKED' ? 'rgba(255,0,0,0.5)' : 'rgba(0,242,255,0.5)'
               }}
               className={`w-full h-32 glass rounded-2xl border flex items-center justify-center relative overflow-hidden ${threadB === 'IN_CRITICAL_SECTION' ? 'bg-accent-cyan/20' : 'bg-black/50'}`}
            >
               <span className="text-[10px] font-black uppercase text-center px-4">{threadB.replace(/_/g, ' ')}</span>
               {threadB === 'HOLDING_L2_WAITING_L1' && (
                  <div className="absolute top-2 left-2 text-accent-purple"><Lock size={16}/> L2</div>
               )}
            </motion.div>
         </div>
      </div>
    </div>
  );
};

export default ConcurrencyVisualizer;
