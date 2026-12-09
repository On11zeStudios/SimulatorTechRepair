import {
  getLevelForRepairs,
  MAX_REPUTATION,
  REPUTATION_PER_REPAIR,
} from '@/models/progression';
import { getPartById } from '@/models/partCatalog';
import { clamp } from '@/utils/math';

/** Estado inicial da loja — reutilizado pelo reset de "Nova Oficina". */
export const INITIAL_SHOP_STATE = {
  name: 'Tech Repair',
  level: 1,
  reputation: 0,
  day: 1,
  upgrades: [],
  soundEnabled: true,
  completedRepairs: 0,
};

export const createShopSlice = (set, get) => ({
  shop: { ...INITIAL_SHOP_STATE },

  setShopName: (name) => set((state) => ({ shop: { ...state.shop, name } })),

  addReputation: (amount) =>
    set((state) => ({
      shop: {
        ...state.shop,
        reputation: clamp(
          state.shop.reputation + amount,
          0,
          MAX_REPUTATION,
        ),
      },
    })),

  /** Chamada ao concluir um reparo: sobe reputação e recalcula o nível. */
  registerRepairCompleted: () =>
    set((state) => {
      const completedRepairs = state.shop.completedRepairs + 1;

      return {
        shop: {
          ...state.shop,
          completedRepairs,
          level: getLevelForRepairs(completedRepairs),
          reputation: clamp(
            state.shop.reputation + REPUTATION_PER_REPAIR,
            0,
            MAX_REPUTATION,
          ),
        },
      };
    }),

  advanceDay: () =>
    set((state) => ({ shop: { ...state.shop, day: state.shop.day + 1 } })),

  toggleSound: () =>
    set((state) => ({
      shop: { ...state.shop, soundEnabled: !state.shop.soundEnabled },
    })),

  /** Compra uma peça: valida saldo, debita, adiciona ao inventário e avisa. */
  buyPart: (partId) => {
    const part = getPartById(partId);
    if (!part) return { ok: false, reason: 'unknown_part' };

    const paid = get().spendCash(part.buyPrice, `Compra: ${part.name}`);

    if (!paid) {
      get().pushToast('error', 'Saldo insuficiente.');
      return { ok: false, reason: 'insufficient_funds' };
    }

    get().addStock(partId, 1);
    get().pushToast('success', `${part.name} adicionada ao inventário.`);

    return { ok: true, partId };
  },
});
