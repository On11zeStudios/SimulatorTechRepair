import { PART_CATALOG } from '@/models/partCatalog';
import { useGameStore } from '@/store';
import { formatCurrency } from '@/utils/format';
import { playInstallSound } from '@/utils/soundEffects';

const STORE_PARTS = Object.values(PART_CATALOG).filter(
  (part) => part.buyPrice > 0,
);

export default function PartsStoreModal() {
  // 3. Estados
  const activePanel = useGameStore((state) => state.ui.activePanel);
  const cash = useGameStore((state) => state.economy.cash);
  const stock = useGameStore((state) => state.inventory.stock);
  const buyPart = useGameStore((state) => state.buyPart);
  const setActivePanel = useGameStore((state) => state.setActivePanel);

  const isOpen = activePanel === 'shop';

  if (!isOpen) return null;

  // 5. Handlers
  const handleBackdropPress = (event) => {
    if (event.target === event.currentTarget) setActivePanel('none');
  };

  const handleBuy = (partId) => {
    const result = buyPart(partId);
    if (result.ok) playInstallSound();
  };

  // 7. JSX
  return (
    <div
      className="parts-store-overlay pointer-events-auto absolute inset-0 z-20 grid place-items-center bg-base/70 p-4 backdrop-blur-[2px]"
      onMouseDown={handleBackdropPress}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="parts-store-title"
        className="parts-store-modal pointer-events-auto flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-panel bg-surface shadow-panel ring-1 ring-line"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h2 id="parts-store-title" className="text-base font-semibold text-ink">
              Loja de Peças
            </h2>
            <p className="text-xs text-ink-muted">
              Reponha o estoque da bancada
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-control bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand tabular-nums">
              {formatCurrency(cash)}
            </span>
            <button
              type="button"
              onClick={() => setActivePanel('none')}
              aria-label="Fechar loja"
              className="grid size-8 place-items-center rounded-control text-ink-muted transition-colors duration-150 ease-out-ui hover:bg-white/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
            >
              ✕
            </button>
          </div>
        </header>

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 overflow-y-auto p-4 sm:grid-cols-2">
          {STORE_PARTS.map((part) => {
            const canAfford = cash >= part.buyPrice;

            return (
              <article
                key={part.id}
                className="part-store-card flex flex-col gap-2 rounded-control bg-elevated p-3 ring-1 ring-line"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {part.name}
                    </p>
                    <p className="text-[11px] text-ink-muted">{part.specs}</p>
                  </div>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span className="rounded-md bg-inset px-1.5 py-0.5 text-[10px] font-semibold uppercase text-ink-soft">
                      {part.kind}
                    </span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                        part.category === 'smartphone'
                          ? 'bg-info/10 text-info'
                          : 'bg-brand-soft text-brand'
                      }`}
                    >
                      {part.category === 'smartphone' ? 'Celular' : 'PC'}
                    </span>
                  </span>
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-2">
                  <div>
                    <p
                      className={`text-sm font-semibold tabular-nums ${
                        canAfford ? 'text-ink' : 'text-bad'
                      }`}
                    >
                      {formatCurrency(part.buyPrice)}
                    </p>
                    <p className="text-[10px] text-ink-muted">
                      Em estoque: {stock[part.id] ?? 0}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBuy(part.id)}
                    className="part-store-buy-btn h-8 rounded-control bg-brand px-3 text-xs font-semibold text-white transition-colors duration-150 ease-out-ui hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
                  >
                    Comprar
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <footer className="border-t border-line px-5 py-3 text-[10px] text-ink-muted">
          As peças compradas entram no inventário imediatamente.
        </footer>
      </section>
    </div>
  );
}
