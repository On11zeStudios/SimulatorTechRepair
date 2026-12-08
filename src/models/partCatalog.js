/**
 * Catálogo de peças do MVP. Fonte única de nomes, compatibilidade e preços.
 * `compatibleSlots` lista os slots do gabinete aceitos por cada peça.
 * `buyPrice` é o custo na loja; `price` é o valor sugerido cobrado do cliente.
 */
export const PART_CATALOG = {
  'ssd-500': {
    id: 'ssd-500',
    name: 'SSD NVMe 500 GB',
    kind: 'ssd',
    specs: 'NVMe · 500 GB · 3500 MB/s',
    compatibleSlots: ['storage'],
    buyPrice: 180,
    price: 260,
  },
  'ssd-1tb': {
    id: 'ssd-1tb',
    name: 'SSD NVMe 1 TB',
    kind: 'ssd',
    specs: 'NVMe · 1 TB · 5000 MB/s',
    compatibleSlots: ['storage'],
    buyPrice: 300,
    price: 420,
  },
  'hdd-1tb': {
    id: 'hdd-1tb',
    name: 'HD 1 TB',
    kind: 'hdd',
    specs: 'SATA · 1 TB · 7200 RPM',
    compatibleSlots: ['storage'],
    buyPrice: 140,
    price: 200,
  },
  'ram-8gb': {
    id: 'ram-8gb',
    name: 'Memória RAM 8 GB',
    kind: 'ram',
    specs: 'DDR4 · 8 GB · 3200 MHz',
    compatibleSlots: ['ram1', 'ram2'],
    buyPrice: 90,
    price: 160,
  },
  'ram-16gb': {
    id: 'ram-16gb',
    name: 'Memória RAM 16 GB',
    kind: 'ram',
    specs: 'DDR4 · 16 GB · 3200 MHz',
    compatibleSlots: ['ram1', 'ram2'],
    buyPrice: 170,
    price: 280,
  },
  'cpu-basic': {
    id: 'cpu-basic',
    name: 'Processador básico',
    kind: 'cpu',
    specs: '4 núcleos · 3.2 GHz',
    compatibleSlots: ['cpu'],
    buyPrice: 250,
    price: 350,
  },
};

/** Estoque inicial de um novo jogo. */
export const INITIAL_INVENTORY = {
  'ssd-500': 2,
  'ram-8gb': 2,
};

/** Retorna a definição da peça ou `null` se o id não existir. */
export const getPartById = (partId) => PART_CATALOG[partId] ?? null;
