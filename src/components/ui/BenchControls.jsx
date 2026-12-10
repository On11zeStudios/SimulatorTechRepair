import { isDeviceOpen, isSmartphone } from '@/models/devices';
import { useGameStore } from '@/store';
import { formatCurrency } from '@/utils/format';
import { playAirSpraySound, playCashSound } from '@/utils/soundEffects';
import { validateRepair } from '@/utils/validateRepair';

export default function BenchControls() {
  // 3. Estados
  const stage = useGameStore((state) => state.bench.stage);
  const device = useGameStore((state) => state.bench.device);
  const activeOrder = useGameStore((state) => state.orders.activeOrder);
  const phoneFlipped = useGameStore((state) => state.bench.phoneFlipped);
  const completeOrder = useGameStore((state) => state.completeOrder);
  const cleanDevice = useGameStore((state) => state.cleanDevice);
  const togglePhoneFlip = useGameStore((state) => state.togglePhoneFlip);
  const pushToast = useGameStore((state) => state.pushToast);

  // Estado derivado (não armazenado): o checklist reflete o device atual.
  const repairCheck = validateRepair(device);
  const deviceOpen = isDeviceOpen(device);
  const dust = device?.dust ?? 0;
  const canClean = deviceOpen && dust > 0;

  if (stage === 'idle' || !device || !activeOrder) return null;

  // 5. Handlers
  const handleClean = () => {
    const result = cleanDevice();
    if (result.ok) playAirSpraySound();
  };

  const handleFlipPhone = () => {
    togglePhoneFlip();
  };

  const handleFinishRepair = () => {
    if (!repairCheck.ok) {
      repairCheck.messages.forEach((message) => pushToast('warning', message));
      return;
    }

    const result = completeOrder(activeOrder.id);
    if (result.ok) playCashSound();
  };

  // 6. Helper de renderização
  const renderChecklist = (issues) => {
    if (issues.length === 0) {
      return (
        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-ok">
          <span className="size-1.5 rounded-full bg-ok" />
          Equipamento pronto para devolução
        </p>
      );
    }

    return (
      <ul className="space-y-1">
        {issues.map((issue) => (
          <li
            key={issue.code}
            className="flex items-start gap-1.5 text-[11px] text-warn"
          >
            <span className="mt-1.5 size-1 shrink-0 rounded-full bg-warn" />
            {issue.message}
          </li>
        ))}
      </ul>
    );
  };

  // 7. JSX
  return (
    <aside className="bench-controls pointer-events-auto w-80 rounded-panel border border-line bg-surface/90 p-4 shadow-panel backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
          Bancada
        </p>
        <span className="rounded-md bg-warn/10 px-2 py-0.5 text-[10px] font-semibold text-warn">
          Em reparo
        </span>
      </div>

      <p className="mt-2 text-sm font-semibold text-ink">
        {activeOrder.description}
      </p>
      <p className="text-xs text-ink-soft">
        Cliente: {activeOrder.customerName}
      </p>

      <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs">
        <span className="text-ink-muted">Pagamento</span>
        <span className="font-semibold text-ok tabular-nums">
          {formatCurrency(activeOrder.payout)}
        </span>
      </div>

      {isSmartphone(device) && (
        <button
          type="button"
          onClick={handleFlipPhone}
          className="flip-phone-btn mt-2 h-8 w-full rounded-control bg-elevated text-xs font-semibold text-ink-soft ring-1 ring-line transition-colors duration-150 ease-out-ui hover:text-ink hover:ring-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
        >
          Virar Celular ({phoneFlipped ? 'Verso → Frente' : 'Frente → Verso'})
        </button>
      )}

      <div className="mt-2 rounded-control bg-inset p-2.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-ink-muted">Poeira interna</span>
          <span
            className={`font-semibold tabular-nums ${
              dust > 0 ? 'text-warn' : 'text-ok'
            }`}
          >
            {dust}%
          </span>
        </div>

        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface">
          <div
            className="h-full rounded-full bg-warn transition-[width] duration-200 ease-out-ui"
            style={{ width: `${dust}%` }}
          />
        </div>

        <button
          type="button"
          disabled={!canClean}
          onClick={handleClean}
          className="clean-dust-btn mt-2 h-8 w-full rounded-control bg-elevated text-xs font-semibold text-ink-soft ring-1 ring-line transition-colors duration-150 ease-out-ui hover:text-ink hover:ring-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 disabled:cursor-not-allowed disabled:text-ink-muted disabled:opacity-50"
        >
          Ar Comprimido (Limpar Poeira)
        </button>
      </div>

      <div className="mt-2 rounded-control bg-inset p-2.5">
        {renderChecklist(repairCheck.issues)}
      </div>

      <button
        type="button"
        onClick={handleFinishRepair}
        className="repair-action-btn mt-3 h-10 w-full rounded-control bg-brand text-sm font-semibold text-white transition-colors duration-150 ease-out-ui hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
      >
        Concluir e Devolver
      </button>

      <p className="mt-2 text-center text-[10px] text-ink-muted">
        {isSmartphone(device)
          ? 'Vire o aparelho para acessar a tampa traseira ou a tela.'
          : 'Clique nos parafusos, na tampa e na peça interna da torre.'}
      </p>
    </aside>
  );
}
