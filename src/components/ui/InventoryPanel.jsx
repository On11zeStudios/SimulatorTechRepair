import { isDeviceOpen } from '@/models/devices';
import { getPartById } from '@/models/partCatalog';
import { useGameStore } from '@/store';
import { playInstallSound } from '@/utils/soundEffects';

const findEmptyCompatibleSlot = (device, part) =>
  part.compatibleSlots.find(
    (slot) => device && slot in device.slots && !device.slots[slot],
  );

export default function InventoryPanel() {
  const stock = useGameStore((state) => state.inventory.stock);
  const device = useGameStore((state) => state.bench.device);
  const installPart = useGameStore((state) => state.installPart);

  const deviceOpen = isDeviceOpen(device);

  const stockEntries = Object.entries(stock).filter(([, quantity]) => quantity > 0);

  const handleInstall = (part) => {
    const targetSlot =
      findEmptyCompatibleSlot(device, part) ?? part.compatibleSlots[0];

    const result = installPart(targetSlot, part);
    if (result.ok) playInstallSound();
  };

  return (
    <aside className="inventory-panel pointer-events-auto flex max-h-[52vh] w-80 shrink-0 flex-col overflow-hidden rounded-panel border border-line bg-surface/90 shadow-panel backdrop-blur-sm">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-ink">Inventário</h2>
          <p className="text-[11px] text-ink-muted">
            {deviceOpen ? 'Aparelho aberto' : 'Clique para instalar'}
          </p>
        </div>
        <span className="rounded-md bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand tabular-nums">
          {stockEntries.length}
        </span>
      </div>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
        {stockEntries.length === 0 && (
          <p className="rounded-control border border-dashed border-line px-3 py-6 text-center text-[11px] text-ink-muted">
            Nenhuma peça no estoque.
          </p>
        )}

        {stockEntries.map(([partId, quantity]) => {
          const part = getPartById(partId);

          if (!part) return null;

          const canInstallTarget = findEmptyCompatibleSlot(device, part);
          const isReady = Boolean(deviceOpen && canInstallTarget);

          return (
            <button
              key={partId}
              type="button"
              onClick={() => handleInstall(part)}
              className={`inventory-item flex w-full items-center gap-3 rounded-control bg-elevated p-2.5 text-left ring-1 transition-colors duration-150 ease-out-ui hover:ring-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 ${
                isReady ? 'ring-brand/50' : 'ring-line'
              }`}
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-control bg-inset text-[10px] font-bold uppercase text-ink-soft">
                {part.kind}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-ink">
                  {part.name}
                </span>
                <span className="flex items-center gap-1.5 text-[11px] text-ink-muted">
                  <span
                    className={`rounded px-1 py-px text-[9px] font-semibold uppercase ${
                      part.category === 'smartphone'
                        ? 'bg-info/10 text-info'
                        : 'bg-inset text-ink-soft'
                    }`}
                  >
                    {part.category === 'smartphone' ? 'Celular' : 'PC'}
                  </span>
                  {part.compatibleSlots.join(' · ')}
                </span>
              </span>

              <span className="shrink-0 rounded-md bg-inset px-1.5 py-0.5 text-[11px] font-semibold text-ink tabular-nums">
                ×{quantity}
              </span>
            </button>
          );
        })}
      </div>

      <p className="border-t border-line px-4 py-2 text-[10px] text-ink-muted">
        Peças removidas do aparelho voltam para cá automaticamente.
      </p>
    </aside>
  );
}
