import React, { useState } from 'react';
import { useOSStore, STATES } from '../store/osStore';
import { AppIcon } from './AppLogos';
import { Activity, Trash2, ExternalLink, ChevronDown, ChevronRight, Hash, Database } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ProcessItem = ({ process, onSelect }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { killProcess } = useOSStore();

  const getStatusColor = (state) => {
    switch(state) {
      case STATES.RUNNING: return 'text-accent-green';
      case STATES.READY: return 'text-accent-yellow';
      case STATES.BLOCKED: return 'text-accent-red';
      case STATES.WAITING: return 'text-accent-purple';
      default: return 'text-gray-500';
    }
  };

  const getStatusBg = (state) => {
    switch(state) {
      case STATES.RUNNING: return 'bg-accent-green/10';
      case STATES.READY: return 'bg-accent-yellow/10';
      case STATES.BLOCKED: return 'bg-accent-red/10';
      case STATES.WAITING: return 'bg-accent-purple/10';
      default: return 'bg-white/5';
    }
  };

  return (
    <motion.div 
      layout
      className="glass-card !p-0 overflow-hidden border-white/5 group"
    >
      <div className="p-3 flex items-center gap-3">
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1 hover:bg-white/5 rounded text-gray-500"
        >
          {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>
        
        <AppIcon name={process.name} size={18} />
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold truncate">{process.name}</span>
            <span className="text-[9px] font-mono text-gray-600">PID:{process.id}</span>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <div className={`text-[8px] px-1.5 py-0.5 rounded-full font-black uppercase ${getStatusBg(process.state)} ${getStatusColor(process.state)}`}>
              {process.state}
            </div>
            <span className="text-[9px] text-gray-500">{process.threads.length} Threads</span>
          </div>
        </div>

        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => onSelect(process.id)}
            className="p-1.5 hover:text-accent-cyan text-gray-500"
          >
            <ExternalLink size={12} />
          </button>
          <button 
            onClick={() => killProcess(process.id)}
            className="p-1.5 hover:text-accent-red text-gray-500"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div 
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="border-t border-white/5 bg-black/20"
          >
            <div className="p-3 space-y-2">
              {process.threads.map(thread => (
                <div key={thread.id} className="flex items-center justify-between pl-6 text-[10px]">
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${thread.state === STATES.RUNNING ? 'bg-accent-green animate-pulse' : 'bg-gray-600'}`} />
                    <span className="text-gray-400 font-medium">{thread.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`font-mono text-[8px] ${getStatusColor(thread.state)}`}>{thread.state}</span>
                    <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden">
                       <motion.div 
                         className="h-full bg-accent-cyan/50" 
                         animate={{ width: `${thread.progress}%` }}
                       />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const TaskManager = ({ onSelectProcess }) => {
  const { processes, cpuUsage, ramUsage } = useOSStore();

  const activeProcesses = processes.filter(p => p.state !== STATES.TERMINATED);

  return (
    <div className="flex flex-col h-full gap-6">
      <header className="space-y-4">
        <h2 className="stat-label flex items-center gap-2">
          <Activity size={14} className="text-accent-cyan" />
          Hardware Monitor
        </h2>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="glass p-3 rounded-2xl border-white/5">
            <div className="flex items-center gap-2 mb-1">
              <Hash size={10} className="text-accent-cyan" />
              <span className="text-[8px] uppercase font-bold text-gray-500">CPU Usage</span>
            </div>
            <div className="text-lg font-mono font-bold">{cpuUsage.toFixed(1)}%</div>
          </div>
          <div className="glass p-3 rounded-2xl border-white/5">
            <div className="flex items-center gap-2 mb-1">
              <Database size={10} className="text-accent-purple" />
              <span className="text-[8px] uppercase font-bold text-gray-500">RAM Load</span>
            </div>
            <div className="text-lg font-mono font-bold">{(ramUsage / 1024).toFixed(1)} GB</div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col gap-4 overflow-hidden">
        <h2 className="stat-label">Active Processes ({activeProcesses.length})</h2>
        <div className="flex-1 overflow-y-auto space-y-3 pr-2 no-scrollbar">
          {activeProcesses.map((p) => (
            <ProcessItem key={p.id} process={p} onSelect={onSelectProcess} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default TaskManager;
