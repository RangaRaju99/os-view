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
      { id: 101, name: 'Main', state: STATES.READY, progress: 0 },
      { id: 102, name: 'Renderer', state: STATES.READY, progress: 0 },
      { id: 103, name: 'GPU', state: STATES.READY, progress: 0 }
    ]
  },
  { 
    id: 2048, name: 'VSCode.exe', priority: 5, memory: 1024, state: STATES.READY, progress: 0,
    threads: [
      { id: 201, name: 'Main', state: STATES.READY, progress: 0 },
      { id: 202, name: 'LSP', state: STATES.READY, progress: 0 }
    ]
  },
];

export const useOSStore = create((set, get) => ({
  processes: INITIAL_PROCESSES,
  cores: Array(8).fill(null).map((_, i) => ({ id: i, threadId: null, processId: null, load: 0 })),
  schedulerAlgo: 'rr',
  timeQuantum: 2000,
  isPaused: false,
  simSpeed: 1,
  systemTime: 0,
  contextSwitchCount: 0,
  cpuUsage: 0,
  ramUsage: 1536,
  logs: ["Multicore Kernel initialized...", "8 Cores detected.", "Scheduler ready."],

  // Actions
  addProcess: (name, priority) => {
    const id = Math.floor(Math.random() * 9000) + 1000;
    const threadCount = Math.floor(Math.random() * 3) + 1;
    const newProcess = {
      id,
      name,
      priority,
      memory: Math.floor(Math.random() * 400) + 100,
      state: STATES.NEW,
      progress: 0,
      threads: Array(threadCount).fill(null).map((_, i) => ({
        id: id + i + 1,
        name: i === 0 ? 'Main' : `Worker-${i}`,
        state: STATES.READY,
        progress: 0
      }))
    };

    set((state) => ({
      processes: [...state.processes, newProcess],
      logs: [`Spawned ${name} (PID: ${id}) with ${threadCount} threads.`, ...state.logs.slice(0, 50)],
    }));

    setTimeout(() => {
      set((state) => ({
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
    const { isPaused, processes, cores, schedulerAlgo, timeQuantum, simSpeed } = get();
    if (isPaused) return;

    let nextProcesses = [...processes];
    let nextCores = [...cores];
    let nextCSCount = get().contextSwitchCount;
    const speedAdjustedDelta = deltaTime * simSpeed;

    // 1. Execute threads on cores
    nextCores = nextCores.map(core => {
      if (core.threadId) {
        const pIdx = nextProcesses.findIndex(p => p.id === core.processId);
        if (pIdx !== -1) {
          const tIdx = nextProcesses[pIdx].threads.findIndex(t => t.id === core.threadId);
          if (tIdx !== -1) {
            const thread = nextProcesses[pIdx].threads[tIdx];
            const step = (speedAdjustedDelta / 50);
            const nextProgress = Math.min(100, thread.progress + step);
            
            nextProcesses[pIdx].threads[tIdx] = { ...thread, progress: nextProgress, state: STATES.RUNNING };
            
            // Check for termination or quantum expiration
            if (nextProgress >= 100) {
              nextProcesses[pIdx].threads[tIdx].state = STATES.TERMINATED;
              return { ...core, threadId: null, processId: null };
            }
            
            // Round Robin Quantum Check
            if (schedulerAlgo === 'rr' && (get().systemTime % timeQuantum < speedAdjustedDelta)) {
              nextProcesses[pIdx].threads[tIdx].state = STATES.READY;
              nextCSCount++;
              return { ...core, threadId: null, processId: null };
            }
          }
        }
      }
      return core;
    });

    // 2. Schedule threads to idle cores
    const allThreads = nextProcesses.flatMap(p => p.threads.map(t => ({ ...t, processId: p.id, priority: p.priority })));
    const readyThreads = allThreads.filter(t => t.state === STATES.READY);

    if (schedulerAlgo === 'priority') {
      readyThreads.sort((a, b) => b.priority - a.priority);
    } else if (schedulerAlgo === 'sjf') {
      readyThreads.sort((a, b) => a.progress - b.progress);
    }

    nextCores = nextCores.map(core => {
      if (!core.threadId && readyThreads.length > 0) {
        const selected = readyThreads.shift();
        const pIdx = nextProcesses.findIndex(p => p.id === selected.processId);
        const tIdx = nextProcesses[pIdx].threads.findIndex(t => t.id === selected.id);
        
        nextProcesses[pIdx].threads[tIdx].state = STATES.RUNNING;
        nextCSCount++;
        return { ...core, threadId: selected.id, processId: selected.processId };
      }
      return core;
    });

    // 3. Update overall process state based on threads
    nextProcesses = nextProcesses.map(p => {
      const activeThreads = p.threads.filter(t => t.state !== STATES.TERMINATED);
      if (activeThreads.length === 0 && p.state !== STATES.NEW) {
        return { ...p, state: STATES.TERMINATED };
      }
      return p;
    });

    set({
      processes: nextProcesses,
      cores: nextCores,
      contextSwitchCount: nextCSCount,
      systemTime: get().systemTime + speedAdjustedDelta,
      cpuUsage: nextCores.filter(c => c.threadId).length * 12.5, // 1/8th per core
      ramUsage: nextProcesses.filter(p => p.state !== STATES.TERMINATED).reduce((acc, p) => acc + p.memory, 0),
    });
  },
}));
