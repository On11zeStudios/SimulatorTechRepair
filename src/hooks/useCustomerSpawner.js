import { useEffect } from 'react';

import { useGameStore } from '@/store';

const MIN_SPAWN_DELAY = 20000;
const MAX_SPAWN_DELAY = 35000;
const MAX_REPUTATION_SPEEDUP = 0.25;

/**
 * Gera clientes automaticamente enquanto o jogo não está pausado.
 * A reputação reduz levemente o intervalo (até -25%).
 * O limite da fila é aplicado pelo `addOrder`.
 */
export const useCustomerSpawner = () => {
  const paused = useGameStore((state) => state.ui.paused);
  const daySummaryOpen = useGameStore((state) => state.ui.daySummaryOpen);
  const reputation = useGameStore((state) => state.shop.reputation);

  useEffect(() => {
    if (paused || daySummaryOpen) return undefined;

    let timeoutId;
    let cancelled = false;

    const speedFactor =
      1 - Math.min(reputation, 100) / 100 * MAX_REPUTATION_SPEEDUP;

    const scheduleNext = () => {
      const delay =
        (MIN_SPAWN_DELAY + Math.random() * (MAX_SPAWN_DELAY - MIN_SPAWN_DELAY)) *
        speedFactor;

      timeoutId = setTimeout(() => {
        if (cancelled) return;

        useGameStore.getState().addOrder();
        scheduleNext();
      }, delay);
    };

    scheduleNext();

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [paused, daySummaryOpen, reputation]);
};
