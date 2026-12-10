/** Regras do expediente diário (ver docs/gdd-core.md). */
export const SHIFT_START_HOUR = 8;
export const SHIFT_END_HOUR = 18;
export const SHIFT_DURATION_MINUTES = (SHIFT_END_HOUR - SHIFT_START_HOUR) * 60;
export const REAL_SECONDS_PER_DAY = 8 * 60;
export const CLOCK_MINUTES_PER_SECOND =
  SHIFT_DURATION_MINUTES / REAL_SECONDS_PER_DAY;
export const CLOCK_TICK_MS = 1000;
export const DAILY_RENT = 120;

const pad = (value) => String(value).padStart(2, '0');

/** Minutos desde 08:00 → "HH:MM". */
export const formatClock = (minutes) => {
  const safeMinutes = Math.max(
    0,
    Math.min(Math.floor(minutes ?? 0), SHIFT_DURATION_MINUTES),
  );
  const totalMinutes = SHIFT_START_HOUR * 60 + safeMinutes;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;

  return `${pad(hours)}:${pad(mins)}`;
};

/** Resumo financeiro de um dia a partir dos acumuladores. */
export const summarizeDay = ({ day, totals, cash }) => {
  const revenue = totals?.revenue ?? 0;
  const expenses = totals?.expenses ?? 0;
  const rent = totals?.rent ?? DAILY_RENT;

  return {
    day,
    revenue,
    expenses,
    rent,
    profit: revenue - expenses - rent,
    cash,
  };
};
