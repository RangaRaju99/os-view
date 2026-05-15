import React, { useState } from 'react';
import { useOSStore, STATES } from './store/osStore';
import { useSimulationLoop } from './hooks/useSimulationLoop';
import { 
  Play, Pause, RotateCcw, Plus, Activity, Cpu, 
  Layers, Info, Terminal as TerminalIcon,
  X, ChevronRight, Settings, Sparkles, Zap, Hash,
  Monitor, Bell, HardDrive, MousePointer, Power, Database, Lock, Server
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Components
import PCBPanel from './components/PCBPanel';
import SchedulerVisualizer from './components/SchedulerVisualizer';
import TaskManager from './components/TaskManager';
import ArchitectureMap from './components/ArchitectureMap';
import ExecutionTimeline from './components/ExecutionTimeline';
import InterruptOverlay from './components/InterruptOverlay';
import PipelineVisualizer from './components/PipelineVisualizer';
import MemoryVisualizer from './components/MemoryVisualizer';
import ConcurrencyVisualizer from './components/ConcurrencyVisualizer';
import JvmMappingVisualizer from './components/JvmMappingVisualizer';
import JvmMemoryVisualizer from './components/JvmMemoryVisualizer';
import ThreadPoolVisualizer from './components/ThreadPoolVisualizer';
import TopNavBar from './components/TopNavBar';



function App() {
  useSimulationLoop();
  const { 
    processes, isPaused, togglePause, tick, killAll,
    addProcess, systemTime, schedulerAlgo, setAlgo,
    simSpeed, setSimSpeed, logs, contextSwitchCount, 
    cpuUsage, interruptCount, ioWaitCount, triggerInterrupt
  } = useOSStore();

  const [selectedPid, setSelectedPid] = useState(null);
  const [showHero, setShowHero] = useState(true);
  const [activeView, setActiveView] = useState('dashboard'); // 'dashboard' | 'architecture' | 'timeline'

  const formatTime = (ms) => {
    const seconds = Math.floor(ms / 1000);
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}:${(ms % 1000).toString().substring(0, 2)}`;
  };

  return (
    <div className="flex flex-col h-screen w-full bg-black text-gray-300 font-sans overflow-hidden">
      <TopNavBar />
      <div className="flex flex-1 overflow-hidden relative">

      {/* Sidebar: Process Explorer & Views */}
      <aside className="w-80 glass border-r border-white/10 p-6 flex flex-col gap-8 z-10 overflow-y-auto no-scrollbar shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-[10px] font-black uppercase tracking-widest text-gray-500">Explorer</h2>
          <button onClick={() => addProcess('NewProc.exe', 5)} className="p-1 hover:bg-white/10 rounded text-accent-cyan">
             <Plus size={14} />
          </button>
        </div>

        {/* View Switcher Tabs */}
        <nav className="flex flex-col gap-2 bg-white/5 p-2 rounded-2xl border border-white/5">
           {[
             { id: 'dashboard', label: 'Monitor', icon: Activity },
             { id: 'architecture', label: 'Topology', icon: Monitor },
             { id: 'timeline', label: 'Timeline', icon: Layers },
             { id: 'pipeline', label: 'Pipeline', icon: Cpu },
             { id: 'memory', label: 'Memory', icon: Database },
             { id: 'concurrency', label: 'Locks', icon: Lock },
             { id: 'jvm', label: 'JVM Thread Map', icon: Hash },
             { id: 'jvmmemory', label: 'JVM Memory', icon: Database },
             { id: 'threadpool', label: 'Executors', icon: Server }
           ].map(view => (
             <button
               key={view.id}
               onClick={() => setActiveView(view.id)}
               className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-[11px] font-black uppercase tracking-widest ${
                 activeView === view.id 
                 ? 'bg-accent-cyan/10 border border-accent-cyan/30 text-accent-cyan shadow-lg' 
                 : 'text-gray-500 hover:text-white hover:bg-white/5'
               }`}
             >
               <view.icon size={16} />
               {view.label}
             </button>
           ))}
        </nav>

        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar">
           <TaskManager onSelectProcess={setSelectedPid} />
        </div>
      </aside>

      {/* Main Core Viewport */}
      <main className="flex-1 flex flex-col min-w-0 bg-[radial-gradient(circle_at_center,#111422_0%,#05060a_100%)]">
        {/* Hardware Monitor Header */}
        <header className="h-24 border-b border-white/5 flex items-center justify-between px-12 backdrop-blur-2xl bg-black/50 z-20">
          <div className="flex gap-16">
            <div className="flex flex-col gap-1">
              <span className="stat-label">Uptime Counter</span>
              <span className="stat-value text-3xl tracking-tighter">{formatTime(systemTime)}</span>
            </div>
            <div className="flex flex-col gap-1 border-l border-white/10 pl-16">
              <span className="stat-label">Hardware Interrupts</span>
              <span className="stat-value text-3xl text-accent-yellow">{interruptCount}</span>
            </div>
            <div className="flex flex-col gap-1 border-l border-white/10 pl-16">
              <span className="stat-label">I/O Wait Latency</span>
              <span className="stat-value text-3xl text-accent-purple">{ioWaitCount}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
             <div className="flex flex-col items-end">
                <span className="text-[10px] font-black text-accent-green uppercase tracking-widest">CPU LOAD</span>
                <span className="text-2xl font-mono font-bold text-accent-green">{cpuUsage.toFixed(1)}%</span>
             </div>
             <div className="w-16 h-16 rounded-full border-4 border-accent-green/20 border-t-accent-green animate-spin" />
          </div>
        </header>

        {/* Visualizer Area */}
        <div className="flex-1 relative p-8 overflow-hidden">
          <AnimatePresence mode="wait">
            {activeView === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full"
              >
                <SchedulerVisualizer />
              </motion.div>
            )}
            {activeView === 'architecture' && (
              <motion.div 
                key="architecture"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="h-full"
              >
                <ArchitectureMap />
              </motion.div>
            )}
            {activeView === 'timeline' && (
              <motion.div 
                key="timeline"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="h-full"
              >
                <ExecutionTimeline />
              </motion.div>
            )}
            {activeView === 'pipeline' && (
              <motion.div 
                key="pipeline"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                className="h-full"
              >
                <PipelineVisualizer />
              </motion.div>
            )}
            {activeView === 'memory' && (
              <motion.div 
                key="memory"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="h-full"
              >
                <MemoryVisualizer />
              </motion.div>
            )}
            {activeView === 'concurrency' && (
              <motion.div 
                key="concurrency"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="h-full"
              >
                <ConcurrencyVisualizer />
              </motion.div>
            )}
            {activeView === 'jvm' && (
              <motion.div 
                key="jvm"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="h-full"
              >
                <JvmMappingVisualizer />
              </motion.div>
            )}
            {activeView === 'jvmmemory' && (
              <motion.div 
                key="jvmmemory"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="h-full"
              >
                <JvmMemoryVisualizer />
              </motion.div>
            )}
            {activeView === 'threadpool' && (
              <motion.div 
                key="threadpool"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full"
              >
                <ThreadPoolVisualizer />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Educational Logic Footer */}
        <footer className="h-48 glass border-t border-white/10 flex">
          <div className="w-[400px] p-6 border-r border-white/10 overflow-y-auto no-scrollbar bg-black/40">
            <div className="flex items-center gap-3 mb-4 text-accent-cyan">
              <TerminalIcon size={16} />
              <span className="text-[11px] font-black uppercase tracking-widest">Hardware Abstraction Layer</span>
            </div>
            <div className="font-mono text-[10px] space-y-2">
              {logs.map((log, i) => (
                <div key={i} className={i === 0 ? "text-accent-cyan" : "text-gray-500"}>
                  <span className="opacity-30">{`[0x${(i*16).toString(16).toUpperCase()}]`}</span> {` ${log}`}
                </div>
              ))}
            </div>
          </div>
          <div className="flex-1 p-8 grid grid-cols-2 gap-12 overflow-y-auto no-scrollbar">
            <div className="space-y-4">
               <h3 className="stat-label flex items-center gap-3 text-accent-cyan"><Info size={16}/> Thread Stacks</h3>
               <p className="text-xs text-gray-400 leading-relaxed font-medium">
                  Each thread maintains a <span className="text-accent-cyan">private stack</span> for local variables and return addresses. 
                  During a <span className="text-accent-purple">Context Switch</span>, the Stack Pointer (SP) is saved to the PCB to resume execution later.
               </p>
            </div>
            <div className="space-y-4 border-l border-white/5 pl-12">
               <h3 className="stat-label flex items-center gap-3 text-accent-yellow"><Bell size={16}/> Interrupt Handling</h3>
               <p className="text-xs text-gray-400 leading-relaxed font-medium">
                  <span className="text-accent-yellow">Interrupts</span> pause the CPU immediately. The processor saves its state and jumps to an 
                  <span className="text-accent-purple">ISR (Interrupt Service Routine)</span>. This allows the OS to handle asynchronous I/O events.
               </p>
            </div>
          </div>
        </footer>
      </main>

      {/* Right Sidebar: Conditionally Docked PCB Panel */}
      <AnimatePresence>
        {selectedPid && (
          <PCBPanel pid={selectedPid} onClose={() => setSelectedPid(null)} />
        )}
      </AnimatePresence>

      <InterruptOverlay />
      </div>
    </div>
  );
}

export default App;
