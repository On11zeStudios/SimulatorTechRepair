import { useEffect } from 'react';

import { formatClock } from '@/models/dayCycle';
import { getLevelProgress } from '@/models/progression';
import { useGameStore } from '@/store';
import { formatCurrency } from '@/utils/format';
import { setSoundMuted } from '@/utils/soundEffects';

import BenchControls from './BenchControls';
import InventoryPanel from './InventoryPanel';
import OrderBoard from './OrderBoard';
import PartsStoreModal from './PartsStoreModal';
import UpgradesModal from './UpgradesModal';

const TOAST_TONES = {
  info: 'border-info/50',
  success: 'border-ok/50',
  warning: 'border-warn/50',
  error: 'border-bad/50',
};

function SoundIcon({ enabled }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
      aria-hidden="true"
    >
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      {enabled ? (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 5.5a9 9 0 0 1 0 13" />
        </>
      ) : (
        <>
          <path d="m16 9 5 6" />
          <path d="m21 9-5 6" />
        </>
      )}
    </svg>
  );
}

export default function HUD() {
  // 3. Estados
  const cash = useGameStore((state) => state.economy.cash);
  const day = useGameStore((state) => state.shop.day);
  const clockMinutes = useGameStore((state) => state.shop.clockMinutes);
  const activeOrder = useGameStore((state) => state.orders.activeOrder);
  const closeDay = useGameStore((state) => state.closeDay);
  const completedRepairs = useGameStore((state) => state.shop.completedRepairs);
  const reputation = useGameStore((state) => state.shop.reputation);
  const soundEnabled = useGameStore((state) => state.shop.soundEnabled);
  const activePanel = useGameStore((state) => state.ui.activePanel);
  const cameraMode = useGameStore((state) => state.ui.cameraMode);
  const toasts = useGameStore((state) => state.ui.toasts);
  const toggleCameraMode = useGameStore((state) => state.toggleCameraMode);
  const toggleSound = useGameStore((state) => state.toggleSound);
  const setActivePanel = useGameStore((state) => state.setActivePanel);
  const pushToast = useGameStore((state) => state.pushToast);
  const dismissToast = useGameStore((state) => state.dismissToast);

  // 4. Efeitos
  useEffect(() => {
    setSoundMuted(!soundEnabled);
  }, [soundEnabled]);

  const levelProgress = getLevelProgress(completedRepairs);

  // 5. Handlers
  const handleTogglePanel = (panel) =>
    setActivePanel(activePanel === panel ? 'none' : panel);

  const handleToggleSound = () => {
    toggleSound();
    if (!soundEnabled) pushToast('info', 'Som ativado.');
  };

  const handleEndShift = () => {
    if (activeOrder) {
      pushToast(
        'warning',
        'Conclua o reparo ativo antes de encerrar o expediente.',
      );
      return;
    }

    closeDay();
  };

  // 7. JSX
  return (
    <div className="flex h-full w-full flex-col gap-4 p-4">
      <header className="pointer-events-auto flex items-center justify-between gap-4 rounded-panel border border-line bg-surface/90 px-4 py-2.5 shadow-panel backdrop-blur-sm">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-control bg-brand text-xs font-bold text-white">
            TR
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold">
              <span className="text-brand">Simulator Tech Repair</span>
              <span className="text-ink-muted"> - Alpha</span>
            </h1>
            <p className="text-[11px] text-ink-muted tabular-nums">
              Dia {day} · {formatClock(clockMinutes)} · expediente
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div
            className="shop-level hidden w-32 md:block"
            title={`Reputação ${reputation}/100`}
          >
            <div className="flex items-center justify-between text-[10px]">
              <span className="font-semibold uppercase tracking-[0.08em] text-ink-muted">
                Nível {levelProgress.level}
              </span>
              <span className="text-ink-muted tabular-nums">
                {levelProgress.isMaxLevel
                  ? 'máx.'
                  : `${levelProgress.repairs}/${levelProgress.nextThreshold}`}
              </span>
            </div>
            <div className="mt-1 h-1 overflow-hidden rounded-full bg-inset">
              <div
                className="h-full rounded-full bg-brand transition-[width] duration-300 ease-out-ui"
                style={{ width: `${levelProgress.ratio * 100}%` }}
              />
            </div>
          </div>

          <div className="text-right">
            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
              Caixa
            </p>
            <p className="text-lg font-semibold leading-tight text-ink tabular-nums">
              {formatCurrency(cash)}
            </p>
          </div>

          <button
            type="button"
            onClick={toggleCameraMode}
            className="pointer-events-auto h-9 rounded-control bg-elevated px-3 text-sm font-semibold text-ink-soft ring-1 ring-line transition-colors duration-150 ease-out-ui hover:text-ink hover:ring-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
          >
            Visão: {cameraMode === 'bench' ? 'Bancada' : 'Loja'}
          </button>

          <button
            type="button"
            onClick={() => handleTogglePanel('shop')}
            aria-pressed={activePanel === 'shop'}
            className="pointer-events-auto h-9 rounded-control bg-elevated px-3 text-sm font-semibold text-ink-soft ring-1 ring-line transition-colors duration-150 ease-out-ui hover:text-ink hover:ring-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
          >
            Loja de Peças
          </button>

          <button
            type="button"
            onClick={() => handleTogglePanel('upgrades')}
            aria-pressed={activePanel === 'upgrades'}
            className="pointer-events-auto h-9 rounded-control bg-elevated px-3 text-sm font-semibold text-ink-soft ring-1 ring-line transition-colors duration-150 ease-out-ui hover:text-ink hover:ring-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
          >
            Upgrades
          </button>

          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={soundEnabled ? 'Mutar som' : 'Ativar som'}
            aria-pressed={!soundEnabled}
            title={soundEnabled ? 'Mutar som' : 'Ativar som'}
            className="pointer-events-auto grid size-9 place-items-center rounded-control text-ink-soft ring-1 ring-line transition-colors duration-150 ease-out-ui hover:bg-white/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
          >
            <SoundIcon enabled={soundEnabled} />
          </button>

          <button
            type="button"
            onClick={handleEndShift}
            className="end-shift-btn pointer-events-auto h-9 rounded-control bg-elevated px-3 text-sm font-semibold text-ink-soft ring-1 ring-line transition-colors duration-150 ease-out-ui hover:text-ink hover:ring-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
          >
            Encerrar Dia
          </button>

          <button
            type="button"
            onClick={() =>
              pushToast('info', 'Configurações chegam na próxima fase.')
            }
            className="pointer-events-auto h-9 rounded-control px-3 text-sm font-semibold text-ink-soft transition-colors duration-150 ease-out-ui hover:bg-white/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
          >
            Menu
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 items-stretch justify-between gap-4">
        <OrderBoard />
        <div className="flex min-h-0 flex-col items-end justify-end gap-3">
          <InventoryPanel />
          <BenchControls />
        </div>
      </div>

      <footer className="flex items-end justify-between gap-4">
        <p className="rounded-control border border-line/70 bg-surface/70 px-3 py-1.5 text-[11px] text-ink-muted backdrop-blur-sm">
          Arraste para orbitar · Scroll para zoom · Clique nas peças da torre
        </p>

        <div className="flex flex-col items-end gap-2">
          {toasts.map((toast) => (
            <button
              key={toast.id}
              type="button"
              onClick={() => dismissToast(toast.id)}
              className={`pointer-events-auto rounded-control border-l-2 bg-elevated/95 px-3 py-2 text-xs text-ink-soft shadow-panel backdrop-blur-sm ${TOAST_TONES[toast.kind]}`}
            >
              {toast.message}
            </button>
          ))}
        </div>
      </footer>

      <PartsStoreModal />
      <UpgradesModal />
    </div>
  );
}
