import { createBenchDeviceForOrder } from '@/models/benchDevice';
import { getMaxQueueSize, hasUpgrade } from '@/models/upgrades';
import { formatCurrency } from '@/utils/format';
import { generateMockOrder, generateMockOrders } from '@/utils/mockData';

export const createInitialOrders = (level = 1) => ({
  availableOrders: generateMockOrders(3, level),
  activeOrder: null,
  completedOrders: [],
});

export const createOrderSlice = (set, get) => ({
  orders: createInitialOrders(),

  /** Adiciona uma ordem à recepção respeitando o limite de vagas. */
  addOrder: (order) => {
    const { shop, orders } = get();
    const maxQueueSize = getMaxQueueSize(shop.upgrades);

    if (orders.availableOrders.length >= maxQueueSize) {
      return { ok: false, reason: 'queue_full' };
    }

    const nextOrder = order ?? generateMockOrder(shop.level);

    set((state) => ({
      orders: {
        ...state.orders,
        availableOrders: [...state.orders.availableOrders, nextOrder],
      },
    }));

    return { ok: true, orderId: nextOrder.id };
  },

  acceptOrder: (orderId) => {
    const { orders, bench } = get();

    if (orders.activeOrder || bench.device) {
      return { ok: false, reason: 'bench_busy' };
    }

    const order = orders.availableOrders.find((item) => item.id === orderId);
    if (!order) return { ok: false, reason: 'not_found' };

    const activeOrder = { ...order, status: 'active' };

    set({
      orders: {
        ...orders,
        availableOrders: orders.availableOrders.filter(
          (item) => item.id !== orderId,
        ),
        activeOrder,
      },
    });

    get().loadDevice(createBenchDeviceForOrder(activeOrder), 'repairing');
    get().pushToast('info', `${order.customerName} entregou o equipamento.`);

    return { ok: true };
  },

  /** Fim do expediente: a recepção esvazia. */
  clearAvailableOrders: () =>
    set((state) => ({
      orders: { ...state.orders, availableOrders: [] },
    })),

  declineOrder: (orderId) =>
    set((state) => ({
      orders: {
        ...state.orders,
        availableOrders: state.orders.availableOrders.filter(
          (item) => item.id !== orderId,
        ),
      },
    })),

  /**
   * Caso de uso que cruza slices: fecha a ordem, paga o jogador, registra a
   * progressão da oficina e libera a bancada.
   */
  completeOrder: (orderId) => {
    const { orders, bench } = get();
    const order = orders.activeOrder;

    if (!order || order.id !== orderId) {
      return { ok: false, reason: 'not_active' };
    }

    if (!bench.device) {
      return { ok: false, reason: 'empty_bench' };
    }

    set({
      orders: {
        ...orders,
        activeOrder: null,
        completedOrders: [
          ...orders.completedOrders,
          { ...order, status: 'completed' },
        ],
      },
    });

    // Bônus do soprador industrial em ordens que envolvem limpeza.
    const cleaningBonus =
      hasUpgrade(get().shop.upgrades, 'airBlower') &&
      (order.faults ?? []).includes('dust')
        ? Math.round(order.payout * 0.15)
        : 0;
    const totalPayout = order.payout + cleaningBonus;

    get().credit(order.payout, 'Pagamento de serviço');
    if (cleaningBonus > 0) {
      get().credit(cleaningBonus, 'Bônus: soprador de ar');
    }

    get().registerRepairCompleted();
    get().clearBench();
    get().pushToast(
      'success',
      `Serviço concluído · +${formatCurrency(totalPayout)}`,
    );

    return { ok: true, payout: totalPayout };
  },
});
