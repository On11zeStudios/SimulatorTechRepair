import { getPartById } from '@/models/partCatalog';
import { clamp } from '@/utils/math';

export const createShopSlice = (set, get) => ({
  shop: {
    name: 'Tech Repair',
    level: 1,
    reputation: 10,
    day: 1,
    upgrades: [],
    soundEnabled: true,
  },

  setShopName: (name) => set((state) => ({ shop: { ...state.shop, name } })),

  addReputation: (amount) =>
    set((state) => ({
      shop: {
        ...state.shop,
        reputation: clamp(state.shop.reputation + amount, 0, 100),
      },
    })),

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
