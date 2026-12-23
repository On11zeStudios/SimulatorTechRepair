import { Suspense, useEffect } from 'react';

import { WorkshopScene } from '@/components/3d';
import { DaySummaryModal, HUD, PauseOverlay } from '@/components/ui';
import ErrorBoundary from '@/components/ui/ErrorBoundary';
import SceneFallback from '@/components/ui/SceneFallback';
import { useAmbientRadio } from '@/hooks/useAmbientRadio';
import { useCustomerSpawner } from '@/hooks/useCustomerSpawner';
import { useShopClock } from '@/hooks/useShopClock';
import { useGameStore } from '@/store';

export default function App() {
  // 3. Estados / fluxo
  useCustomerSpawner();
  useShopClock();
  useAmbientRadio();

  // 4. Efeitos
  useEffect(() => {
    const handleKeyDown = (event) => {
      const { ui, setActivePanel, togglePause, toggleCameraMode } =
        useGameStore.getState();

      if (event.key === 'Escape') {
        // O resumo do dia é obrigatório: Esc não fecha.
        if (ui.daySummaryOpen) return;

        // Modal aberto tem prioridade: Esc fecha o modal, não pausa.
        if (ui.activePanel !== 'none') {
          setActivePanel('none');
          return;
        }

        togglePause();
        return;
      }

      const isCameraShortcut =
        event.key === 'c' || event.key === 'C' || event.key === 'Tab';

      if (
        isCameraShortcut &&
        !ui.paused &&
        !ui.daySummaryOpen &&
        ui.activePanel === 'none'
      ) {
        event.preventDefault();
        toggleCameraMode();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // 7. JSX
  return (
    <div className="relative h-screen w-screen overflow-hidden bg-base">
      {/* Camada 3D — fundo */}
      <div className="absolute inset-0">
        <ErrorBoundary>
          <Suspense fallback={<SceneFallback />}>
            <WorkshopScene />
          </Suspense>
        </ErrorBoundary>
      </div>

      {/* Camada de HUD — frente, sem capturar eventos fora dos controles */}
      <div className="pointer-events-none absolute inset-0 z-10">
        <HUD />
        <PauseOverlay />
        <DaySummaryModal />
      </div>
    </div>
  );
}
