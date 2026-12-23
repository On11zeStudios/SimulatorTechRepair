import { UPGRADES, getUpgradeLevel, getUpgradePrice } from '@/models/upgrades';
import { useGameStore } from '@/store';
import { formatCurrency } from '@/utils/format';
import { playInstallSound } from '@/utils/soundEffects';

export default function UpgradesModal() {
  // 3. Estados
  const activePanel = useGameStore((state) => state.ui.activePanel);
  const cash = useGameStore((state) => state.economy.cash);
  const upgrades = useGameStore((state) => state.shop.upgrades);
  const buyUpgrade = useGameStore((state) => state.buyUpgrade);
  const setActivePanel = useGameStore((state) => state.setActivePanel);

  const isOpen = activePanel === 'upgrades';

  if (!isOpen) return null;

  // 5. Handlers
  const handleBackdropPress = (event) => {
    if (event.target === event.currentTarget) setActivePanel('none');
  };

  const handleBuy = (upgradeId) => {
    const result = buyUpgrade(upgradeId);
    if (result.ok) playInstallSound();
  };

  // 6. Helper de renderização
  const renderLevelPips = (upgrade, level) => (
    <div
      className="flex items-center gap-1"
      aria-label={`Nível ${level} de ${upgrade.maxLevel}`}
    >
      {Array.from({ length: upgrade.maxLevel }, (_, index) => (
        <span
          key={index}
          className={`h-1.5 w-5 rounded-full ${
            index < level ? 'bg-brand' : 'bg-inset ring-1 ring-line'
          }`}
        />
      ))}
    </div>
  );

  // 7. JSX
  return (
    <div
      className="upgrades-store-overlay pointer-events-auto absolute inset-0 z-20 grid place-items-center bg-base/70 p-4 backdrop-blur-[2px]"
      onMouseDown={handleBackdropPress}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="upgrades-title"
        className="upgrades-store-modal pointer-events-auto flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-panel bg-surface shadow-panel ring-1 ring-line"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h2 id="upgrades-title" className="text-base font-semibold text-ink">
              Upgrades da Oficina
            </h2>
            <p className="text-xs text-ink-muted">
              Melhorias permanentes para acelerar os reparos
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-control bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand tabular-nums">
              {formatCurrency(cash)}
            </span>
            <button
              type="button"
              onClick={() => setActivePanel('none')}
              aria-label="Fechar upgrades"
              className="grid size-8 place-items-center rounded-control text-ink-muted transition-colors duration-150 ease-out-ui hover:bg-white/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
            >
              ✕
            </button>
          </div>
        </header>

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 overflow-y-auto p-4 sm:grid-cols-2">
          {UPGRADES.map((upgrade) => {
            const level = getUpgradeLevel(upgrades, upgrade.id);
            const isMaxed = level >= upgrade.maxLevel;
            const price = getUpgradePrice(upgrade, level);
            const canAfford = cash >= price;

            return (
              <article
                key={upgrade.id}
                className="upgrade-card flex flex-col gap-2 rounded-control bg-elevated p-3 ring-1 ring-line"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {upgrade.name}
                    </p>
                    <p className="text-[11px] leading-snug text-ink-muted">
                      {upgrade.description}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md bg-inset px-1.5 py-0.5 text-[10px] font-semibold uppercase text-ink-soft">
                    {upgrade.tag}
                  </span>
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-2">
                  <div className="space-y-1">
                    {renderLevelPips(upgrade, level)}
                    <p
                      className={`text-sm font-semibold tabular-nums ${
                        isMaxed ? 'text-ok' : canAfford ? 'text-ink' : 'text-bad'
                      }`}
                    >
                      {isMaxed ? 'Nível máximo' : formatCurrency(price)}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isMaxed}
                    onClick={() => handleBuy(upgrade.id)}
                    className="upgrade-buy-btn h-8 rounded-control bg-brand px-3 text-xs font-semibold text-white transition-colors duration-150 ease-out-ui hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 disabled:cursor-not-allowed disabled:bg-elevated disabled:text-ink-muted disabled:ring-1 disabled:ring-line"
                  >
                    {isMaxed ? 'Completo' : 'Comprar'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <footer className="border-t border-line px-5 py-3 text-[10px] text-ink-muted">
          Upgrades são permanentes e ficam salvos na oficina.
        </footer>
      </section>
    </div>
  );
}
