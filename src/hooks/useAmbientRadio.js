import { useEffect } from 'react';

import { useGameStore } from '@/store';
import { startRadio, stopRadio } from '@/utils/ambientRadio';

/** Liga/desliga o rádio procedural conforme as preferências da loja. */
export const useAmbientRadio = () => {
  const radioEnabled = useGameStore((state) => state.shop.radioEnabled);
  const radioTrack = useGameStore((state) => state.shop.radioTrack);
  const soundEnabled = useGameStore((state) => state.shop.soundEnabled);

  useEffect(() => {
    if (!radioEnabled || !soundEnabled) {
      stopRadio();
      return undefined;
    }

    startRadio(radioTrack);

    return () => stopRadio();
  }, [radioEnabled, radioTrack, soundEnabled]);
};
