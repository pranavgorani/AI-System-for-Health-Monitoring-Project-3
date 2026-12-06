'use client';

import { useEffect, useSyncExternalStore } from 'react';
import {
  INITIAL_STATE,
  getState,
  subscribe,
  stepSimulation,
  hydrateClientWorkspace,
  AppState,
} from './store';

let intervalId: ReturnType<typeof setInterval> | null = null;
let currentRateHz: number = 1;
let visibilityBound = false;

function ensureSimulationLoop(rateHz: number) {
  if (typeof window === 'undefined') return;
  if (intervalId && currentRateHz === rateHz) return;
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
  currentRateHz = rateHz;
  const intervalMs = Math.max(100, Math.round(1000 / rateHz));
  intervalId = setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    stepSimulation();
  }, intervalMs);

  if (!visibilityBound && typeof document !== 'undefined') {
    visibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && getState().isSimulating) {
        stepSimulation();
      }
    });
  }
}

const getServerSnapshot = (): AppState => INITIAL_STATE;

export function useAppState(): AppState {
  const state = useSyncExternalStore(subscribe, getState, getServerSnapshot);

  useEffect(() => {
    hydrateClientWorkspace();
    ensureSimulationLoop(getState().simulationRateHz);

    const unsubscribe = subscribe(() => {
      ensureSimulationLoop(getState().simulationRateHz);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return state;
}
