import React from 'react';
import { useOSStore, STATES } from '../store/osStore';
import { Activity, Trash2, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';

const TaskManager = ({ onSelectProcess }) => {
  const { processes, cpuUsage, ramUsage, killProcess } = useOSStore();

  const activeProcesses = processes.filter(p => p.state !== STATES.TERMINATED);

  return (
    <div className="flex flex-col h-full gap-6">
      <header className="space-y-4">
        <h2 className="stat-label flex items-center gap-2">
          <Activity size={14} className="text-accent-cyan" />
          Resource Monitor
        </h2>
        
        <div className="space-y-4">
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] uppercase font-bold text-gray-500">
              <span>CPU Load</span>
              <span className="text-accent-cyan">{cpuUsage}%</span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
              <motion.div 
                animate={{ width: `${cpuUsage}%` }}
                className="h-full bg-accent-cyan shadow-[0_0_10px_rgba(0,242,255,0.5)]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[10px] uppercase font-bold text-gray-500">
              <span>RAM Allocation</span>
              <span className="text-accent-purple">{(ramUsage / 1024).toFixed(1)} GB</span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
              <motion.div 
                animate={{ width: `${(ramUsage / 8192) * 100}%` }}
                className="h-full bg-accent-purple shadow-[0_0_10px_rgba(112,0,255,0.5)]"
              />
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col gap-4 overflow-hidden">
        <h2 className="stat-label">Process List ({activeProcesses.length})</h2>
        <div className="flex-1 overflow-y-auto space-y-2 pr-2">
          {activeProcesses.map((p) => (
            <motion.div 
              layout
              key={p.id}
              className="glass-card group hover:bg-white/10"
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <div className="text-xs font-bold truncate">{p.name}</div>
                  <div className="text-[10px] font-mono text-gray-500">PID: {p.id}</div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => onSelectProcess(p.id)}
                    className="p-1 hover:text-accent-cyan text-gray-500"
                  >
                    <ExternalLink size={12} />
                  </button>
                  <button 
                    onClick={() => killProcess(p.id)}
                    className="p-1 hover:text-accent-red text-gray-500"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between mt-3">
                <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase ${
                  p.state === STATES.RUNNING ? 'bg-accent-green/20 text-accent-green' : 
                  p.state === STATES.READY ? 'bg-accent-yellow/20 text-accent-yellow' : 
                  'bg-white/5 text-gray-500'
                }`}>
                  {p.state}
                </span>
                <span className="text-[10px] font-mono text-gray-400">{p.memory} MB</span>
              </div>

              {p.state === STATES.RUNNING && (
                <div className="mt-2 h-0.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${p.progress}%` }}
                    className="h-full bg-accent-green"
                  />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TaskManager;
