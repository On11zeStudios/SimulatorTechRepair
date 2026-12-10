import { useEffect } from 'react';

import { CLOCK_TICK_MS } from '@/models/dayCycle';
import { useGameStore } from '@/store';

/** Avança o relógio do expediente enquanto o jogo roda e o dia está aberto. */
export const useShopClock = () => {
  const paused = useGameStore((state) => state.ui.paused);
  const daySummaryOpen = useGameStore((state) => state.ui.daySummaryOpen);

  useEffect(() => {
    if (paused || daySummaryOpen) return undefined;

    const intervalId = setInterval(() => {
      useGameStore.getState().advanceClock();
    }, CLOCK_TICK_MS);

    return () => clearInterval(intervalId);
  }, [paused, daySummaryOpen]);
};
