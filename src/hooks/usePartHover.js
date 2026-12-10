import { useSyncExternalStore } from 'react';

/**
 * Store externo minúsculo para o tooltip 3D.
 * Só notifica quando o alvo em hover muda — nunca por frame.
 */
let hoveredPart = null;
const listeners = new Set();

const emit = () => {
  listeners.forEach((listener) => listener());
};

export const setHoveredPart = (part) => {
  if (!part) return;
  if (hoveredPart && hoveredPart.id === part.id) return;

  hoveredPart = part;
  emit();
};

export const clearHoveredPart = (partId) => {
  if (!hoveredPart) return;
  if (partId && hoveredPart.id !== partId) return;

  hoveredPart = null;
  emit();
};

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => hoveredPart;

export const usePartHover = () =>
  useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
