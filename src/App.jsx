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
    <div className="flex h-screen bg-background text-white font-sans overflow-hidden">
      <div className="scanline" />
      
      {/* Hero Overlay */}
      <AnimatePresence>
        {showHero && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: -100 }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background p-12 overflow-hidden"
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-accent-cyan/5 rounded-full blur-[150px]" />
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center space-y-8 max-w-3xl z-10"
            >
              <div className="inline-flex items-center gap-2 px-6 py-2 bg-accent-cyan/10 border border-accent-cyan/20 rounded-full text-accent-cyan text-[10px] font-black uppercase tracking-[0.5em]">
                <Monitor size={16} className="fill-accent-cyan" />
                OS Internal Architecture Simulator
              </div>
              <h1 className="text-[10rem] font-black tracking-tighter leading-[0.7] select-none">
                KERNEL <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-cyan via-accent-purple to-accent-red">
                  EXPLORER
                </span>
              </h1>
              <p className="text-gray-400 text-xl leading-relaxed font-medium max-w-xl mx-auto">
                A high-fidelity visualization platform for exploring Register execution, Memory mapping, and Kernel-level multitasking.
              </p>
              <button 
                onClick={() => setShowHero(false)}
                className="btn-neon btn-neon-primary !px-20 !py-6 !text-2xl !rounded-3xl shadow-[0_0_50px_rgba(112,0,255,0.3)]"
              >
                Launch Debugger
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar: Low-Level Control */}
      <aside className="w-80 glass border-r border-white/10 p-8 flex flex-col gap-10 z-10">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-accent-cyan/20 rounded-2xl border border-accent-cyan/20">
            <Zap className="text-accent-cyan w-6 h-6 fill-accent-cyan" />
          </div>
          <h1 className="text-2xl font-black tracking-tighter uppercase">
            SYST<span className="text-accent-cyan text-3xl italic">M</span>
          </h1>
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

        {/* System Control */}
        <section className="space-y-4">
          <h2 className="stat-label">System Control</h2>
          <div className="flex gap-2">
            <button
              onClick={togglePause}
              className="btn-neon flex-1 flex items-center justify-center gap-2 text-xs uppercase font-black"
            >
              {isPaused ? <Play size={14} /> : <Pause size={14} />}
              {isPaused ? 'Resume' : 'Suspend'}
            </button>
            <button
              onClick={tick}
              disabled={!isPaused}
              className="btn-neon p-2.5 flex items-center justify-center disabled:opacity-50"
              title="Step Forward (Requires Suspend)"
            >
              <ChevronRight size={14} />
            </button>
            <button
              onClick={() => window.location.reload()}
              className="btn-neon p-2.5 flex items-center justify-center"
              title="Reset System"
            >
              <RotateCcw size={14} />
            </button>
            <button
              onClick={killAll}
              className="btn-neon p-2.5 flex items-center justify-center text-accent-red hover:bg-accent-red/20"
              title="Stop System (SIGKILL All)"
            >
              <Power size={14} />
            </button>
          </div>
        </section>

        {/* Global Hardware Triggers */}
        <section className="space-y-4">
          <h2 className="stat-label">Hardware Interrupts</h2>
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={() => triggerInterrupt('TIMER')}
              className="btn-neon !py-3 flex flex-col items-center gap-2 group"
            >
              <Bell size={18} className="text-accent-yellow group-hover:scale-110 transition-transform" />
              <span className="text-[9px] font-black uppercase">Timer</span>
            </button>
            <button 
              onClick={() => triggerInterrupt('IO_DISK')}
              className="btn-neon !py-3 flex flex-col items-center gap-2 group"
            >
              <HardDrive size={18} className="text-accent-purple group-hover:scale-110 transition-transform" />
              <span className="text-[9px] font-black uppercase">Disk I/O</span>
            </button>
            <button 
              onClick={() => triggerInterrupt('KEYBOARD')}
              className="btn-neon !py-3 flex flex-col items-center gap-2 group col-span-2"
            >
              <MousePointer size={18} className="text-accent-cyan group-hover:scale-110 transition-transform" />
              <span className="text-[9px] font-black uppercase">Keyboard Sync</span>
            </button>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="stat-label">Scheduling Core</h2>
          <div className="space-y-2">
            {['rr', 'fcfs', 'priority', 'sjf'].map(algo => (
              <button 
                key={algo}
                onClick={() => setAlgo(algo)}
                className={`w-full text-left px-5 py-4 rounded-2xl border transition-all text-[11px] font-black uppercase tracking-[0.2em] flex items-center justify-between ${
                  schedulerAlgo === algo 
                    ? 'bg-accent-cyan/10 border-accent-cyan/50 text-accent-cyan shadow-[0_0_15px_rgba(0,242,255,0.1)]' 
                    : 'bg-white/5 border-white/5 text-gray-500 hover:border-white/20'
                }`}
              >
                {algo === 'rr' ? 'Round Robin' : 
                 algo === 'fcfs' ? 'FCFS' :
                 algo === 'priority' ? 'Priority' : 'SJF'}
                {schedulerAlgo === algo && <Activity size={14} className="animate-pulse" />}
              </button>
            ))}
          </div>
        </section>

        <section className="mt-auto space-y-4">
          <div className="space-y-2">
            <h2 className="stat-label">Clock Frequency</h2>
            <input 
              type="range" min="0.5" max="10" step="0.5"
              value={simSpeed}
              onChange={(e) => setSimSpeed(parseFloat(e.target.value))}
              className="w-full accent-accent-cyan"
            />
            <div className="flex justify-between text-[10px] text-gray-600 font-black">
              <span>0.5 GHz</span>
              <span className="text-accent-cyan font-mono">{simSpeed} GHz</span>
              <span>10 GHz</span>
            </div>
          </div>
          
          <button 
            onClick={() => addProcess('NewProc.exe', 5)}
            className="btn-neon btn-neon-primary w-full flex items-center justify-center gap-3 !py-5 text-xs font-black uppercase tracking-widest"
          >
            <Plus size={20} strokeWidth={3} />
            Spawn Process
          </button>
        </section>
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

      {/* Right Panel: Task Manager */}
      <aside className="w-[350px] glass border-l border-white/10 p-8 flex flex-col gap-8 z-10">
        <TaskManager onSelectProcess={setSelectedPid} />
      </aside>

      {/* Overlays */}
      <AnimatePresence>
        {selectedPid && (
          <PCBPanel pid={selectedPid} onClose={() => setSelectedPid(null)} />
        )}
      </AnimatePresence>
      <InterruptOverlay />
    </div>
  );
}

export default App;
