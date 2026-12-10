import { useGameStore } from '@/store';
import { formatCurrency } from '@/utils/format';

const categorize = (reason = '') => {
  if (reason.startsWith('Aluguel')) return 'Aluguel';
  if (reason.startsWith('Compra')) return 'Peças';
  if (reason.startsWith('Upgrade')) return 'Upgrades';
  if (reason.startsWith('Pagamento') || reason.startsWith('Bônus')) {
    return 'Serviços';
  }
  return 'Outros';
};

export default function LedgerModal() {
  // 3. Estados
  const activePanel = useGameStore((state) => state.ui.activePanel);
  const ledger = useGameStore((state) => state.economy.ledger);
  const cash = useGameStore((state) => state.economy.cash);
  const setActivePanel = useGameStore((state) => state.setActivePanel);

  if (activePanel !== 'ledger') return null;

  const income = ledger
    .filter((entry) => entry.kind === 'income')
    .reduce((total, entry) => total + entry.amount, 0);
  const expenses = ledger
    .filter((entry) => entry.kind === 'expense')
    .reduce((total, entry) => total + entry.amount, 0);

  // 5. Handlers
  const handleClose = () => setActivePanel('none');

  // 7. JSX
  return (
    <div
      className="ledger-overlay pointer-events-auto absolute inset-0 z-20 grid place-items-center bg-base/70 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="ledger-title"
        className="ledger-modal flex max-h-[82vh] w-full max-w-lg flex-col overflow-hidden rounded-panel bg-surface shadow-panel ring-1 ring-line"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h2 id="ledger-title" className="text-base font-semibold text-ink">
              Livro-Caixa
            </h2>
            <p className="text-xs text-ink-muted">Últimas movimentações da oficina</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-control bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand tabular-nums">
              {formatCurrency(cash)}
            </span>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Fechar extrato"
              className="grid size-8 place-items-center rounded-control text-ink-muted transition-colors duration-150 ease-out-ui hover:bg-white/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
            >
              ✕
            </button>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {ledger.length === 0 ? (
            <p className="rounded-control border border-dashed border-line px-3 py-8 text-center text-xs text-ink-muted">
              Nenhuma movimentação registrada ainda.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {ledger.map((entry) => {
                const isIncome = entry.kind === 'income';

                return (
                  <li
                    key={entry.id}
                    className="ledger-entry flex items-center gap-3 rounded-control bg-elevated px-3 py-2 ring-1 ring-line"
                  >
                    <span
                      className={`size-2 shrink-0 rounded-full ${
                        isIncome ? 'bg-ok' : 'bg-bad'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">
                        {entry.reason}
                      </p>
                      <p className="text-[10px] text-ink-muted">
                        Dia {entry.day} · {categorize(entry.reason)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-sm font-semibold tabular-nums ${
                        isIncome ? 'text-ok' : 'text-bad'
                      }`}
                    >
                      {isIncome ? '+' : '-'} {formatCurrency(entry.amount)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <footer className="grid grid-cols-3 gap-2 border-t border-line px-4 py-3 text-center">
          <div>
            <p className="text-[10px] uppercase tracking-[0.08em] text-ink-muted">
              Receitas
            </p>
            <p className="text-sm font-semibold text-ok tabular-nums">
              + {formatCurrency(income)}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.08em] text-ink-muted">
              Despesas
            </p>
            <p className="text-sm font-semibold text-bad tabular-nums">
              - {formatCurrency(expenses)}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.08em] text-ink-muted">
              Resultado
            </p>
            <p
              className={`text-sm font-semibold tabular-nums ${
                income - expenses >= 0 ? 'text-ink' : 'text-bad'
              }`}
            >
              {formatCurrency(income - expenses)}
            </p>
          </div>
        </footer>
      </section>
    </div>
  );
}
