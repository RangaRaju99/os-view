import { useEffect, useRef } from 'react';
import { useOSStore } from '../store/osStore';

export const useSimulationLoop = () => {
  const updateSimulation = useOSStore((state) => state.updateSimulation);
  const lastTimeRef = useRef(performance.now());

  useEffect(() => {
    let animationFrameId;

    const loop = (currentTime) => {
      const deltaTime = currentTime - lastTimeRef.current;
      lastTimeRef.current = currentTime;

      // Caps deltaTime to avoid huge jumps after tab inactivity
      const cappedDelta = Math.min(deltaTime, 100);
      updateSimulation(cappedDelta);

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(animationFrameId);
  }, [updateSimulation]);
};
