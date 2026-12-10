import { createId } from '@/utils/id';

const MAX_TOASTS = 3;

/** `paused: true` exibe a tela inicial ao abrir o jogo. */
export const INITIAL_UI_STATE = {
  activePanel: 'none',
  paused: true,
  cameraMode: 'bench',
  daySummaryOpen: false,
  dragPayload: null,
  toasts: [],
};

export const createUiSlice = (set) => ({
  ui: { ...INITIAL_UI_STATE, toasts: [] },

  setActivePanel: (panel) =>
    set((state) => ({ ui: { ...state.ui, activePanel: panel } })),

  togglePause: () =>
    set((state) => ({ ui: { ...state.ui, paused: !state.ui.paused } })),

  openDaySummary: () =>
    set((state) => ({ ui: { ...state.ui, daySummaryOpen: true } })),

  closeDaySummary: () =>
    set((state) => ({ ui: { ...state.ui, daySummaryOpen: false } })),

  setCameraMode: (mode) =>
    set((state) => ({ ui: { ...state.ui, cameraMode: mode } })),

  toggleCameraMode: () =>
    set((state) => ({
      ui: {
        ...state.ui,
        cameraMode: state.ui.cameraMode === 'bench' ? 'shop' : 'bench',
      },
    })),

  beginDrag: (partId) =>
    set((state) => ({ ui: { ...state.ui, dragPayload: { partId } } })),

  endDrag: () =>
    set((state) => ({ ui: { ...state.ui, dragPayload: null } })),

  pushToast: (kind, message) =>
    set((state) => ({
      ui: {
        ...state.ui,
        toasts: [
          ...state.ui.toasts,
          { id: createId(), kind, message },
        ].slice(-MAX_TOASTS),
      },
    })),

  dismissToast: (id) =>
    set((state) => ({
      ui: {
        ...state.ui,
        toasts: state.ui.toasts.filter((toast) => toast.id !== id),
      },
    })),
});
