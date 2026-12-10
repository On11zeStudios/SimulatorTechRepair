import {
  getAccessClosedMessage,
  hasSlotAccess,
  isDeviceOpen,
  isSmartphone,
} from '@/models/devices';
import { getPartById } from '@/models/partCatalog';
import { hasUpgrade } from '@/models/upgrades';
import { clamp } from '@/utils/math';

export const INITIAL_BENCH_STATE = {
  device: null,
  stage: 'idle',
  selectedPartId: null,
  phoneFlipped: false,
};

const resetScrews = (device) =>
  device.screws.map((screw) => ({ ...screw, removed: false }));

export const createBenchSlice = (set, get) => ({
  bench: { ...INITIAL_BENCH_STATE },

  loadDevice: (device, stage = 'intake') =>
    set({ bench: { device, stage, selectedPartId: null, phoneFlipped: false } }),

  clearBench: () => set({ bench: { ...INITIAL_BENCH_STATE } }),

  setStage: (stage) =>
    set((state) => ({ bench: { ...state.bench, stage } })),

  selectPart: (partId) =>
    set((state) => ({ bench: { ...state.bench, selectedPartId: partId } })),

  /** Vira o celular para acessar a tampa traseira (frente/verso). */
  togglePhoneFlip: () => {
    const { device, phoneFlipped } = get().bench;

    if (!device) return { ok: false, reason: 'no_device' };
    if (!isSmartphone(device)) return { ok: false, reason: 'wrong_device' };

    if (isDeviceOpen(device)) {
      get().pushToast('warning', 'Feche o aparelho antes de virar.');
      return { ok: false, reason: 'device_open' };
    }

    set((state) => ({
      bench: { ...state.bench, phoneFlipped: !phoneFlipped },
    }));

    return { ok: true, phoneFlipped: !phoneFlipped };
  },

  /**
   * Parafusos só existem com o aparelho fechado. Removê-los destrava o acesso.
   */
  markScrewRemoved: (screwId) => {
    const { device } = get().bench;

    if (!device) return { ok: false, reason: 'no_device' };
    if (isDeviceOpen(device)) return { ok: false, reason: 'panel_removed' };

    const screw = device.screws.find((item) => item.id === screwId);
    if (!screw || screw.removed) return { ok: false, reason: 'already_removed' };

    // Com a parafusadeira elétrica, qualquer parafuso remove todos de uma vez.
    if (hasUpgrade(get().shop.upgrades, 'electricScrewdriver')) {
      return get().removeAllScrews();
    }

    set((state) => ({
      bench: {
        ...state.bench,
        device: {
          ...state.bench.device,
          screws: state.bench.device.screws.map((item) =>
            item.id === screwId ? { ...item, removed: true } : item,
          ),
        },
      },
    }));

    return { ok: true };
  },

  /** Parafusadeira elétrica: remove todos os parafusos de uma vez. */
  removeAllScrews: () => {
    const { device } = get().bench;

    if (!device) return { ok: false, reason: 'no_device' };
    if (isDeviceOpen(device)) return { ok: false, reason: 'panel_removed' };

    const hasPendingScrews = device.screws.some((screw) => !screw.removed);
    if (!hasPendingScrews) return { ok: false, reason: 'already_removed' };

    set((state) => ({
      bench: {
        ...state.bench,
        device: {
          ...state.bench.device,
          screws: state.bench.device.screws.map((screw) => ({
            ...screw,
            removed: true,
          })),
        },
      },
    }));

    return { ok: true };
  },

  /**
   * Alterna a tampa lateral do PC:
   * - presa + parafusos pendentes → aviso, não abre;
   * - presa + todos removidos → abre;
   * - solta → recoloca e reaperta todos os parafusos.
   */
  toggleSidePanel: () => {
    const { device } = get().bench;

    if (!device) return { ok: false, reason: 'no_device' };
    if (isSmartphone(device)) return { ok: false, reason: 'wrong_device' };

    if (!device.sidePanelRemoved) {
      const pendingScrews = device.screws.filter((screw) => !screw.removed);

      if (pendingScrews.length > 0) {
        get().pushToast('warning', 'Remova os parafusos primeiro.');
        return { ok: false, reason: 'screws_pending' };
      }

      set((state) => ({
        bench: {
          ...state.bench,
          device: { ...state.bench.device, sidePanelRemoved: true },
        },
      }));
      get().pushToast('info', 'Tampa lateral removida.');
      return { ok: true };
    }

    set((state) => ({
      bench: {
        ...state.bench,
        device: {
          ...state.bench.device,
          sidePanelRemoved: false,
          screws: resetScrews(state.bench.device),
        },
      },
    }));
    get().pushToast('success', 'Tampa recolocada e parafusos apertados.');
    return { ok: true };
  },

  /**
   * Abre/fecha a tela frontal do celular (acesso pela frente).
   * Abrir exige parafusos soltos e move a tela antiga para o inventário
   * (ou descarta, se danificada). Fechar exige uma tela instalada.
   */
  toggleScreen: () => {
    const { device, phoneFlipped } = get().bench;

    if (!device) return { ok: false, reason: 'no_device' };
    if (!isSmartphone(device)) return { ok: false, reason: 'wrong_device' };

    if (!device.screenRemoved) {
      if (phoneFlipped) {
        get().pushToast('warning', 'Vire o celular para a frente.');
        return { ok: false, reason: 'phone_flipped' };
      }

      const pendingScrews = device.screws.filter((screw) => !screw.removed);

      if (pendingScrews.length > 0) {
        get().pushToast('warning', 'Remova os parafusos primeiro.');
        return { ok: false, reason: 'screws_pending' };
      }

      const installedScreen = device.slots.screen;
      const slots = { ...device.slots };
      let message = 'Tela removida: interior exposto.';

      if (installedScreen) {
        const catalogPart = getPartById(installedScreen.partId);

        if (installedScreen.condition >= 60) {
          get().addItem(installedScreen.partId);
          message = `${catalogPart?.name ?? 'Tela'} guardada no inventário.`;
        } else {
          message = `${catalogPart?.name ?? 'Tela'} danificada foi descartada.`;
        }

        slots.screen = null;
      }

      set((state) => ({
        bench: {
          ...state.bench,
          device: { ...state.bench.device, screenRemoved: true, slots },
        },
      }));
      get().pushToast('info', message);

      return { ok: true };
    }

    if (!device.slots.screen) {
      get().pushToast('warning', 'Instale uma tela antes de fechar o aparelho.');
      return { ok: false, reason: 'missing_screen' };
    }

    set((state) => ({
      bench: {
        ...state.bench,
        device: {
          ...state.bench.device,
          screenRemoved: false,
          screws: resetScrews(state.bench.device),
        },
      },
    }));
    get().pushToast('success', 'Tela encaixada e parafusos apertados.');

    return { ok: true };
  },

  /**
   * Abre/fecha a tampa traseira (acesso pelo verso).
   * Abrir exige o celular virado e os parafusos soltos.
   */
  toggleBackCover: () => {
    const { device, phoneFlipped } = get().bench;

    if (!device) return { ok: false, reason: 'no_device' };
    if (!isSmartphone(device)) return { ok: false, reason: 'wrong_device' };

    if (!device.backCoverRemoved) {
      if (!phoneFlipped) {
        get().pushToast('warning', 'Vire o celular para o verso.');
        return { ok: false, reason: 'phone_not_flipped' };
      }

      const pendingScrews = device.screws.filter((screw) => !screw.removed);

      if (pendingScrews.length > 0) {
        get().pushToast('warning', 'Remova os parafusos primeiro.');
        return { ok: false, reason: 'screws_pending' };
      }

      set((state) => ({
        bench: {
          ...state.bench,
          device: { ...state.bench.device, backCoverRemoved: true },
        },
      }));
      get().pushToast('info', 'Tampa traseira removida: interior exposto.');

      return { ok: true };
    }

    set((state) => ({
      bench: {
        ...state.bench,
        device: {
          ...state.bench.device,
          backCoverRemoved: false,
          screws: resetScrews(state.bench.device),
        },
      },
    }));
    get().pushToast('success', 'Tampa traseira recolocada e parafusos apertados.');

    return { ok: true };
  },

  /**
   * Remove uma peça interna e devolve ao inventário.
   * Regra: acesso correspondente ao slot aberto.
   */
  removePart: (slot) => {
    const { device } = get().bench;

    if (!device) return { ok: false, reason: 'no_device' };

    if (!hasSlotAccess(device, slot)) {
      get().pushToast('warning', getAccessClosedMessage(device, slot));
      return { ok: false, reason: 'panel_closed' };
    }

    const installedPart = device.slots[slot];
    if (!installedPart) {
      get().pushToast('warning', 'Este slot já está vazio.');
      return { ok: false, reason: 'empty_slot' };
    }

    const catalogPart = getPartById(installedPart.partId);

    set((state) => ({
      bench: {
        ...state.bench,
        device: {
          ...state.bench.device,
          slots: { ...state.bench.device.slots, [slot]: null },
        },
      },
    }));

    get().addItem(installedPart.partId);
    get().pushToast(
      'info',
      `${catalogPart?.name ?? 'Peça'} movida para o inventário.`,
    );

    return { ok: true };
  },

  /**
   * Instala uma peça do inventário em um slot vazio e compatível.
   * Regra: acesso correspondente ao slot aberto e estoque disponível.
   */
  installPart: (slot, part) => {
    const { device } = get().bench;

    if (!device) {
      get().pushToast('warning', 'Aceite uma ordem para usar a bancada.');
      return { ok: false, reason: 'no_device' };
    }

    if (!hasSlotAccess(device, slot)) {
      get().pushToast('warning', getAccessClosedMessage(device, slot));
      return { ok: false, reason: 'panel_closed' };
    }

    if (!(slot in device.slots)) {
      get().pushToast('warning', 'Este aparelho não possui esse slot.');
      return { ok: false, reason: 'unknown_slot' };
    }

    if (device.slots[slot]) {
      get().pushToast('warning', 'Slot ocupado: remova a peça antiga.');
      return { ok: false, reason: 'slot_occupied' };
    }

    if (!part?.compatibleSlots?.includes(slot)) {
      get().pushToast('warning', 'Peça incompatível com este slot.');
      return { ok: false, reason: 'incompatible_part' };
    }

    if ((get().inventory.stock[part.id] ?? 0) < 1) {
      get().pushToast('warning', 'Peça indisponível no inventário.');
      return { ok: false, reason: 'out_of_stock' };
    }

    get().consumeStock(part.id);

    set((state) => ({
      bench: {
        ...state.bench,
        device: {
          ...state.bench.device,
          slots: {
            ...state.bench.device.slots,
            [slot]: { partId: part.id, condition: part.condition ?? 100, isNew: true },
          },
        },
      },
    }));

    get().pushToast('success', `${part.name} instalada em ${slot}.`);
    return { ok: true };
  },

  /** Limpeza interna: exige acesso aberto e sujeira presente. */
  cleanDevice: () => {
    const { device } = get().bench;

    if (!device) return { ok: false, reason: 'no_device' };

    if (!isDeviceOpen(device)) {
      get().pushToast(
        'warning',
        getAccessClosedMessage(device, isSmartphone(device) ? 'battery' : 'storage'),
      );
      return { ok: false, reason: 'panel_closed' };
    }

    if (device.dust <= 0) return { ok: false, reason: 'already_clean' };

    set((state) => ({
      bench: {
        ...state.bench,
        device: { ...state.bench.device, dust: 0 },
      },
    }));
    get().pushToast('success', 'Poeira removida do aparelho.');

    return { ok: true };
  },

  setDust: (dust) =>
    set((state) => {
      if (!state.bench.device) return state;

      return {
        bench: {
          ...state.bench,
          device: { ...state.bench.device, dust: clamp(dust, 0, 100) },
        },
      };
    }),

  revealFault: (fault) =>
    set((state) => {
      const { device } = state.bench;
      if (!device || device.revealedFaults.includes(fault)) return state;

      return {
        bench: {
          ...state.bench,
          device: {
            ...device,
            revealedFaults: [...device.revealedFaults, fault],
          },
        },
      };
    }),
});
