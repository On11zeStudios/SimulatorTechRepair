import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createBenchSlice, INITIAL_BENCH_STATE } from './slices/benchSlice';
import { createEconomySlice, INITIAL_ECONOMY_STATE } from './slices/economySlice';
import {
  createInventorySlice,
  INITIAL_INVENTORY_STATE,
} from './slices/inventorySlice';
import { createInitialOrders, createOrderSlice } from './slices/orderSlice';
import { createShopSlice, INITIAL_SHOP_STATE } from './slices/shopSlice';
import { createUiSlice, INITIAL_UI_STATE } from './slices/uiSlice';

const STORAGE_KEY = 'str-save';
const SAVE_VERSION = 8;

const createInitialGameState = () => ({
  shop: {
    ...INITIAL_SHOP_STATE,
    upgrades: {},
    dailyHistory: [],
  },
  bench: { ...INITIAL_BENCH_STATE },
  inventory: { stock: { ...INITIAL_INVENTORY_STATE.stock } },
  orders: createInitialOrders(),
  economy: {
    ...INITIAL_ECONOMY_STATE,
    ledger: [],
    dailyTotals: { ...INITIAL_ECONOMY_STATE.dailyTotals },
  },
  ui: { ...INITIAL_UI_STATE, toasts: [] },
});

export const useGameStore = create()(
  persist(
    (...args) => ({
      ...createShopSlice(...args),
      ...createBenchSlice(...args),
      ...createInventorySlice(...args),
      ...createOrderSlice(...args),
      ...createEconomySlice(...args),
      ...createUiSlice(...args),
    }),
    {
      name: STORAGE_KEY,
      version: SAVE_VERSION,
      storage: createJSONStorage(() => localStorage),

      /**
       * `bench` e `ui` são efêmeros: nunca vão para o save.
       * Uma ordem ativa volta para a fila no snapshot, para o cliente não sumir
       * quando a página é recarregada no meio do reparo.
       */
      partialize: (state) => ({
        shop: state.shop,
        inventory: state.inventory,
        economy: state.economy,
        orders: {
          availableOrders: state.orders.activeOrder
            ? [
                ...state.orders.availableOrders,
                { ...state.orders.activeOrder, status: 'available' },
              ]
            : state.orders.availableOrders,
          activeOrder: null,
          completedOrders: state.orders.completedOrders,
        },
      }),

      // Merge raso por domínio (1 nível) preserva campos novos de saves antigos.
      // A bancada vem sempre do estado inicial, nunca do save.
      merge: (persisted, current) => {
        const saved = persisted ?? {};

        return {
          ...current,
          shop: { ...current.shop, ...saved.shop },
          bench: current.bench,
          inventory: { ...current.inventory, ...saved.inventory },
          orders: { ...current.orders, ...saved.orders, activeOrder: null },
          economy: { ...current.economy, ...saved.economy },
        };
      },

      migrate: (persisted, version) => {
        if (!persisted) return persisted;

        let migrated = persisted;

        // v1 usava `queue` / `completed`; v2 usa availableOrders / completedOrders.
        if (version < 2) {
          const legacy = migrated.orders ?? {};

          migrated = {
            ...migrated,
            orders: {
              availableOrders: legacy.availableOrders ?? legacy.queue ?? [],
              activeOrder: legacy.activeOrder ?? null,
              completedOrders:
                legacy.completedOrders ?? legacy.completed ?? [],
            },
          };
        }

        // v3 introduz a tampa lateral removível na bancada.
        if (version < 3) {
          const device = migrated.bench?.device;

          migrated = {
            ...migrated,
            bench: device
              ? {
                  ...migrated.bench,
                  device: {
                    ...device,
                    sidePanelRemoved: device.sidePanelRemoved ?? false,
                  },
                }
              : migrated.bench,
          };
        }

        // v6 introduz celulares: ordens antigas ganham `deviceType`.
        if (version < 6) {
          const orders = migrated.orders ?? {};
          const withDeviceType = (order) =>
            order ? { ...order, deviceType: order.deviceType ?? 'pc' } : order;

          migrated = {
            ...migrated,
            inventory: {
              ...(migrated.inventory ?? {}),
              stock: { ...(migrated.inventory?.stock ?? {}) },
            },
            orders: {
              ...orders,
              availableOrders: (orders.availableOrders ?? []).map(
                withDeviceType,
              ),
              completedOrders: (orders.completedOrders ?? []).map(
                withDeviceType,
              ),
              activeOrder: null,
            },
          };
        }

        // v5 troca a lista de upgrades por um mapa de níveis.
        if (version < 5) {
          const legacyUpgrades = migrated.shop?.upgrades;

          migrated = {
            ...migrated,
            shop: {
              ...(migrated.shop ?? {}),
              upgrades: Array.isArray(legacyUpgrades)
                ? Object.fromEntries(legacyUpgrades.map((id) => [id, 1]))
                : (legacyUpgrades ?? {}),
            },
          };
        }

        // v4 deixa de persistir a bancada e a ordem ativa.
        if (version < 4) {
          const nextState = { ...migrated };
          delete nextState.bench;

          nextState.orders = {
            ...(nextState.orders ?? {}),
            activeOrder: null,
          };

          migrated = nextState;
        }

        // v7 introduz relógio do expediente, histórico diário e acumuladores.
        if (version < 7) {
          migrated = {
            ...migrated,
            shop: {
              ...(migrated.shop ?? {}),
              clockMinutes: migrated.shop?.clockMinutes ?? 0,
              dailyHistory: migrated.shop?.dailyHistory ?? [],
            },
            economy: {
              ...(migrated.economy ?? {}),
              dailyTotals: migrated.economy?.dailyTotals ?? {
                revenue: 0,
                expenses: 0,
                rent: 0,
              },
              lastRentDay: migrated.economy?.lastRentDay ?? 0,
            },
          };
        }

        // v8 consolida a identidade da loja e as preferências do rádio.
        if (version < 8) {
          migrated = {
            ...migrated,
            shop: {
              ...(migrated.shop ?? {}),
              shopName:
                migrated.shop?.shopName ??
                migrated.shop?.name ??
                'Simulator Tech Repair',
              radioEnabled: migrated.shop?.radioEnabled ?? false,
              radioTrack: migrated.shop?.radioTrack ?? 'lofi-bench',
            },
          };
        }

        return migrated;
      },
    },
  ),
);

/**
 * Nova Oficina: restaura todos os slices ao estado inicial e apaga o save.
 * A UI volta pausada, exibindo a tela inicial.
 */
export const resetGame = () => {
  useGameStore.setState(createInitialGameState());
  useGameStore.persist.clearStorage();
};
