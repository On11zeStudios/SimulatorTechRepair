import { createId } from '@/utils/id';

const MAX_LEDGER_ENTRIES = 50;

const makeTransaction = (day, amount, kind, reason) => ({
  id: createId(),
  day,
  amount,
  kind,
  reason,
});

export const INITIAL_ECONOMY_STATE = {
  cash: 1500,
  ledger: [],
  dailyRent: 120,
  dailyTotals: { revenue: 0, expenses: 0, rent: 0 },
  lastRentDay: 0,
};

export const createEconomySlice = (set, get) => ({
  economy: {
    ...INITIAL_ECONOMY_STATE,
    ledger: [],
    dailyTotals: { ...INITIAL_ECONOMY_STATE.dailyTotals },
  },

  credit: (amount, reason) => {
    if (amount <= 0) return;

    const { day } = get().shop;
    set((state) => ({
      economy: {
        ...state.economy,
        cash: state.economy.cash + amount,
        dailyTotals: {
          ...state.economy.dailyTotals,
          revenue: state.economy.dailyTotals.revenue + amount,
        },
        ledger: [
          makeTransaction(day, amount, 'income', reason),
          ...state.economy.ledger,
        ].slice(0, MAX_LEDGER_ENTRIES),
      },
    }));
  },

  /** Atalho de crédito usado pelo core loop de ordens. */
  addCash: (amount) => get().credit(amount, 'Pagamento de serviço'),

  /**
   * Debita apenas se houver saldo. Retorna `true` quando a compra foi efetuada,
   * mantendo o caixa nunca negativo em compras do jogador.
   */
  spendCash: (amount, reason) => {
    if (amount <= 0) return false;
    if (get().economy.cash < amount) return false;

    get().debit(amount, reason);
    return true;
  },

  debit: (amount, reason) => {
    if (amount <= 0) return;

    const { day } = get().shop;
    set((state) => ({
      economy: {
        ...state.economy,
        cash: state.economy.cash - amount,
        dailyTotals: {
          ...state.economy.dailyTotals,
          expenses: state.economy.dailyTotals.expenses + amount,
        },
        ledger: [
          makeTransaction(day, amount, 'expense', reason),
          ...state.economy.ledger,
        ].slice(0, MAX_LEDGER_ENTRIES),
      },
    }));
  },

  /** Cobra o aluguel uma única vez por dia. */
  chargeDailyRent: () => {
    const { day } = get().shop;
    if (get().economy.lastRentDay === day) {
      return { ok: false, reason: 'already_charged' };
    }

    set((state) => ({
      economy: {
        ...state.economy,
        cash: state.economy.cash - state.economy.dailyRent,
        lastRentDay: day,
        dailyTotals: {
          ...state.economy.dailyTotals,
          rent: state.economy.dailyTotals.rent + state.economy.dailyRent,
        },
        ledger: [
          makeTransaction(
            day,
            state.economy.dailyRent,
            'expense',
            `Aluguel e energia (Dia ${day})`,
          ),
          ...state.economy.ledger,
        ].slice(0, MAX_LEDGER_ENTRIES),
      },
    }));

    return { ok: true, amount: get().economy.dailyRent };
  },

  resetDailyTotals: () =>
    set((state) => ({
      economy: {
        ...state.economy,
        dailyTotals: { revenue: 0, expenses: 0, rent: 0 },
      },
    })),
});
