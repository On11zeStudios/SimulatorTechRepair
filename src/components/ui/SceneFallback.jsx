/** Fallback visual enquanto a cena 3D é preparada. */
export default function SceneFallback({ title = 'Carregando oficina 3D…' }) {
  return (
    <div className="scene-fallback absolute inset-0 grid place-items-center bg-base">
      <div className="flex flex-col items-center gap-3">
        <span className="size-8 animate-spin rounded-full border-2 border-brand/30 border-t-brand" />
        <p className="text-xs font-semibold text-ink-soft">{title}</p>
      </div>
    </div>
  );
}
