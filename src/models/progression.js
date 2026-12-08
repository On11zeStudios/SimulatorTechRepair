/** Reparos concluídos necessários para alcançar cada nível (índice + 1). */
export const REPAIR_THRESHOLDS = [0, 3, 8, 15, 25];

export const MAX_LEVEL = REPAIR_THRESHOLDS.length;
export const MAX_REPUTATION = 100;
export const REPUTATION_PER_REPAIR = 5;

/** Nível correspondente a uma quantidade de reparos concluídos. */
export const getLevelForRepairs = (repairs) => {
  const safeRepairs = Math.max(repairs ?? 0, 0);

  return REPAIR_THRESHOLDS.reduce(
    (level, threshold, index) =>
      safeRepairs >= threshold ? index + 1 : level,
    1,
  );
};

/**
 * Progresso dentro do nível atual, pronto para a barra do HUD.
 * `ratio` vai de 0 a 1; no nível máximo é sempre 1.
 */
export const getLevelProgress = (repairs) => {
  const safeRepairs = Math.max(repairs ?? 0, 0);
  const level = getLevelForRepairs(safeRepairs);

  if (level >= MAX_LEVEL) {
    return {
      level,
      repairs: safeRepairs,
      nextThreshold: null,
      ratio: 1,
      isMaxLevel: true,
    };
  }

  const previousThreshold = REPAIR_THRESHOLDS[level - 1];
  const nextThreshold = REPAIR_THRESHOLDS[level];
  const span = nextThreshold - previousThreshold;

  return {
    level,
    repairs: safeRepairs,
    nextThreshold,
    ratio: span === 0 ? 1 : (safeRepairs - previousThreshold) / span,
    isMaxLevel: false,
  };
};
