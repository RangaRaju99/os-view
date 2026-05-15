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
         initial={{ opacity: 0 }}
         animate={{ opacity: 1 }}
         exit={{ opacity: 0 }}
         className="fixed inset-0 z-50 flex items-center justify-center p-8 bg-black/80 backdrop-blur-md"
      >
         <motion.div
            initial={{ scale: 0.9, y: 50, rotateX: 10 }}
            animate={{ scale: 1, y: 0, rotateX: 0 }}
            exit={{ scale: 0.9, y: 50, rotateX: 10 }}
            className="w-full max-w-5xl glass rounded-3xl border border-white/20 shadow-[0_0_100px_rgba(0,0,0,0.8)] overflow-hidden flex h-[80vh]"
         >
            {/* Left Side: Identity & Meta */}
            <div className="w-80 border-r border-white/10 p-8 space-y-8 bg-black/40 flex flex-col">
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

               <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-2">
                  <div className="flex items-center gap-2 text-accent-cyan">
                     <Info size={14} />
                     <span className="text-[10px] font-bold uppercase">PCB Insight</span>
                  </div>
                  <p className="text-[10px] text-gray-500 leading-relaxed italic">
                     The PCB is a data structure in the kernel used to store all the information about a process.
                     When context switching happens, the OS saves the CPU registers here.
                  </p>
               </div>
            </div>

            {/* Right Side: Registers & Memory */}
            <div className="flex-1 p-10 space-y-10 overflow-y-auto no-scrollbar">
               <header className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                     <div className="h-px w-8 bg-accent-cyan" />
                     <h3 className="text-sm font-black uppercase tracking-[0.2em] text-gray-400">Process Internal Context</h3>
                  </div>
                  <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-gray-500 transition-colors">
                     <X size={24} />
                  </button>
               </header>

               <section className="space-y-4">
                  <h3 className="stat-label flex items-center gap-2">
                     <Cpu size={14} className="text-accent-green" />
                     CPU Register Snapshot
                  </h3>
                  <div className="grid grid-cols-3 gap-4">
                     {registers.map(reg => (
                        <div key={reg.label} className="p-4 bg-white/5 border border-white/10 rounded-2xl flex flex-col">
                           <span className="text-[9px] font-black text-gray-500 mb-1 tracking-widest">{reg.label}</span>
                           <span className="text-sm font-mono text-accent-green drop-shadow-[0_0_8px_rgba(0,255,136,0.3)]">{reg.value}</span>
                        </div>
                     ))}
                  </div>
               </section>

               <section className="space-y-4">
                  <h3 className="stat-label flex items-center gap-2">
                     <List size={14} className="text-accent-yellow" />
                     Thread Table
                  </h3>
                  <div className="glass rounded-2xl border-white/5 overflow-hidden">
                     <table className="w-full text-left text-[11px]">
                        <thead className="bg-white/5 text-gray-500 uppercase text-[9px] font-black">
                           <tr>
                              <th className="p-4">TID</th>
                              <th className="p-4">Label</th>
                              <th className="p-4">State</th>
                              <th className="p-4">Progress</th>
                           </tr>
                        </thead>
                        <tbody>
                           {p.threads.map(t => (
                              <tr key={t.id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                                 <td className="p-4 font-mono text-accent-cyan">0x{t.id.toString(16).toUpperCase()}</td>
                                 <td className="p-4 font-bold">{t.name}</td>
                                 <td className="p-4">
                                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${t.state === STATES.RUNNING ? 'bg-accent-green/20 text-accent-green' : 'bg-gray-800 text-gray-500'}`}>
                                       {t.state}
                                    </span>
                                 </td>
                                 <td className="p-4 w-40">
                                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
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
                     Virtual Memory Address Space
                  </h3>
                  <div className="grid grid-cols-4 gap-2">
                     {[
                        { name: 'Stack', color: 'bg-accent-red', size: '15%' },
                        { name: 'Shared', color: 'bg-accent-yellow', size: '10%' },
                        { name: 'Heap', color: 'bg-accent-purple', size: '40%' },
                        { name: 'Code', color: 'bg-accent-green', size: '35%' },
                     ].map(seg => (
                        <div key={seg.name} className="space-y-2">
                           <div className="flex justify-between text-[9px] font-bold">
                              <span className="text-gray-500 uppercase">{seg.name}</span>
                              <span>{seg.size}</span>
                           </div>
                           <motion.div
                              initial={{ height: 0 }}
                              animate={{ height: 40 }}
                              className={`${seg.color} opacity-40 rounded-lg border border-white/10`}
                           />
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
