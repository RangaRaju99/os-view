import { create } from 'zustand';

export const STATES = {
  NEW: 'NEW',
  READY: 'READY',
  RUNNING: 'RUNNING',
  WAITING: 'WAITING',
  TERMINATED: 'TERMINATED',
};

const INITIAL_PROCESSES = [
  { id: 1024, name: 'Chrome.exe', priority: 3, memory: 512, state: STATES.READY, threads: 3, progress: 0 },
  { id: 2048, name: 'VSCode.exe', priority: 5, memory: 1024, state: STATES.READY, threads: 5, progress: 0 },
  { id: 4096, name: 'Spotify.exe', priority: 2, memory: 256, state: STATES.READY, threads: 2, progress: 0 },
];

export const useOSStore = create((set, get) => ({
  processes: INITIAL_PROCESSES,
  runningProcessId: null,
  schedulerAlgo: 'rr',
  timeQuantum: 2000,
  isPaused: false,
  simSpeed: 1,
  systemTime: 0,
  contextSwitchCount: 0,
  cpuUsage: 0,
  ramUsage: 1792,
  logs: ["System initialized...", "Scheduler ready."],

  // Actions
  addProcess: (name, priority) => {
    const id = Math.floor(Math.random() * 9000) + 1000;
    const newProcess = {
      id,
      name,
      priority,
      memory: Math.floor(Math.random() * 400) + 100,
      state: STATES.NEW,
      threads: Math.floor(Math.random() * 4) + 1,
      progress: 0,
    };

    set((state) => ({
      processes: [...state.processes, newProcess],
      logs: [`New process ${name} (PID: ${id}) created.`, ...state.logs.slice(0, 50)],
    }));

    // Simulate creation flow
    setTimeout(() => {
      set((state) => ({
        processes: state.processes.map(p => p.id === id ? { ...p, state: STATES.READY } : p),
      }));
    }, 1000);
  },

  killProcess: (id) => {
    set((state) => ({
      processes: state.processes.map(p => p.id === id ? { ...p, state: STATES.TERMINATED } : p),
      runningProcessId: state.runningProcessId === id ? null : state.runningProcessId,
      logs: [`Process PID: ${id} killed.`, ...state.logs.slice(0, 50)],
    }));
  },

  setAlgo: (algo) => set({ schedulerAlgo: algo }),
  setSimSpeed: (speed) => set({ simSpeed: speed }),
  togglePause: () => set((state) => ({ isPaused: !state.isPaused })),

  updateSimulation: (deltaTime) => {
    const { isPaused, processes, runningProcessId, schedulerAlgo, timeQuantum, simSpeed } = get();
    if (isPaused) return;

    let nextProcesses = [...processes];
    let nextRunningId = runningProcessId;
    let nextCSCount = get().contextSwitchCount;

    // Filter active processes
    const activeProcesses = nextProcesses.filter(p => p.state !== STATES.TERMINATED);
    const readyQueue = activeProcesses.filter(p => p.state === STATES.READY);

    // Execution logic
    if (nextRunningId) {
      const runningIdx = nextProcesses.findIndex(p => p.id === nextRunningId);
      if (runningIdx !== -1) {
        const p = nextProcesses[runningIdx];
        const step = (deltaTime / 100) * simSpeed;
        const nextProgress = Math.min(100, p.progress + step);
        
        nextProcesses[runningIdx] = { ...p, progress: nextProgress };

        if (nextProgress >= 100) {
          nextProcesses[runningIdx].state = STATES.TERMINATED;
          nextRunningId = null;
        } else if (schedulerAlgo === 'rr' && (get().systemTime % timeQuantum < deltaTime)) {
          // Time slicing for RR (simplified check)
          nextProcesses[runningIdx].state = STATES.READY;
          nextRunningId = null;
          nextCSCount++;
        }
      }
    }

    // Scheduling logic
    if (!nextRunningId && readyQueue.length > 0) {
      let selected;
      if (schedulerAlgo === 'fcfs' || schedulerAlgo === 'rr') {
        selected = readyQueue[0];
      } else if (schedulerAlgo === 'priority') {
        selected = [...readyQueue].sort((a, b) => b.priority - a.priority)[0];
      } else if (schedulerAlgo === 'sjf') {
        selected = [...readyQueue].sort((a, b) => a.progress - b.progress)[0];
      }

      if (selected) {
        nextRunningId = selected.id;
        const idx = nextProcesses.findIndex(p => p.id === selected.id);
        nextProcesses[idx].state = STATES.RUNNING;
        nextCSCount++;
      }
    }

    // Update system stats
    const cpu = nextRunningId ? Math.floor(Math.random() * 20) + 80 : Math.floor(Math.random() * 5);
    const ram = nextProcesses.filter(p => p.state !== STATES.TERMINATED).reduce((acc, p) => acc + p.memory, 0);

    set({
      processes: nextProcesses,
      runningProcessId: nextRunningId,
      contextSwitchCount: nextCSCount,
      systemTime: get().systemTime + deltaTime * simSpeed,
      cpuUsage: cpu,
      ramUsage: ram,
    });
  },
}));
