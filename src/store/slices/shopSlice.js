import {
  CLOCK_MINUTES_PER_SECOND,
  SHIFT_DURATION_MINUTES,
  summarizeDay,
} from '@/models/dayCycle';
import { getPartById } from '@/models/partCatalog';
import { RADIO_TRACKS } from '@/models/radioTracks';
import {
  getLevelForRepairs,
  MAX_REPUTATION,
  REPUTATION_PER_REPAIR,
} from '@/models/progression';
import {
  getUpgradeById,
  getUpgradeLevel,
  getUpgradePrice,
  hasUpgrade,
} from '@/models/upgrades';
import { clamp } from '@/utils/math';

/** Estado inicial da loja — reutilizado pelo reset de "Nova Oficina". */
export const INITIAL_SHOP_STATE = {
  shopName: 'Simulator Tech Repair',
  level: 1,
  reputation: 0,
  day: 1,
  clockMinutes: 0,
  dailyHistory: [],
  upgrades: {},
  soundEnabled: true,
  radioEnabled: false,
  radioTrack: RADIO_TRACKS[0].id,
  completedRepairs: 0,
};

export const createShopSlice = (set, get) => ({
  shop: { ...INITIAL_SHOP_STATE, upgrades: {} },

  setShopName: (shopName) =>
    set((state) => ({ shop: { ...state.shop, shopName } })),

  toggleRadio: () =>
    set((state) => ({
      shop: { ...state.shop, radioEnabled: !state.shop.radioEnabled },
    })),

  cycleRadioTrack: () =>
    set((state) => {
      const currentIndex = RADIO_TRACKS.findIndex(
        (track) => track.id === state.shop.radioTrack,
      );
      const nextTrack =
        RADIO_TRACKS[(currentIndex + 1) % RADIO_TRACKS.length];

      return { shop: { ...state.shop, radioTrack: nextTrack.id } };
    }),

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
      const reputationBonus = hasUpgrade(
        state.shop.upgrades,
        'benchEfficiency',
      )
        ? 3
        : 0;

      return {
        shop: {
          ...state.shop,
          completedRepairs,
          level: getLevelForRepairs(completedRepairs),
          reputation: clamp(
            state.shop.reputation + REPUTATION_PER_REPAIR + reputationBonus,
            0,
            MAX_REPUTATION,
          ),
        },
      };
    }),

  /** Avança o relógio do expediente; ao chegar em 18:00 fecha o dia. */
  advanceClock: (minutes = CLOCK_MINUTES_PER_SECOND) => {
    const { shop, ui } = get();
    if (ui.paused || ui.daySummaryOpen) return;

    const nextMinutes = shop.clockMinutes + minutes;

    if (nextMinutes >= SHIFT_DURATION_MINUTES) {
      set({ shop: { ...shop, clockMinutes: SHIFT_DURATION_MINUTES } });
      get().closeDay();
      return;
    }

    set({ shop: { ...shop, clockMinutes: nextMinutes } });
  },

  /** Cobra aluguel (uma vez por dia), registra o balanço e abre o resumo. */
  closeDay: () => {
    if (get().ui.daySummaryOpen) return { ok: false, reason: 'already_open' };

    // Clientes remanescentes vão embora ao encerrar o expediente.
    get().clearAvailableOrders();
    get().chargeDailyRent();

    const { shop, economy } = get();
    const summary = summarizeDay({
      day: shop.day,
      totals: economy.dailyTotals,
      cash: economy.cash,
    });
    const history = shop.dailyHistory ?? [];

    if (!history.some((entry) => entry.day === shop.day)) {
      set({
        shop: { ...shop, dailyHistory: [...history, summary].slice(-30) },
      });
    }

    get().openDaySummary();

    return { ok: true, summary };
  },

  /** Fecha o resumo, zera os acumuladores e começa o próximo dia às 08:00. */
  startNextDay: () => {
    const { shop } = get();

    get().closeDaySummary();
    get().resetDailyTotals();
    set({ shop: { ...shop, day: shop.day + 1, clockMinutes: 0 } });

    return { ok: true, day: shop.day + 1 };
  },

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

  /** Compra o próximo nível de um upgrade permanente. */
  buyUpgrade: (upgradeId) => {
    const upgrade = getUpgradeById(upgradeId);
    if (!upgrade) return { ok: false, reason: 'unknown_upgrade' };

    const currentLevel = getUpgradeLevel(get().shop.upgrades, upgradeId);

    if (currentLevel >= upgrade.maxLevel) {
      get().pushToast('info', 'Upgrade já está no nível máximo.');
      return { ok: false, reason: 'max_level' };
    }

    const price = getUpgradePrice(upgrade, currentLevel);
    const paid = get().spendCash(price, `Upgrade: ${upgrade.name}`);

    if (!paid) {
      get().pushToast('error', 'Saldo insuficiente.');
      return { ok: false, reason: 'insufficient_funds' };
    }

    set((state) => ({
      shop: {
        ...state.shop,
        upgrades: {
          ...state.shop.upgrades,
          [upgradeId]: currentLevel + 1,
        },
      },
    }));
    get().pushToast(
      'success',
      `${upgrade.name} nível ${currentLevel + 1} desbloqueado.`,
    );

    return { ok: true, level: currentLevel + 1 };
  },
});
