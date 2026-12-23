import { describe, expect, it } from 'vitest';

import {
  BASE_QUEUE_SIZE,
  getMaxQueueSize,
  getUpgradeById,
  getUpgradeLevel,
  getUpgradePrice,
  hasUpgrade,
} from '@/models/upgrades';

describe('upgrades', () => {
  it('começa com a fila base de 3 vagas', () => {
    expect(getMaxQueueSize(undefined)).toBe(BASE_QUEUE_SIZE);
    expect(getMaxQueueSize({})).toBe(3);
  });

  it('expande a fila em +2 por nível da recepção', () => {
    expect(getMaxQueueSize({ queueCapacity: 1 })).toBe(5);
    expect(getMaxQueueSize({ queueCapacity: 2 })).toBe(7);
  });

  it('lê o nível e a posse de um upgrade', () => {
    expect(getUpgradeLevel({ airBlower: 1 }, 'airBlower')).toBe(1);
    expect(getUpgradeLevel({}, 'airBlower')).toBe(0);
    expect(hasUpgrade({ airBlower: 1 }, 'airBlower')).toBe(true);
    expect(hasUpgrade({}, 'airBlower')).toBe(false);
  });

  it('encarece o próximo nível em 60%', () => {
    const upgrade = getUpgradeById('queueCapacity');

    expect(upgrade).not.toBeNull();
    expect(getUpgradePrice(upgrade, 0)).toBe(upgrade.price);
    expect(getUpgradePrice(upgrade, 1)).toBe(Math.round(upgrade.price * 1.6));
  });

  it('retorna null para upgrade desconhecido', () => {
    expect(getUpgradeById('nao-existe')).toBeNull();
  });
});
