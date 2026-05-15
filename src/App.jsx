import React, { useState } from 'react';
import { useOSStore, STATES } from './store/osStore';
import { useSimulationLoop } from './hooks/useSimulationLoop';
import { 
  Play, Pause, RotateCcw, Plus, Activity, Cpu, 
  Layers, Info, Terminal as TerminalIcon,
  X, ChevronRight, Settings, Sparkles, Zap, Hash
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Components
import PCBPanel from './components/PCBPanel';
import SchedulerVisualizer from './components/SchedulerVisualizer';
import TaskManager from './components/TaskManager';

function App() {
  useSimulationLoop();
  const { 
    processes, isPaused, togglePause, 
    addProcess, systemTime, schedulerAlgo, setAlgo,
    simSpeed, setSimSpeed, logs, contextSwitchCount, cpuUsage
  } = useOSStore();

  const [selectedPid, setSelectedPid] = useState(null);
  const [showHero, setShowHero] = useState(true);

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
            {/* Background cinematic elements */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-accent-cyan/5 rounded-full blur-[120px]" />
            <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-accent-purple/5 rounded-full blur-[100px]" />
            
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center space-y-8 max-w-2xl z-10"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent-cyan/10 border border-accent-cyan/20 rounded-full text-accent-cyan text-xs font-black uppercase tracking-[0.3em]">
                <Zap size={14} className="fill-accent-cyan" />
                Multicore Kernel Simulation
              </div>
              <h1 className="text-8xl font-black tracking-tighter leading-[0.8]">
                OS INTERNALS <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-cyan via-accent-purple to-accent-red">
                  DEBUGGER
                </span>
              </h1>
              <p className="text-gray-400 text-lg leading-relaxed font-medium">
                Deep-dive into the architectural mechanics of 8-core scheduling, 
                multithreading, and real-time context switching.
              </p>
              <button 
                onClick={() => setShowHero(false)}
                className="btn-neon btn-neon-primary !px-16 !py-5 !text-xl !rounded-2xl"
              >
                Initialize Kernel
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar Controls */}
      <aside className="w-72 glass border-r border-white/10 p-6 flex flex-col gap-8 z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-accent-cyan/20 rounded-xl border border-accent-cyan/20">
            <Cpu className="text-accent-cyan w-6 h-6" />
          </div>
          <h1 className="text-xl font-black tracking-tighter uppercase">
            Kernel<span className="text-accent-cyan">X</span>
          </h1>
        </div>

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
              onClick={() => window.location.reload()}
              className="btn-neon p-2.5"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="stat-label">Scheduling Algorithm</h2>
          <div className="space-y-2">
            {['rr', 'fcfs', 'priority', 'sjf'].map(algo => (
              <button 
                key={algo}
                onClick={() => setAlgo(algo)}
                className={`w-full text-left px-4 py-3 rounded-xl border transition-all text-[10px] font-black uppercase tracking-widest flex items-center justify-between ${
                  schedulerAlgo === algo 
                    ? 'bg-accent-cyan/10 border-accent-cyan text-accent-cyan' 
                    : 'bg-white/5 border-white/5 text-gray-500 hover:border-white/20'
                }`}
              >
                {algo === 'rr' ? 'Round Robin' : 
                 algo === 'fcfs' ? 'First-Come-First-Serve' :
                 algo === 'priority' ? 'Static Priority' : 'Shortest Job First'}
                {schedulerAlgo === algo && <div className="w-1.5 h-1.5 bg-accent-cyan rounded-full animate-pulse" />}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="stat-label">Clock Speed (Sim)</h2>
          <input 
            type="range" min="0.5" max="10" step="0.5"
            value={simSpeed}
            onChange={(e) => setSimSpeed(parseFloat(e.target.value))}
            className="w-full accent-accent-cyan"
          />
          <div className="flex justify-between text-[10px] text-gray-600 font-bold">
            <span>0.5x</span>
            <span className="text-accent-cyan font-mono">{simSpeed}x</span>
            <span>10.0x</span>
          </div>
        </section>

        <section className="mt-auto space-y-3">
          <button 
            onClick={() => addProcess('Browser.exe', 3)}
            className="btn-neon w-full flex items-center justify-center gap-2 !py-3 text-[10px] font-black uppercase"
          >
             Spawn Browser
          </button>
          <button 
            onClick={() => addProcess('Database.exe', 10)}
            className="btn-neon btn-neon-primary w-full flex items-center justify-center gap-2 !py-3 text-[10px] font-black uppercase"
          >
            <Plus size={16} />
            New Process
          </button>
        </section>
      </aside>

      {/* Main Viewport */}
      <main className="flex-1 flex flex-col min-w-0 bg-[radial-gradient(circle_at_center,#0f111a_0%,#05060a_100%)]">
        {/* Header Dashboard */}
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-10 backdrop-blur-xl bg-black/40 z-20">
          <div className="flex gap-12">
            <div className="flex flex-col">
              <span className="stat-label">System Uptime</span>
              <span className="stat-value text-2xl">{formatTime(systemTime)}</span>
            </div>
            <div className="flex flex-col border-l border-white/10 pl-12">
              <span className="stat-label">Context Switches</span>
              <span className="stat-value text-2xl text-accent-purple">{contextSwitchCount}</span>
            </div>
            <div className="flex flex-col border-l border-white/10 pl-12">
              <span className="stat-label">Active CPU Cores</span>
              <span className="stat-value text-2xl text-accent-green">{Math.ceil(cpuUsage / 12.5)} / 8</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 px-4 py-2 bg-accent-green/10 rounded-2xl border border-accent-green/20">
                <div className="w-2 h-2 rounded-full bg-accent-green animate-pulse" />
                <span className="text-[10px] uppercase font-black text-accent-green tracking-widest">Real-time Simulation Active</span>
             </div>
          </div>
        </header>

        {/* Visualizer Area */}
        <div className="flex-1 relative p-6 overflow-hidden">
          <SchedulerVisualizer />
        </div>

        {/* Bottom Educational Bar */}
        <footer className="h-44 glass border-t border-white/10 flex">
          <div className="w-80 p-5 border-r border-white/10 overflow-y-auto no-scrollbar">
            <div className="flex items-center gap-2 mb-3 text-accent-cyan">
              <TerminalIcon size={14} />
              <span className="text-[10px] font-black uppercase tracking-widest">Kernel Output</span>
            </div>
            <div className="font-mono text-[9px] space-y-1.5">
              {logs.map((log, i) => (
                <div key={i} className={i === 0 ? "text-accent-cyan" : "text-gray-600"}>
                  {`[${new Date().toLocaleTimeString()}] > ${log}`}
                </div>
              ))}
            </div>
          </div>
          <div className="flex-1 p-6 grid grid-cols-2 gap-8 overflow-y-auto no-scrollbar">
            <div className="space-y-3">
               <h3 className="stat-label flex items-center gap-2 text-accent-cyan"><Info size={14}/> Context Switching</h3>
               <p className="text-[11px] text-gray-400 leading-relaxed">
                  In a <span className="text-accent-cyan">Multicore system</span>, the scheduler must manage affinity. A context switch occurs 
                  when the CPU stops executing one thread and begins another, saving the current state into the <span className="text-accent-purple">PCB</span>.
               </p>
            </div>
            <div className="space-y-3 border-l border-white/5 pl-8">
               <h3 className="stat-label flex items-center gap-2 text-accent-yellow"><Layers size={14}/> Ready Queue</h3>
               <p className="text-[11px] text-gray-400 leading-relaxed">
                  The <span className="text-accent-yellow">Ready Queue</span> acts as a staging area. All threads in the READY state wait here. 
                  The scheduler picks the next thread based on the active <span className="text-accent-purple">Algorithm</span>.
               </p>
            </div>
          </div>
        </footer>
      </main>

      {/* Right Panel Stats */}
      <aside className="w-80 glass border-l border-white/10 p-6 flex flex-col gap-6 z-10">
        <TaskManager onSelectProcess={setSelectedPid} />
      </aside>

      {/* Overlays */}
      <AnimatePresence>
        {selectedPid && (
          <PCBPanel pid={selectedPid} onClose={() => setSelectedPid(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
