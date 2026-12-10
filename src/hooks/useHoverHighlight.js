import { useEffect, useRef } from 'react';

const HOVER_EMISSIVE = '#2e7bff';
const BASE_EMISSIVE = '#000000';
const HOVER_INTENSITY = 0.5;

/**
 * Hover de alta frequência sem re-render:
 * o material do mesh é mutado diretamente via ref.
 * Reutilizado por todos os dispositivos 3D interativos.
 */
export const useHoverHighlight = () => {
  const meshRef = useRef(null);
  const isHovered = useRef(false);

  const setHighlight = (active) => {
    const mesh = meshRef.current;
    if (!mesh || isHovered.current === active) return;

    isHovered.current = active;
    mesh.material.emissive.set(active ? HOVER_EMISSIVE : BASE_EMISSIVE);
    mesh.material.emissiveIntensity = active ? HOVER_INTENSITY : 0;
    document.body.style.cursor = active ? 'pointer' : 'default';
  };

  useEffect(
    () => () => {
      document.body.style.cursor = 'default';
    },
    [],
  );

  return {
    meshRef,
    hoverProps: {
      onPointerOver: (event) => {
        event.stopPropagation();
        setHighlight(true);
      },
      onPointerOut: (event) => {
        event.stopPropagation();
        setHighlight(false);
      },
    },
  };
};
