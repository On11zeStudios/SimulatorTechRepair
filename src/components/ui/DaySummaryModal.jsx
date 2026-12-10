import { summarizeDay } from '@/models/dayCycle';
import { useGameStore } from '@/store';
import { formatCurrency } from '@/utils/format';

export default function DaySummaryModal() {
  // 3. Estados
  const isOpen = useGameStore((state) => state.ui.daySummaryOpen);
  const day = useGameStore((state) => state.shop.day);
  const totals = useGameStore((state) => state.economy.dailyTotals);
  const cash = useGameStore((state) => state.economy.cash);
  const startNextDay = useGameStore((state) => state.startNextDay);

  if (!isOpen) return null;

  const summary = summarizeDay({ day, totals, cash });

  // 5. Handlers
  const handleStartNextDay = () => startNextDay();

  // 6. Helper de renderização
  const renderRow = ({ label, value, tone, sign }) => (
    <div key={label} className="flex items-center justify-between py-1.5">
      <dt className="text-xs text-ink-soft">{label}</dt>
      <dd className={`text-xs font-semibold tabular-nums ${tone}`}>
        {sign} {formatCurrency(value)}
      </dd>
    </div>
  );

  const rows = [
    {
      label: 'Receita de serviços',
      value: summary.revenue,
      tone: 'text-ok',
      sign: '+',
    },
    {
      label: 'Peças e upgrades',
      value: summary.expenses,
      tone: 'text-bad',
      sign: '-',
    },
    {
      label: 'Aluguel e energia',
      value: summary.rent,
      tone: 'text-bad',
      sign: '-',
    },
  ];

  // 7. JSX
  return (
    <div className="day-summary-overlay pointer-events-auto absolute inset-0 z-30 grid place-items-center bg-base/85 p-4 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="day-summary-title"
        className="day-summary-modal w-full max-w-md rounded-panel bg-surface p-6 shadow-panel ring-1 ring-line"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
              Expediente encerrado
            </p>
            <h2 id="day-summary-title" className="mt-1 text-xl font-semibold text-ink">
              Balanço do Dia {summary.day}
            </h2>
          </div>
          <span className="grid size-9 shrink-0 place-items-center rounded-control bg-brand-soft text-xs font-bold text-brand">
            {summary.day}
          </span>
        </div>

        <dl className="mt-4 divide-y divide-line rounded-control bg-inset px-3 py-1">
          {rows.map(renderRow)}

          <div className="flex items-center justify-between py-2">
            <dt className="text-sm font-semibold text-ink">Lucro líquido</dt>
            <dd
              className={`text-sm font-semibold tabular-nums ${
                summary.profit >= 0 ? 'text-ok' : 'text-bad'
              }`}
            >
              {summary.profit >= 0 ? '+' : '-'} {formatCurrency(Math.abs(summary.profit))}
            </dd>
          </div>
        </dl>

        <div className="mt-3 flex items-center justify-between rounded-control bg-brand-soft px-3 py-2">
          <span className="text-xs font-semibold text-ink-soft">Saldo em caixa</span>
          <span className="text-sm font-semibold text-brand tabular-nums">
            {formatCurrency(summary.cash)}
          </span>
        </div>

        <button
          type="button"
          onClick={handleStartNextDay}
          className="start-next-day-btn mt-4 h-11 w-full rounded-control bg-brand text-sm font-semibold text-white transition-colors duration-150 ease-out-ui hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
        >
          Iniciar Dia {summary.day + 1}
        </button>

        <p className="mt-3 text-center text-[10px] text-ink-muted">
          O relógio reinicia às 08:00 e a oficina volta a receber clientes.
        </p>
      </section>
    </div>
  );
}
