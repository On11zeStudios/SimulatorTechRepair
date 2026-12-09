import { INITIAL_INVENTORY } from '@/models/partCatalog';

export const INITIAL_INVENTORY_STATE = { stock: { ...INITIAL_INVENTORY } };

export const createInventorySlice = (set) => ({
  inventory: { stock: { ...INITIAL_INVENTORY } },

  addStock: (partId, quantity = 1) =>
    set((state) => ({
      inventory: {
        stock: {
          ...state.inventory.stock,
          [partId]: (state.inventory.stock[partId] ?? 0) + quantity,
        },
      },
    })),

  /**
   * Devolve uma peça ao inventário. Aceita o objeto da peça ou apenas o id,
   * usado quando uma peça é removida da bancada.
   */
  addItem: (part, quantity = 1) => {
    const partId = typeof part === 'string' ? part : part?.id;
    if (!partId || quantity <= 0) return;

    set((state) => ({
      inventory: {
        stock: {
          ...state.inventory.stock,
          [partId]: (state.inventory.stock[partId] ?? 0) + quantity,
        },
      },
    }));
  },

  consumeStock: (partId, quantity = 1) =>
    set((state) => {
      const current = state.inventory.stock[partId] ?? 0;
      if (current < quantity) return state;

      const remaining = current - quantity;
      const stock = { ...state.inventory.stock };

      if (remaining === 0) {
        delete stock[partId];
      } else {
        stock[partId] = remaining;
      }

      return { inventory: { stock } };
    }),

  resetStock: () => set({ inventory: { stock: { ...INITIAL_INVENTORY } } }),
});
