import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu, Zap, Database, ArrowRight, Activity } from 'lucide-react';
import { useOSStore } from '../store/osStore';

const STAGES = [
  { id: 'IF', name: 'Instruction Fetch', color: 'bg-accent-cyan' },
  { id: 'ID', name: 'Instruction Decode', color: 'bg-accent-purple' },
  { id: 'EX', name: 'Execute (ALU)', color: 'bg-accent-green' },
  { id: 'MEM', name: 'Memory Access', color: 'bg-accent-yellow' },
  { id: 'WB', name: 'Write Back', color: 'bg-accent-red' }
];

const INSTRUCTIONS = [
  'MOV EAX, 0x1', 'ADD EBX, EAX', 'PUSH EBP', 
  'MOV EBP, ESP', 'CMP EAX, 0x0', 'JNE 0x0040', 
  'POP EBP', 'RET', 'LOAD R1, [M]', 'STORE R2, [M]'
];

const PipelineVisualizer = () => {
  const { isPaused, simSpeed } = useOSStore();
  const [pipeline, setPipeline] = useState([null, null, null, null, null]);

  useEffect(() => {
    if (isPaused) return;
    
    const interval = setInterval(() => {
      setPipeline(prev => {
        const next = [...prev];
        // Shift right
        for (let i = 4; i > 0; i--) {
          next[i] = next[i-1];
        }
        // Fetch new instruction (70% chance to fetch something, 30% pipeline bubble/stall)
        next[0] = Math.random() > 0.3 ? INSTRUCTIONS[Math.floor(Math.random() * INSTRUCTIONS.length)] : null;
        return next;
      });
    }, 1000 / simSpeed);

    return () => clearInterval(interval);
  }, [isPaused, simSpeed]);

  return (
    <div className="h-full flex flex-col gap-8 p-12 bg-black/20">
      <div className="text-center space-y-3 mb-8">
         <div className="text-accent-purple text-[10px] font-black uppercase tracking-[0.4em] flex items-center justify-center gap-2">
            <Cpu size={14} /> Hardware Architecture
         </div>
         <h2 className="text-5xl font-black tracking-tighter uppercase leading-none">CPU Instruction Pipeline</h2>
         <p className="text-gray-500 font-mono text-xs">Simulating 5-Stage RISC Pipeline execution flow.</p>
      </div>

      <div className="w-full max-w-6xl mx-auto glass p-12 rounded-[3rem] border-white/10 relative overflow-hidden flex flex-col gap-12">
        <div className="absolute inset-0 pointer-events-none opacity-5" style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

        {/* Global Clock Signal */}
        <div className="absolute top-6 left-8 flex items-center gap-3 bg-black/40 px-4 py-2 rounded-xl border border-white/5">
           <Activity size={16} className={`text-accent-cyan ${!isPaused && 'animate-spin'}`} style={{ animationDuration: `${2/simSpeed}s` }} />
           <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">System Clock Sync</span>
        </div>

        {/* The Pipeline Stages */}
        <div className="flex justify-between relative mt-8">
           {/* Connection Bus */}
           <div className="absolute top-1/2 left-0 w-full h-2 bg-black/50 -translate-y-1/2 rounded-full border border-white/5 overflow-hidden">
              <motion.div 
                className="w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent"
                animate={{ x: ['-100%', '100%'] }}
                transition={{ repeat: Infinity, duration: 2 / simSpeed, ease: "linear" }}
              />
           </div>

           {STAGES.map((stage, idx) => (
             <div key={stage.id} className="relative z-10 flex flex-col items-center gap-6">
                <div className="w-40 h-40 glass rounded-3xl border-2 border-white/10 flex flex-col items-center justify-center relative shadow-2xl bg-black/60">
                   {/* Active Glow */}
                   {pipeline[idx] && (
                     <div className={`absolute inset-0 ${stage.color} opacity-10 rounded-3xl animate-pulse`} />
                   )}
                   
                   <span className="text-[11px] font-black tracking-widest text-gray-500 uppercase mb-2">{stage.id}</span>
                   
                   <div className="h-12 flex items-center justify-center w-full px-4">
                      {pipeline[idx] ? (
                        <motion.div
                           initial={{ scale: 0.8, opacity: 0 }}
                           animate={{ scale: 1, opacity: 1 }}
                           className={`px-3 py-1.5 rounded-lg border text-[10px] font-mono font-bold whitespace-nowrap bg-black ${stage.color.replace('bg-', 'border-')} ${stage.color.replace('bg-', 'text-')}`}
                           style={{ boxShadow: `0 0 20px var(--tw-colors-${stage.color.replace('bg-', '')}-500, rgba(255,255,255,0.1))` }}
                        >
                           {pipeline[idx]}
                        </motion.div>
                      ) : (
                        <span className="text-[10px] font-mono italic text-gray-700">STALL</span>
                      )}
                   </div>
                </div>
                <div className="text-center">
                   <h3 className="text-sm font-black uppercase tracking-widest">{stage.name}</h3>
                </div>
             </div>
           ))}
        </div>

        {/* ALU and Registers Visualization Below Pipeline */}
        <div className="grid grid-cols-2 gap-12 mt-8">
           {/* ALU */}
           <div className="glass p-8 rounded-3xl border-white/5 flex items-center gap-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10"><Zap size={100} /></div>
              <div className={`w-24 h-24 rounded-2xl border-4 ${pipeline[2] ? 'border-accent-green bg-accent-green/10 shadow-[0_0_50px_rgba(0,255,136,0.3)]' : 'border-gray-800 bg-black'} flex items-center justify-center transition-all duration-300`}>
                 <span className="text-2xl font-black text-white">ALU</span>
              </div>
              <div className="space-y-2">
                 <h4 className="text-[10px] font-black uppercase tracking-widest text-accent-green">Arithmetic Logic Unit</h4>
                 <p className="text-xs text-gray-400 font-medium">Executes mathematical and logical operations defined in the ID stage.</p>
                 {pipeline[2] && <div className="text-[10px] font-mono text-white bg-white/10 px-2 py-1 rounded inline-block mt-2">OP: {pipeline[2].split(' ')[0]}</div>}
              </div>
           </div>

           {/* Registers */}
           <div className="glass p-8 rounded-3xl border-white/5 flex flex-col justify-center">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-accent-cyan mb-4 flex items-center gap-2">
                 <Database size={14} /> General Purpose Registers
              </h4>
              <div className="grid grid-cols-4 gap-4">
                 {['EAX', 'EBX', 'ECX', 'EDX'].map((reg, i) => (
                    <div key={reg} className="bg-black/50 border border-white/10 rounded-xl p-3 flex flex-col items-center">
                       <span className="text-[9px] font-black text-gray-500 mb-1">{reg}</span>
                       <span className="text-[11px] font-mono text-white">
                         0x{Math.floor(Math.random() * 0xFFFF).toString(16).toUpperCase().padStart(4, '0')}
                       </span>
                    </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default PipelineVisualizer;
