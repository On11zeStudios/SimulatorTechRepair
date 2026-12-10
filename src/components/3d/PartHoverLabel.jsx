import { Html } from '@react-three/drei';

import { usePartHover } from '@/hooks/usePartHover';

/**
 * Etiqueta 3D do alvo em hover.
 * Vive fora da árvore dos dispositivos: só ela re-renderiza quando o alvo muda.
 */
export default function PartHoverLabel() {
  const part = usePartHover();

  if (!part) return null;

  return (
    <Html
      position={part.position}
      center={false}
      zIndexRange={[20, 0]}
      style={{ pointerEvents: 'none' }}
      className="pointer-events-none"
    >
      <div className="part-hover-label pointer-events-none -translate-y-full rounded-md border border-line bg-surface/95 px-2.5 py-1.5 shadow-panel backdrop-blur-sm">
        <p className="whitespace-nowrap text-[11px] font-semibold text-ink">
          {part.label}
        </p>
        {part.status && (
          <p className="whitespace-nowrap text-[10px] text-ink-muted">
            {part.status}
          </p>
        )}
      </div>
    </Html>
  );
}
