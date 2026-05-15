import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOSStore } from '../store/osStore';
import { AlertTriangle, Zap, ArrowRight, Save, Cpu, Play } from 'lucide-react';

const InterruptOverlay = () => {
  const { interruptCount, isPaused, togglePause } = useOSStore();
  const [show, setShow] = useState(false);
  const [step, setStep] = useState(0);

  // Trigger overlay when interrupt count changes
  useEffect(() => {
    if (interruptCount > 0) {
      if (!isPaused) togglePause(); // Force pause
      setShow(true);
      setStep(0);
      
      // Auto-advance sequence
      const sequence = [
        setTimeout(() => setStep(1), 1000), // Halt CPU
        setTimeout(() => setStep(2), 2500), // Save Registers to PCB
        setTimeout(() => setStep(3), 4000), // Run ISR
        setTimeout(() => setStep(4), 5500), // Restore & Resume
        setTimeout(() => setShow(false), 7000) // Close
      ];
      
      return () => sequence.forEach(clearTimeout);
    }
  }, [interruptCount]);

  if (!show) return null;

  const steps = [
    { title: "HARDWARE INTERRUPT RECEIVED", icon: AlertTriangle, desc: "A hardware signal has preempted the CPU. All pipelines halted." },
    { title: "CPU STATE HALTED", icon: Cpu, desc: "The current executing thread is paused immediately." },
    { title: "SAVING CONTEXT TO PCB", icon: Save, desc: "Registers (PC, SP, EAX) are flushed to the Process Control Block." },
    { title: "EXECUTING ISR", icon: Zap, desc: "Jumping to the Interrupt Service Routine vector address." },
    { title: "RESUMING SCHEDULER", icon: Play, desc: "ISR complete. OS Scheduler takes control to select the next thread." }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-md"
    >
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
         <motion.div 
           animate={{ opacity: [0, 0.2, 0] }}
           transition={{ repeat: Infinity, duration: 1 }}
           className="w-full h-full bg-accent-yellow"
         />
      </div>

      <motion.div 
        initial={{ scale: 0.9, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        className="w-full max-w-4xl glass rounded-3xl border-2 border-accent-yellow/50 shadow-[0_0_100px_rgba(255,187,0,0.3)] overflow-hidden"
      >
        <header className="bg-accent-yellow/10 border-b border-accent-yellow/30 p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-accent-yellow text-black rounded-xl flex items-center justify-center animate-pulse">
            <AlertTriangle size={24} />
          </div>
          <div>
            <h2 className="text-3xl font-black text-accent-yellow uppercase tracking-tighter">Interrupt Sequence</h2>
            <div className="text-[10px] text-accent-yellow/70 font-mono font-bold tracking-widest">IRQ_SIGNAL_DETECTED</div>
          </div>
        </header>

        <div className="p-10 flex gap-6">
           <div className="flex flex-col gap-6 w-1/3 border-r border-white/10 pr-6">
              {steps.map((s, i) => (
                <div key={i} className={`flex items-center gap-4 transition-all duration-500 ${i === step ? 'opacity-100 scale-105' : i < step ? 'opacity-40 text-accent-green' : 'opacity-20'}`}>
                   <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${i === step ? 'bg-accent-yellow/20 border-accent-yellow text-accent-yellow' : i < step ? 'bg-accent-green/20 border-accent-green text-accent-green' : 'bg-white/5 border-white/10 text-white'}`}>
                      <s.icon size={14} />
                   </div>
                   <div className="flex-1">
                      <div className="text-[10px] font-black uppercase">{s.title}</div>
                   </div>
                </div>
              ))}
           </div>

           <div className="flex-1 flex flex-col items-center justify-center relative">
              {step === 2 && (
                 <motion.div 
                   initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }}
                   className="flex items-center gap-8 text-center"
                 >
                    <div className="glass p-6 rounded-2xl border-white/10">
                       <Cpu size={32} className="text-accent-cyan mx-auto mb-2" />
                       <span className="text-[10px] font-black uppercase">CPU Registers</span>
                    </div>
                    <motion.div animate={{ x: [0, 20, 0] }} transition={{ repeat: Infinity, duration: 1 }}>
                       <ArrowRight size={24} className="text-accent-yellow" />
                    </motion.div>
                    <div className="glass p-6 rounded-2xl border-accent-yellow/30 bg-accent-yellow/5">
                       <Save size={32} className="text-accent-yellow mx-auto mb-2" />
                       <span className="text-[10px] font-black uppercase text-accent-yellow">PCB Memory</span>
                    </div>
                 </motion.div>
              )}
              {step === 3 && (
                 <motion.div 
                   initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                   className="glass p-12 rounded-full border-accent-purple/50 bg-accent-purple/10 flex flex-col items-center justify-center"
                 >
                    <Zap size={48} className="text-accent-purple animate-pulse mb-4" />
                    <span className="text-lg font-black uppercase tracking-widest text-accent-purple">Interrupt Handler Active</span>
                 </motion.div>
              )}
           </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default InterruptOverlay;
