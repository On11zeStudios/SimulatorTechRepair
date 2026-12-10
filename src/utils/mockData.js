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
 * `faults` alimenta a bancada e a validação; `minLevel` controla o desbloqueio;
 * `deviceType` define se o atendimento é de PC ou celular.
 */
const SERVICES = [
  // Computadores
  {
    deviceType: 'pc',
    description: 'Limpeza de poeira',
    faults: ['dust'],
    minLevel: 1,
    minPayout: 80,
    maxPayout: 140,
  },
  {
    deviceType: 'pc',
    description: 'Troca de HD',
    faults: ['storage_failing'],
    minLevel: 1,
    minPayout: 180,
    maxPayout: 320,
  },
  {
    deviceType: 'pc',
    description: 'Instalação de SSD',
    faults: ['storage_failing'],
    minLevel: 1,
    minPayout: 220,
    maxPayout: 380,
  },
  {
    deviceType: 'pc',
    description: 'Formatação',
    faults: ['no_os'],
    minLevel: 1,
    minPayout: 120,
    maxPayout: 200,
  },
  {
    deviceType: 'pc',
    description: 'Upgrade de RAM',
    faults: ['ram_insufficient'],
    minLevel: 1,
    minPayout: 150,
    maxPayout: 260,
  },
  {
    deviceType: 'pc',
    description: 'Limpeza + Upgrade de RAM',
    faults: ['dust', 'ram_insufficient'],
    minLevel: 2,
    minPayout: 260,
    maxPayout: 400,
  },
  {
    deviceType: 'pc',
    description: 'Troca de SSD + Limpeza',
    faults: ['storage_failing', 'dust'],
    minLevel: 2,
    minPayout: 320,
    maxPayout: 460,
  },
  {
    deviceType: 'pc',
    description: 'Revisão completa do PC',
    faults: ['storage_failing', 'ram_insufficient', 'dust'],
    minLevel: 3,
    minPayout: 480,
    maxPayout: 680,
  },
  // Celulares
  {
    deviceType: 'smartphone',
    description: 'Troca de Tela Trincada',
    faults: ['cracked_screen'],
    minLevel: 1,
    minPayout: 200,
    maxPayout: 320,
  },
  {
    deviceType: 'smartphone',
    description: 'Substituição de Bateria Viciada',
    faults: ['worn_battery'],
    minLevel: 1,
    minPayout: 120,
    maxPayout: 200,
  },
  {
    deviceType: 'smartphone',
    description: 'Reparo de Conector USB-C',
    faults: ['bad_charging_port'],
    minLevel: 1,
    minPayout: 90,
    maxPayout: 160,
  },
  {
    deviceType: 'smartphone',
    description: 'Tela + Bateria + Limpeza Interna',
    faults: ['cracked_screen', 'worn_battery', 'dust'],
    minLevel: 3,
    minPayout: 380,
    maxPayout: 560,
  },
  {
    deviceType: 'smartphone',
    description: 'Reparo completo do celular',
    faults: ['cracked_screen', 'worn_battery', 'bad_charging_port', 'dust'],
    minLevel: 5,
    minPayout: 550,
    maxPayout: 800,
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
    deviceType: service.deviceType,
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
