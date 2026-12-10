import { useHoverHighlight } from '@/hooks/useHoverHighlight';

/** Mesh clicável com hover por mutação de material (sem re-render). */
export default function InteractiveMesh({
  onPress,
  label,
  status,
  hoverOffset,
  children,
  ...meshProps
}) {
  const { meshRef, hoverProps } = useHoverHighlight({
    label,
    status,
    hoverOffset,
  });

  return (
    <mesh
      ref={meshRef}
      {...meshProps}
      {...hoverProps}
      onClick={(event) => {
        event.stopPropagation();
        onPress?.();
      }}
    >
      {children}
    </mesh>
  );
}
