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
};

export const createEconomySlice = (set, get) => ({
  economy: { ...INITIAL_ECONOMY_STATE, ledger: [] },

  credit: (amount, reason) => {
    if (amount <= 0) return;

    const { day } = get().shop;
    set((state) => ({
      economy: {
        ...state.economy,
        cash: state.economy.cash + amount,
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
        ledger: [
          makeTransaction(day, amount, 'expense', reason),
          ...state.economy.ledger,
        ].slice(0, MAX_LEDGER_ENTRIES),
      },
    }));
  },

  chargeDailyRent: () => {
    const { day } = get().shop;
    set((state) => ({
      economy: {
        ...state.economy,
        cash: state.economy.cash - state.economy.dailyRent,
        ledger: [
          makeTransaction(
            day,
            state.economy.dailyRent,
            'expense',
            'Aluguel do dia',
          ),
          ...state.economy.ledger,
        ].slice(0, MAX_LEDGER_ENTRIES),
      },
    }));
  },
});
