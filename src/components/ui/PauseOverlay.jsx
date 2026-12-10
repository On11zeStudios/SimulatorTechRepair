import { useState } from 'react';

import { resetGame, useGameStore } from '@/store';
import { formatCurrency } from '@/utils/format';

export default function PauseOverlay() {
  // 3. Estados
  const paused = useGameStore((state) => state.ui.paused);
  const soundEnabled = useGameStore((state) => state.shop.soundEnabled);
  const shopName = useGameStore((state) => state.shop.shopName);
  const setShopName = useGameStore((state) => state.setShopName);
  const day = useGameStore((state) => state.shop.day);
  const cash = useGameStore((state) => state.economy.cash);
  const level = useGameStore((state) => state.shop.level);
  const completedRepairs = useGameStore((state) => state.shop.completedRepairs);
  const togglePause = useGameStore((state) => state.togglePause);
  const toggleSound = useGameStore((state) => state.toggleSound);
  const [isConfirmingReset, setIsConfirmingReset] = useState(false);

  if (!paused) return null;

  // 5. Handlers
  const handleContinue = () => togglePause();

  const handleResetRequest = () => setIsConfirmingReset(true);

  const handleResetCancel = () => setIsConfirmingReset(false);

  const handleResetConfirm = () => {
    resetGame();
    setIsConfirmingReset(false);
  };

  // 6. Helper de renderização
  const renderSummary = () => (
    <dl className="grid grid-cols-4 gap-2 rounded-control bg-inset p-3 text-center">
      {[
        ['Dia', day],
        ['Caixa', formatCurrency(cash)],
        ['Nível', level],
        ['Reparos', completedRepairs],
      ].map(([label, value]) => (
        <div key={label}>
          <dt className="text-[10px] uppercase tracking-[0.08em] text-ink-muted">
            {label}
          </dt>
          <dd className="mt-0.5 truncate text-xs font-semibold text-ink tabular-nums">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );

  const renderMainActions = () => (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleContinue}
        className="pause-continue-btn h-11 w-full rounded-control bg-brand text-sm font-semibold text-white transition-colors duration-150 ease-out-ui hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
      >
        Continuar / Jogar
      </button>

      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={!soundEnabled}
        className="pause-sound-btn h-11 w-full rounded-control bg-elevated text-sm font-semibold text-ink-soft ring-1 ring-line transition-colors duration-150 ease-out-ui hover:text-ink hover:ring-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
      >
        Som: {soundEnabled ? 'Ativado' : 'Mudo'}
      </button>

      <button
        type="button"
        onClick={handleResetRequest}
        className="pause-reset-btn h-11 w-full rounded-control bg-bad/10 text-sm font-semibold text-bad ring-1 ring-bad/30 transition-colors duration-150 ease-out-ui hover:bg-bad/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bad/50"
      >
        Nova Oficina (Reset)
      </button>
    </div>
  );

  const renderResetConfirmation = () => (
    <div className="space-y-3">
      <p className="rounded-control bg-bad/10 px-3 py-2 text-xs text-bad ring-1 ring-bad/30">
        Isso apaga caixa, estoque, nível e histórico salvos. A ação não pode ser
        desfeita.
      </p>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleResetCancel}
          className="h-11 rounded-control bg-elevated text-sm font-semibold text-ink-soft ring-1 ring-line transition-colors duration-150 ease-out-ui hover:text-ink hover:ring-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
        >
          Cancelar
        </button>

        <button
          type="button"
          onClick={handleResetConfirm}
          className="confirm-reset-btn h-11 rounded-control bg-bad text-sm font-semibold text-white transition-colors duration-150 ease-out-ui hover:bg-bad/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bad/50"
        >
          Confirmar Reset
        </button>
      </div>
    </div>
  );

  // 7. JSX
  return (
    <div className="pause-overlay pointer-events-auto absolute inset-0 z-30 grid place-items-center bg-base/85 p-4 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="pause-title"
        className="pause-modal w-full max-w-md rounded-panel bg-surface p-6 shadow-panel ring-1 ring-line"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
              Oficina de assistência técnica
            </p>
            <h2 id="pause-title" className="mt-1 text-xl font-semibold text-ink">
              <span className="text-brand">{shopName}</span>
              <span className="text-ink-muted"> · Alpha</span>
            </h2>
          </div>
          <span className="grid size-9 shrink-0 place-items-center rounded-control bg-brand-soft text-xs font-bold text-brand">
            TR
          </span>
        </div>

        <label className="mt-4 block">
          <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
            Nome da oficina
          </span>
          <input
            value={shopName}
            maxLength={40}
            onChange={(event) => setShopName(event.target.value)}
            className="shop-name-input mt-1 h-9 w-full rounded-control bg-inset px-3 text-sm font-semibold text-ink ring-1 ring-line transition-[box-shadow] duration-150 ease-out-ui focus:outline-none focus:ring-2 focus:ring-brand/60"
          />
        </label>

        <div className="mt-3">{renderSummary()}</div>

        <div className="mt-4">
          {isConfirmingReset ? renderResetConfirmation() : renderMainActions()}
        </div>

        <p className="mt-4 text-center text-[10px] text-ink-muted">
          {paused && day > 0
            ? 'Pressione Esc para retomar a oficina.'
            : 'Pressione Esc para abrir a pausa.'}
        </p>
      </section>
    </div>
  );
}
