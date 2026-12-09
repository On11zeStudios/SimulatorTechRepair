/** Vagas base na recepção. */
export const BASE_QUEUE_SIZE = 3;

/**
 * Catálogo de upgrades permanentes.
 * `effects` é lido pelas regras do jogo (fila, pagamento, parafusos, reputação).
 */
export const UPGRADES = [
  {
    id: 'electricScrewdriver',
    name: 'Parafusadeira Elétrica',
    tag: 'ferramenta',
    description:
      'Remove ou recoloca todos os parafusos do gabinete com um único clique.',
    price: 320,
    maxLevel: 1,
    effects: { screwdriver: true },
  },
  {
    id: 'airBlower',
    name: 'Soprador de Ar Industrial',
    tag: 'ferramenta',
    description:
      'Limpeza instantânea de poeira e +15% no pagamento de ordens de limpeza.',
    price: 260,
    maxLevel: 1,
    effects: { cleaningBonus: 0.15 },
  },
  {
    id: 'queueCapacity',
    name: 'Expansão da Recepção',
    tag: 'estrutura',
    description: '+2 vagas na fila de clientes por nível.',
    price: 400,
    maxLevel: 2,
    effects: { queueBonus: 2 },
  },
  {
    id: 'benchEfficiency',
    name: 'Ferramentas de Precisão',
    tag: 'bancada',
    description:
      '+3 de reputação por reparo e realce dos slots com defeito na placa-mãe.',
    price: 350,
    maxLevel: 1,
    effects: { reputationBonus: 3, faultHighlight: true },
  },
];

export const getUpgradeById = (upgradeId) =>
  UPGRADES.find((upgrade) => upgrade.id === upgradeId) ?? null;

export const getUpgradeLevel = (upgrades, upgradeId) =>
  upgrades?.[upgradeId] ?? 0;

export const hasUpgrade = (upgrades, upgradeId) =>
  getUpgradeLevel(upgrades, upgradeId) > 0;

/** Preço do próximo nível (cresce 60% por nível já comprado). */
export const getUpgradePrice = (upgrade, currentLevel) =>
  Math.round(upgrade.price * (1 + currentLevel * 0.6));

export const getMaxQueueSize = (upgrades) =>
  BASE_QUEUE_SIZE + getUpgradeLevel(upgrades, 'queueCapacity') * 2;
