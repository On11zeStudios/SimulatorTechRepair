/**
 * Catálogo de peças do MVP. Fonte única de nomes, compatibilidade e preços.
 * `compatibleSlots` lista os slots do dispositivo aceitos por cada peça.
 * `category` indica se a peça é de computador ou de celular.
 * `buyPrice` é o custo na loja; `price` é o valor sugerido cobrado do cliente.
 */
export const PART_CATALOG = {
  'ssd-500': {
    id: 'ssd-500',
    name: 'SSD NVMe 500 GB',
    kind: 'ssd',
    category: 'pc',
    specs: 'NVMe · 500 GB · 3500 MB/s',
    compatibleSlots: ['storage'],
    buyPrice: 180,
    price: 260,
  },
  'ssd-1tb': {
    id: 'ssd-1tb',
    name: 'SSD NVMe 1 TB',
    kind: 'ssd',
    category: 'pc',
    specs: 'NVMe · 1 TB · 5000 MB/s',
    compatibleSlots: ['storage'],
    buyPrice: 300,
    price: 420,
  },
  'hdd-1tb': {
    id: 'hdd-1tb',
    name: 'HD 1 TB',
    kind: 'hdd',
    category: 'pc',
    specs: 'SATA · 1 TB · 7200 RPM',
    compatibleSlots: ['storage'],
    buyPrice: 140,
    price: 200,
  },
  'ram-8gb': {
    id: 'ram-8gb',
    name: 'Memória RAM 8 GB',
    kind: 'ram',
    category: 'pc',
    specs: 'DDR4 · 8 GB · 3200 MHz',
    compatibleSlots: ['ram1', 'ram2'],
    buyPrice: 90,
    price: 160,
  },
  'ram-16gb': {
    id: 'ram-16gb',
    name: 'Memória RAM 16 GB',
    kind: 'ram',
    category: 'pc',
    specs: 'DDR4 · 16 GB · 3200 MHz',
    compatibleSlots: ['ram1', 'ram2'],
    buyPrice: 170,
    price: 280,
  },
  'cpu-basic': {
    id: 'cpu-basic',
    name: 'Processador básico',
    kind: 'cpu',
    category: 'pc',
    specs: '4 núcleos · 3.2 GHz',
    compatibleSlots: ['cpu'],
    buyPrice: 250,
    price: 350,
  },
  'screen-oled': {
    id: 'screen-oled',
    name: 'Tela OLED 6.1"',
    kind: 'screen',
    category: 'smartphone',
    specs: 'OLED · 6.1" · 60 Hz',
    compatibleSlots: ['screen'],
    buyPrice: 220,
    price: 320,
  },
  'battery-liion': {
    id: 'battery-liion',
    name: 'Bateria Li-Ion 4000 mAh',
    kind: 'battery',
    category: 'smartphone',
    specs: 'Li-Ion · 4000 mAh · 3.8 V',
    compatibleSlots: ['battery'],
    buyPrice: 120,
    price: 190,
  },
  'charging-port': {
    id: 'charging-port',
    name: 'Conector USB-C',
    kind: 'chargingPort',
    category: 'smartphone',
    specs: 'USB-C · carga rápida 20 W',
    compatibleSlots: ['chargingPort'],
    buyPrice: 70,
    price: 120,
  },
};

/** Estoque inicial de um novo jogo (peças de teste de PC e celular). */
export const INITIAL_INVENTORY = {
  'ssd-500': 2,
  'ram-8gb': 2,
  'screen-oled': 2,
  'battery-liion': 2,
  'charging-port': 1,
};

/** Retorna a definição da peça ou `null` se o id não existir. */
export const getPartById = (partId) => PART_CATALOG[partId] ?? null;
