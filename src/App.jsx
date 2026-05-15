import React, { useState, useEffect } from 'react';
import { useOSStore, STATES } from './store/osStore';
import { useSimulationLoop } from './hooks/useSimulationLoop';
import { 
  Play, Pause, RotateCcw, Plus, Activity, Cpu, 
  Layers, HardDrive, Info, Terminal as TerminalIcon,
  X, ChevronRight, Settings, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Components
import PCBPanel from './components/PCBPanel';
import SchedulerVisualizer from './components/SchedulerVisualizer';
import TaskManager from './components/TaskManager';

function App() {
  useSimulationLoop();
  const { 
    processes, runningProcessId, isPaused, togglePause, 
    addProcess, systemTime, schedulerAlgo, setAlgo,
    simSpeed, setSimSpeed, logs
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
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background p-12"
          >
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center space-y-8 max-w-2xl"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent-cyan/10 border border-accent-cyan/20 rounded-full text-accent-cyan text-sm font-bold uppercase tracking-widest">
                <Sparkles size={16} />
                Educational Simulator
              </div>
              <h1 className="text-7xl font-black tracking-tighter leading-none">
                OPERATING SYSTEM <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-cyan via-accent-purple to-accent-red">
                  VISUALIZER
                </span>
              </h1>
              <p className="text-gray-400 text-lg leading-relaxed">
                Explore the complex internal world of Kernel Scheduling, Process Control Blocks, 
                and Thread Execution in real-time with our interactive OS simulator.
              </p>
              <button 
                onClick={() => setShowHero(false)}
                className="btn-neon btn-neon-primary !px-12 !py-4 !text-lg"
              >
                Launch Simulation
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar Controls */}
      <aside className="w-72 glass border-r border-white/10 p-6 flex flex-col gap-8 z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-accent-cyan/20 rounded-lg">
            <Cpu className="text-accent-cyan w-6 h-6" />
          </div>
          <h1 className="text-xl font-black tracking-tighter uppercase">
            OS<span className="text-accent-cyan">Vis</span>
          </h1>
        </div>

        <section className="space-y-4">
          <h2 className="stat-label">Controls</h2>
          <div className="flex gap-2">
            <button 
              onClick={togglePause}
              className="btn-neon flex-1 flex items-center justify-center gap-2"
            >
              {isPaused ? <Play size={16} /> : <Pause size={16} />}
              {isPaused ? 'Resume' : 'Pause'}
            </button>
            <button 
              onClick={() => window.location.reload()}
              className="btn-neon p-2"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="stat-label">Scheduler</h2>
          <select 
            value={schedulerAlgo}
            onChange={(e) => setAlgo(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-sm focus:outline-none focus:border-accent-cyan"
          >
            <option value="fcfs">First-Come-First-Serve</option>
            <option value="rr">Round Robin (RR)</option>
            <option value="priority">Priority Scheduling</option>
            <option value="sjf">Shortest Job First</option>
          </select>
        </section>

        <section className="space-y-4">
          <h2 className="stat-label">Simulation Speed</h2>
          <input 
            type="range" min="0.5" max="5" step="0.5"
            value={simSpeed}
            onChange={(e) => setSimSpeed(parseFloat(e.target.value))}
            className="w-full accent-accent-cyan"
          />
          <div className="flex justify-between text-[10px] text-gray-500">
            <span>0.5x</span>
            <span>{simSpeed}x</span>
            <span>5.0x</span>
          </div>
        </section>

        <section className="mt-auto">
          <button 
            onClick={() => addProcess('Chrome.exe', Math.floor(Math.random()*10))}
            className="btn-neon btn-neon-primary w-full flex items-center justify-center gap-2"
          >
            <Plus size={18} />
            Spawn Process
          </button>
        </section>
      </aside>

      {/* Main Viewport */}
      <main className="flex-1 flex flex-col min-w-0 bg-[radial-gradient(circle_at_center,#0f111a_0%,#05060a_100%)]">
        {/* Header Stats */}
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 backdrop-blur-md bg-black/20">
          <div className="flex gap-8">
            <div className="flex items-center gap-3">
              <span className="stat-label">System Time</span>
              <span className="stat-value text-xl">{formatTime(systemTime)}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="stat-label">Algorithm</span>
              <span className="text-accent-purple font-mono font-bold uppercase">{schedulerAlgo}</span>
            </div>
          </div>
          <div className="flex gap-4">
             <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10">
                <div className="w-2 h-2 rounded-full bg-accent-green animate-pulse" />
                <span className="text-[10px] uppercase font-bold text-gray-400">Kernel Active</span>
             </div>
          </div>
        </header>

        {/* Visualizer Area */}
        <div className="flex-1 relative p-8 overflow-hidden">
          <SchedulerVisualizer />
        </div>

        {/* Bottom Educational Bar */}
        <footer className="h-40 glass border-t border-white/10 flex">
          <div className="w-1/3 p-4 border-r border-white/5 overflow-y-auto">
            <div className="flex items-center gap-2 mb-2 text-accent-cyan">
              <TerminalIcon size={14} />
              <span className="stat-label">Kernel Logs</span>
            </div>
            <div className="font-mono text-[10px] space-y-1">
              {logs.map((log, i) => (
                <div key={i} className={i === 0 ? "text-accent-cyan" : "text-gray-500"}>
                  {`> ${log}`}
                </div>
              ))}
            </div>
          </div>
          <div className="flex-1 p-4 grid grid-cols-2 gap-4 overflow-y-auto">
            <div className="space-y-2">
               <h3 className="stat-label flex items-center gap-2"><Info size={12}/> OS Insight</h3>
               <p className="text-xs text-gray-400 leading-relaxed">
                  The <span className="text-accent-cyan">Scheduler</span> is the kernel component that decides which process runs next. In 
                  <span className="text-accent-purple"> Round Robin</span>, each process gets a fixed time quantum.
               </p>
            </div>
            <div className="space-y-2">
               <h3 className="stat-label flex items-center gap-2"><Layers size={12}/> Context Switching</h3>
               <p className="text-xs text-gray-400 leading-relaxed">
                  When the CPU switches tasks, it must save the current 
                  <span className="text-accent-yellow"> CPU Registers</span> into the <span className="text-accent-cyan">PCB</span> and load the new process's state.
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
