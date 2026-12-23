import { describe, expect, it } from 'vitest';

import { getLevelForRepairs, getLevelProgress, MAX_LEVEL } from '@/models/progression';

describe('progression', () => {
  it.each([
    [0, 1],
    [2, 1],
    [3, 2],
    [7, 2],
    [8, 3],
    [14, 3],
    [15, 4],
    [24, 4],
    [25, 5],
    [99, 5],
  ])('mapeia %i reparos para o nível %i', (repairs, level) => {
    expect(getLevelForRepairs(repairs)).toBe(level);
  });

  it('trata valores inválidos como zero reparos', () => {
    expect(getLevelForRepairs(undefined)).toBe(1);
    expect(getLevelForRepairs(-5)).toBe(1);
  });

  it('calcula o progresso parcial dentro do nível', () => {
    const progress = getLevelProgress(5);

    expect(progress.level).toBe(2);
    expect(progress.nextThreshold).toBe(8);
    expect(progress.ratio).toBeCloseTo((5 - 3) / (8 - 3));
    expect(progress.isMaxLevel).toBe(false);
  });

  it('mantém a barra cheia no nível máximo', () => {
    const progress = getLevelProgress(40);

    expect(progress.level).toBe(MAX_LEVEL);
    expect(progress.ratio).toBe(1);
    expect(progress.isMaxLevel).toBe(true);
  });
});
