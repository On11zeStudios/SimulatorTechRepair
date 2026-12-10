import { useHoverHighlight } from '@/hooks/useHoverHighlight';

/** Mesh clicável com hover por mutação de material (sem re-render). */
export default function InteractiveMesh({ onPress, children, ...meshProps }) {
  const { meshRef, hoverProps } = useHoverHighlight();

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
