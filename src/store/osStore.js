import { create } from 'zustand';

export const STATES = {
  NEW: 'NEW',
  READY: 'READY',
  RUNNING: 'RUNNING',
  WAITING: 'WAITING',
  BLOCKED: 'BLOCKED',
  TERMINATED: 'TERMINATED',
};

const INITIAL_PROCESSES = [
  { 
    id: 1024, name: 'Chrome.exe', priority: 3, memory: 512, state: STATES.READY, progress: 0,
    threads: [
      { 
        id: 101, name: 'Main', state: STATES.READY, progress: 0, 
        registers: { PC: '0x0040', SP: '0x7FFF', EAX: '0x00', EBX: '0x00' },
        stack: ['main()', 'init_gui()']
      },
      { 
        id: 102, name: 'Network', state: STATES.READY, progress: 0, 
        registers: { PC: '0x0050', SP: '0x7E00', EAX: '0x00', EBX: '0x00' },
        stack: ['listen()']
      }
    ]
  },
  { 
    id: 2048, name: 'VSCode.exe', priority: 5, memory: 1024, state: STATES.READY, progress: 0,
    threads: [
      { 
        id: 201, name: 'IntelliSense', state: STATES.READY, progress: 0, 
        registers: { PC: '0x0080', SP: '0x7D00', EAX: '0x00', EBX: '0x00' },
        stack: ['parse_ast()']
      }
    ]
  },
];

export const useOSStore = create((set, get) => ({
  processes: INITIAL_PROCESSES,
  cores: Array(8).fill(null).map((_, i) => ({ id: i, threadId: null, processId: null })),
  schedulerAlgo: 'rr',
  timeQuantum: 2000,
  isPaused: false,
  isStepMode: false,
  simSpeed: 1,
  systemTime: 0,
  contextSwitchCount: 0,
  interruptCount: 0,
  ioWaitCount: 0,
  cpuUsage: 0,
  ramUsage: 1536,
  cacheHitRatio: 94.2,
  tlbMissCount: 0,
  pageFaults: 0,
  history: [],
  logs: ["Kernel v4.0.0 (Multicore) Initialized.", "Hardware Abstraction Layer active.", "Ready for instruction execution."],

  // Actions
  killAll: () => set((state) => ({
    processes: state.processes.map(p => ({ 
      ...p, 
      state: STATES.TERMINATED, 
      threads: p.threads.map(t => ({...t, state: STATES.TERMINATED})) 
    })),
    cores: state.cores.map(c => ({ ...c, threadId: null, processId: null })),
    logs: [`SIGKILL sent to ALL processes. System halted.`, ...state.logs.slice(0, 50)],
  })),

  toggleStepMode: () => set(state => ({ isStepMode: !state.isStepMode })),
  
  tick: () => {
    const { updateSimulation } = get();
    updateSimulation(16.67); // Simulate one frame
  },

  triggerInterrupt: (type) => {
    set(state => ({
      interruptCount: state.interruptCount + 1,
      logs: [`INTERRUPT [${type}]: Halting CPU pipelines...`, ...state.logs.slice(0, 50)]
    }));
  },

  triggerIO: (pid, tid) => {
    set(state => ({
      ioWaitCount: state.ioWaitCount + 1,
      processes: state.processes.map(p => p.id === pid ? {
        ...p,
        threads: p.threads.map(t => t.id === tid ? { ...t, state: STATES.BLOCKED } : t)
      } : p),
      logs: [`IO REQUEST: Thread ${tid} blocked for disk read.`, ...state.logs.slice(0, 50)]
    }));
  },

  addProcess: (name, priority) => {
    const id = Math.floor(Math.random() * 9000) + 1000;
    const apps = ['chrome.exe', 'Code.exe', 'Spotify.exe', 'java.exe'];
    const appName = name === 'NewProc.exe' || !name ? apps[Math.floor(Math.random() * apps.length)] : name;
    const newProcess = {
      id, name: appName, priority,
      memory: Math.floor(Math.random() * 400) + 100,
      state: STATES.NEW,
      progress: 0,
      threads: [{
        id: id + 1, name: 'Main', state: STATES.READY, progress: 0,
        registers: { PC: '0x0000', SP: '0x7FFF', EAX: '0x00', EBX: '0x00' },
        stack: ['entry_point()']
      }]
    };
    set(state => ({ 
      processes: [...state.processes, newProcess],
      logs: [`Spawned ${name} (PID: ${id}).`, ...state.logs.slice(0, 50)]
    }));
    setTimeout(() => {
      set(state => ({
        processes: state.processes.map(p => p.id === id ? { ...p, state: STATES.READY } : p),
      }));
    }, 1000);
  },

  killProcess: (id) => {
    set((state) => ({
      processes: state.processes.map(p => p.id === id ? { ...p, state: STATES.TERMINATED, threads: p.threads.map(t => ({...t, state: STATES.TERMINATED})) } : p),
      cores: state.cores.map(c => c.processId === id ? { ...c, threadId: null, processId: null } : c),
      logs: [`SIGKILL sent to PID: ${id}.`, ...state.logs.slice(0, 50)],
    }));
  },

  setAlgo: (algo) => set({ schedulerAlgo: algo }),
  setSimSpeed: (speed) => set({ simSpeed: speed }),
  togglePause: () => set((state) => ({ isPaused: !state.isPaused })),

  updateSimulation: (deltaTime) => {
    const { isPaused, processes, cores, schedulerAlgo, timeQuantum, simSpeed, history } = get();
    if (isPaused) return;

    let nextProcesses = JSON.parse(JSON.stringify(processes));
    let nextCores = [...cores];
    let nextCSCount = get().contextSwitchCount;
    let nextHistory = [...history];
    const speedAdjustedDelta = deltaTime * simSpeed;

    // 1. Execute threads on cores
    nextCores = nextCores.map(core => {
      if (core.threadId) {
        const pIdx = nextProcesses.findIndex(p => p.id === core.processId);
        const tIdx = nextProcesses[pIdx].threads.findIndex(t => t.id === core.threadId);
        const thread = nextProcesses[pIdx].threads[tIdx];

        if (thread.state === STATES.BLOCKED) return { ...core, threadId: null, processId: null };

        const step = (speedAdjustedDelta / 50);
        const nextProgress = Math.min(100, thread.progress + step);
        
        // Simulation details
        if (nextProgress > 50 && thread.stack.length < 3) thread.stack.push('exec_logic()');
        thread.registers.PC = `0x${Math.floor(nextProgress * 4).toString(16).toUpperCase().padStart(4, '0')}`;
        thread.registers.EAX = `0x${Math.floor(Math.random() * 0xFF).toString(16).toUpperCase()}`;

        nextProcesses[pIdx].threads[tIdx] = { ...thread, progress: nextProgress, state: STATES.RUNNING };
        
        if (nextProgress >= 100) {
          nextProcesses[pIdx].threads[tIdx].state = STATES.TERMINATED;
          return { ...core, threadId: null, processId: null };
        }
        
        if (schedulerAlgo === 'rr' && (get().systemTime % timeQuantum < speedAdjustedDelta)) {
          nextProcesses[pIdx].threads[tIdx].state = STATES.READY;
          nextCSCount++;
          return { ...core, threadId: null, processId: null };
        }
      }
      return core;
    });

    // 2. Schedule
    const readyThreads = nextProcesses.flatMap(p => p.threads.filter(t => t.state === STATES.READY).map(t => ({ ...t, processId: p.id, priority: p.priority })));
    if (schedulerAlgo === 'priority') readyThreads.sort((a, b) => b.priority - a.priority);

    nextCores = nextCores.map(core => {
      if (!core.threadId && readyThreads.length > 0) {
        const selected = readyThreads.shift();
        const pIdx = nextProcesses.findIndex(p => p.id === selected.processId);
        const tIdx = nextProcesses[pIdx].threads.findIndex(t => t.id === selected.id);
        nextProcesses[pIdx].threads[tIdx].state = STATES.RUNNING;
        nextCSCount++;
        
        // Track History
        nextHistory = [{ 
          time: get().systemTime, 
          coreId: core.id, 
          threadId: selected.id, 
          processName: nextProcesses[pIdx].name 
        }, ...nextHistory.slice(0, 49)];

        return { ...core, threadId: selected.id, processId: selected.processId };
      }
      return core;
    });

    // 3. I/O Wakeup
    nextProcesses = nextProcesses.map(p => ({
      ...p,
      threads: p.threads.map(t => {
        if (t.state === STATES.BLOCKED && Math.random() < 0.005) {
          return { ...t, state: STATES.READY };
        }
        return t;
      })
    }));

    set({
      processes: nextProcesses,
      cores: nextCores,
      contextSwitchCount: nextCSCount,
      systemTime: get().systemTime + speedAdjustedDelta,
      history: nextHistory,
      cpuUsage: nextCores.filter(c => c.threadId).length * 12.5,
      ramUsage: nextProcesses.filter(p => p.state !== STATES.TERMINATED).reduce((acc, p) => acc + p.memory, 0),
    });
  },
}));
