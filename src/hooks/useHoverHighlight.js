import { useEffect, useRef } from 'react';

import { Vector3 } from 'three';

import { clearHoveredPart, setHoveredPart } from '@/hooks/usePartHover';

const HOVER_EMISSIVE = '#2e7bff';
const BASE_EMISSIVE = '#000000';
const HOVER_INTENSITY = 0.5;

/**
 * Hover de alta frequência sem re-render:
 * o material do mesh é mutado diretamente via ref.
 * Também publica o alvo no store do tooltip 3D apenas na troca de alvo.
 */
export const useHoverHighlight = ({
  label,
  status,
  hoverOffset = 0.04,
} = {}) => {
  const meshRef = useRef(null);
  const isHovered = useRef(false);
  const worldPosition = useRef(new Vector3());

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

        const mesh = meshRef.current;
        if (mesh && label) {
          mesh.getWorldPosition(worldPosition.current);
          worldPosition.current.y += hoverOffset;
          setHoveredPart({
            id: mesh.uuid,
            label,
            status,
            position: worldPosition.current.toArray(),
          });
        }
      },
      onPointerOut: (event) => {
        event.stopPropagation();
        setHighlight(false);

        if (label) clearHoveredPart(meshRef.current?.uuid);
      },
    },
  };
};
