import React from 'react';
import { motion } from 'framer-motion';
import { X, Shield, Cpu, HardDrive, Database, Hash, List, Info } from 'lucide-react';
import { useOSStore, STATES } from '../store/osStore';
import { AppIcon } from './AppLogos';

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
      { label: 'EIP', value: `0x${(0x00400000 + Math.floor(p.progress * 100)).toString(16).toUpperCase()}` },
   ];

   return (
      <motion.div
         initial={{ width: 0, opacity: 0 }}
         animate={{ width: 400, opacity: 1 }}
         exit={{ width: 0, opacity: 0 }}
         className="h-full border-l border-white/5 bg-black/40 flex flex-col overflow-y-auto no-scrollbar shrink-0"
      >
         {/* Identity & Meta */}
         <div className="p-6 space-y-6 border-b border-white/5">
               <header className="space-y-1">
                  <div className="text-[10px] font-black text-accent-cyan tracking-[0.3em] uppercase">Kernel Object</div>
                  <h2 className="text-3xl font-black tracking-tighter uppercase leading-none flex items-center gap-4">
                     <AppIcon name={p.name} size={32} />
                     {p.name}
                  </h2>
               </header>

               <div className="space-y-6 flex-1">
                  <div className="flex items-center gap-4">
                     <div className="p-3 bg-accent-cyan/10 rounded-xl border border-accent-cyan/20">
                        <Hash size={20} className="text-accent-cyan" />
                     </div>
                     <div>
                        <div className="stat-label">Unique PID</div>
                        <div className="text-xl font-mono font-bold">{p.id}</div>
                     </div>
                  </div>

                  <div className="flex items-center gap-4">
                     <div className={`p-3 rounded-xl border ${p.state === STATES.RUNNING ? 'bg-accent-green/10 border-accent-green/20 text-accent-green' : 'bg-accent-yellow/10 border-accent-yellow/20 text-accent-yellow'}`}>
                        <Shield size={20} />
                     </div>
                     <div>
                        <div className="stat-label">Scheduling State</div>
                        <div className="text-xl font-bold uppercase tracking-tight">{p.state}</div>
                     </div>
                  </div>

                  <div className="flex items-center gap-4">
                     <div className="p-3 bg-accent-purple/10 rounded-xl border border-accent-purple/20">
                        <Database size={20} className="text-accent-purple" />
                     </div>
                     <div>
                        <div className="stat-label">Memory Mapping</div>
                        <div className="text-xl font-bold">{p.memory} MB</div>
                     </div>
                  </div>
               </div>

               <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-2 mt-4">
                  <div className="flex items-center gap-2 text-accent-cyan">
                     <Info size={14} />
                     <span className="text-[10px] font-bold uppercase">PCB Insight</span>
                  </div>
                  <p className="text-[10px] text-gray-500 leading-relaxed italic">
                     The PCB is a data structure in the kernel used to store all the information about a process.
                  </p>
               </div>
         </div>

         {/* Internal Context */}
         <div className="flex-1 p-6 space-y-8 overflow-y-auto no-scrollbar">
            <header className="flex justify-between items-center">
               <div className="flex items-center gap-3">
                  <div className="h-px w-6 bg-accent-cyan" />
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-400">Process Context</h3>
               </div>
               <button onClick={onClose} className="p-1 hover:bg-white/10 rounded text-gray-500 transition-colors">
                  <X size={16} />
               </button>
            </header>

            <section className="space-y-4">
               <h3 className="stat-label flex items-center gap-2">
                  <Cpu size={14} className="text-accent-green" />
                  CPU Registers
               </h3>
               <div className="grid grid-cols-3 gap-3">
                  {registers.map(reg => (
                     <div key={reg.label} className="p-3 bg-white/5 border border-white/10 rounded-xl flex flex-col">
                        <span className="text-[9px] font-black text-gray-500 mb-1 tracking-widest">{reg.label}</span>
                        <span className="text-xs font-mono text-accent-green drop-shadow-[0_0_8px_rgba(0,255,136,0.3)]">{reg.value}</span>
                     </div>
                  ))}
               </div>
            </section>

            <section className="space-y-4">
               <h3 className="stat-label flex items-center gap-2">
                  <List size={14} className="text-accent-yellow" />
                  Thread Table
               </h3>
               <div className="glass rounded-xl border-white/5 overflow-hidden">
                  <table className="w-full text-left text-[10px]">
                     <thead className="bg-white/5 text-gray-500 uppercase text-[8px] font-black">
                        <tr>
                           <th className="p-3">TID</th>
                           <th className="p-3">State</th>
                           <th className="p-3">Progress</th>
                        </tr>
                     </thead>
                     <tbody>
                        {p.threads.map(t => (
                           <tr key={t.id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                              <td className="p-3 font-mono text-accent-cyan">0x{t.id.toString(16).toUpperCase()}</td>
                              <td className="p-3">
                                 <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase ${t.state === STATES.RUNNING ? 'bg-accent-green/20 text-accent-green' : 'bg-gray-800 text-gray-500'}`}>
                                    {t.state}
                                 </span>
                              </td>
                              <td className="p-3">
                                 <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                    <motion.div
                                       className="h-full bg-accent-cyan"
                                       animate={{ width: `${t.progress}%` }}
                                    />
                                 </div>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </section>

            <section className="space-y-4">
               <h3 className="stat-label flex items-center gap-2">
                  <HardDrive size={14} className="text-accent-purple" />
                  Virtual Memory
               </h3>
               <div className="grid grid-cols-2 gap-2">
                  {[
                     { name: 'Stack', color: 'bg-accent-red', size: '15%' },
                     { name: 'Shared', color: 'bg-accent-yellow', size: '10%' },
                     { name: 'Heap', color: 'bg-accent-purple', size: '40%' },
                     { name: 'Code', color: 'bg-accent-green', size: '35%' },
                  ].map(seg => (
                     <div key={seg.name} className="space-y-2">
                        <div className="flex justify-between text-[8px] font-bold">
                           <span className="text-gray-500 uppercase">{seg.name}</span>
                           <span>{seg.size}</span>
                        </div>
                        <motion.div
                           initial={{ height: 0 }}
                           animate={{ height: 24 }}
                           className={`${seg.color} opacity-40 rounded border border-white/10`}
                        />
                     </div>
                  ))}
               </div>
            </section>
         </div>
      </motion.div>
   );
};

export default PCBPanel;
