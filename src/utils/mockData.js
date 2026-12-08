import { createId } from '@/utils/id';

const CUSTOMERS = [
  'Ana Souza',
  'Bruno Lima',
  'Carla Mendes',
  'Diego Ferreira',
  'Elisa Rocha',
  'Felipe Castro',
  'Gabriela Alves',
  'Henrique Dias',
  'Isabela Martins',
  'João Pereira',
];

/**
 * Serviços disponíveis por nível.
 * `faults` alimenta a bancada e a validação; `minLevel` controla o desbloqueio.
 */
const SERVICES = [
  {
    description: 'Limpeza de poeira',
    faults: ['dust'],
    minLevel: 1,
    minPayout: 80,
    maxPayout: 140,
  },
  {
    description: 'Troca de HD',
    faults: ['storage_failing'],
    minLevel: 1,
    minPayout: 180,
    maxPayout: 320,
  },
  {
    description: 'Instalação de SSD',
    faults: ['storage_failing'],
    minLevel: 1,
    minPayout: 220,
    maxPayout: 380,
  },
  {
    description: 'Formatação',
    faults: ['no_os'],
    minLevel: 1,
    minPayout: 120,
    maxPayout: 200,
  },
  {
    description: 'Upgrade de RAM',
    faults: ['ram_insufficient'],
    minLevel: 1,
    minPayout: 150,
    maxPayout: 260,
  },
  {
    description: 'Limpeza + Upgrade de RAM',
    faults: ['dust', 'ram_insufficient'],
    minLevel: 2,
    minPayout: 260,
    maxPayout: 400,
  },
  {
    description: 'Troca de SSD + Limpeza',
    faults: ['storage_failing', 'dust'],
    minLevel: 2,
    minPayout: 320,
    maxPayout: 460,
  },
  {
    description: 'Revisão completa',
    faults: ['storage_failing', 'ram_insufficient', 'dust'],
    minLevel: 3,
    minPayout: 480,
    maxPayout: 680,
  },
  {
    description: 'Formatação + SSD + RAM',
    faults: ['no_os', 'storage_failing', 'ram_insufficient'],
    minLevel: 4,
    minPayout: 560,
    maxPayout: 760,
  },
  {
    description: 'Restauração premium',
    faults: ['storage_failing', 'ram_insufficient', 'dust', 'no_os'],
    minLevel: 5,
    minPayout: 700,
    maxPayout: 980,
  },
];

const PAYOUT_GROWTH_PER_LEVEL = 0.12;

const pick = (items) => items[Math.floor(Math.random() * items.length)];

const randomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

/**
 * Gera uma ordem de serviço escalando pelo nível da oficina.
 * Níveis altos liberam serviços com múltiplos defeitos e pagamentos maiores.
 * status: 'available' | 'active' | 'completed'
 */
export const generateMockOrder = (level = 1) => {
  const eligibleServices = SERVICES.filter(
    (service) => service.minLevel <= level,
  );
  const service = pick(eligibleServices.length > 0 ? eligibleServices : SERVICES);
  const payoutMultiplier = 1 + (level - 1) * PAYOUT_GROWTH_PER_LEVEL;

  return {
    id: createId(),
    customerName: pick(CUSTOMERS),
    description: service.description,
    faults: [...service.faults],
    payout: Math.round(
      randomInt(service.minPayout, service.maxPayout) * payoutMultiplier,
    ),
    status: 'available',
  };
};

export const generateMockOrders = (count = 1, level = 1) =>
  Array.from({ length: count }, () => generateMockOrder(level));
