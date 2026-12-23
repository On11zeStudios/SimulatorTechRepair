import { describe, expect, it } from 'vitest';

import { formatClock, SHIFT_DURATION_MINUTES, summarizeDay } from '@/models/dayCycle';

describe('dayCycle', () => {
  it('formata minutos do expediente como HH:MM', () => {
    expect(formatClock(0)).toBe('08:00');
    expect(formatClock(30)).toBe('08:30');
    expect(formatClock(305)).toBe('13:05');
    expect(formatClock(600)).toBe('18:00');
  });

  it('limita o relógio ao expediente', () => {
    expect(formatClock(-10)).toBe('08:00');
    expect(formatClock(9999)).toBe('18:00');
    expect(SHIFT_DURATION_MINUTES).toBe(600);
  });

  it('resume o dia com lucro líquido', () => {
    expect(
      summarizeDay({
        day: 1,
        totals: { revenue: 500, expenses: 120, rent: 120 },
        cash: 1760,
      }),
    ).toEqual({
      day: 1,
      revenue: 500,
      expenses: 120,
      rent: 120,
      profit: 260,
      cash: 1760,
    });
  });

  it('usa o aluguel padrão quando o total não informa', () => {
    const summary = summarizeDay({
      day: 2,
      totals: { revenue: 0, expenses: 0 },
      cash: 0,
    });

    expect(summary.rent).toBe(120);
    expect(summary.profit).toBe(-120);
  });
});
