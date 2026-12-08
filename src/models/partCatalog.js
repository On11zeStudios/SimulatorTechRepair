/**
 * Catálogo de peças do MVP. Fonte única de nomes, compatibilidade e preços.
 * `compatibleSlots` lista os slots do gabinete aceitos por cada peça.
 */
export const PART_CATALOG = {
  'ssd-500': {
    id: 'ssd-500',
    name: 'SSD NVMe 500 GB',
    kind: 'ssd',
    compatibleSlots: ['storage'],
    cost: 180,
    price: 260,
  },
  'hdd-1tb': {
    id: 'hdd-1tb',
    name: 'HD 1 TB',
    kind: 'hdd',
    compatibleSlots: ['storage'],
    cost: 140,
    price: 200,
  },
  'ram-8gb': {
    id: 'ram-8gb',
    name: 'Memória RAM 8 GB',
    kind: 'ram',
    compatibleSlots: ['ram1', 'ram2'],
    cost: 90,
    price: 160,
  },
  'cpu-basic': {
    id: 'cpu-basic',
    name: 'Processador básico',
    kind: 'cpu',
    compatibleSlots: ['cpu'],
    cost: 0,
    price: 0,
  },
};

/** Estoque inicial de um novo jogo. */
export const INITIAL_INVENTORY = {
  'ssd-500': 2,
  'ram-8gb': 2,
};

/** Retorna a definição da peça ou `null` se o id não existir. */
export const getPartById = (partId) => PART_CATALOG[partId] ?? null;
