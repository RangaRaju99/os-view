import React from 'react';
import { motion } from 'framer-motion';
import { X, Shield, Cpu, HardDrive, Database, Hash } from 'lucide-react';
import { useOSStore } from '../store/osStore';

const PCBPanel = ({ pid, onClose }) => {
  const { processes } = useOSStore();
  const p = processes.find(proc => proc.id === pid);

  if (!p) return null;

  const registers = [
    { label: 'EAX', value: `0x${(Math.random() * 0xFFFFFF).toString(16).toUpperCase()}` },
    { label: 'EBX', value: `0x${(Math.random() * 0xFFFFFF).toString(16).toUpperCase()}` },
    { label: 'ECX', value: `0x${(Math.random() * 0xFFFFFF).toString(16).toUpperCase()}` },
    { label: 'EDX', value: `0x${(Math.random() * 0xFFFFFF).toString(16).toUpperCase()}` },
    { label: 'ESP', value: `0x${(0x7FFFFFFF - Math.floor(Math.random() * 1000)).toString(16).toUpperCase()}` },
    { label: 'EBP', value: `0x${(0x7FFFFFFF - 2000).toString(16).toUpperCase()}` },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-8 bg-black/60 backdrop-blur-sm"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="w-full max-w-4xl glass rounded-3xl border border-white/20 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden flex"
      >
        {/* Left Side: Info */}
        <div className="w-1/3 border-r border-white/10 p-8 space-y-8 bg-black/20">
          <header className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-black text-accent-cyan tracking-tighter uppercase">{p.name}</h2>
              <p className="text-xs font-mono text-gray-500 mt-1">PROCESS CONTROL BLOCK</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-gray-500 hover:text-white transition-colors">
              <X size={20} />
            </button>
          </header>

          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-accent-cyan/10 rounded-xl">
                <Hash size={20} className="text-accent-cyan" />
              </div>
              <div>
                <div className="stat-label">Process ID</div>
                <div className="text-xl font-mono font-bold">{p.id}</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-accent-yellow/10 rounded-xl">
                <Shield size={20} className="text-accent-yellow" />
              </div>
              <div>
                <div className="stat-label">State</div>
                <div className="text-xl font-bold text-accent-yellow">{p.state}</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-accent-purple/10 rounded-xl">
                <HardDrive size={20} className="text-accent-purple" />
              </div>
              <div>
                <div className="stat-label">Memory Limit</div>
                <div className="text-xl font-bold">{p.memory} MB</div>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-white/5">
             <h3 className="stat-label mb-4">Educational Note</h3>
             <p className="text-xs text-gray-500 leading-relaxed italic">
               "The PCB contains all the information needed by the OS to manage the process, allowing for 
               state saving and restoration during context switches."
             </p>
          </div>
        </div>

        {/* Right Side: Visuals */}
        <div className="flex-1 p-8 space-y-8">
          <section>
            <h3 className="stat-label mb-4 flex items-center gap-2">
              <Cpu size={14} className="text-accent-green" />
              CPU Registers (Context)
            </h3>
            <div className="grid grid-cols-3 gap-4">
              {registers.map(reg => (
                <div key={reg.label} className="p-4 bg-white/5 border border-white/5 rounded-2xl flex flex-col items-center">
                  <span className="text-[10px] font-bold text-gray-500 mb-1">{reg.label}</span>
                  <span className="text-xs font-mono text-accent-green">{reg.value}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="stat-label mb-4 flex items-center gap-2">
              <Database size={14} className="text-accent-purple" />
              Memory Layout Mapping
            </h3>
            <div className="space-y-3">
              {[
                { name: 'Code Segment', size: '20%', color: 'bg-accent-green' },
                { name: 'Data Section', size: '10%', color: 'bg-accent-cyan' },
                { name: 'Heap (Dynamic)', size: '40%', color: 'bg-accent-purple' },
                { name: 'Stack (Execution)', size: '30%', color: 'bg-accent-red' },
              ].map(segment => (
                <div key={segment.name} className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold">
                    <span>{segment.name}</span>
                    <span className="text-gray-500">0x...{Math.floor(Math.random()*0xFFFF).toString(16).toUpperCase()}</span>
                  </div>
                  <div className="h-4 bg-white/5 rounded-lg overflow-hidden flex border border-white/5">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: segment.size }}
                      className={`h-full ${segment.color} opacity-40`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default PCBPanel;
