import { describe, expect, it } from 'vitest';

import { validateRepair } from '@/utils/validateRepair';

const createPcDevice = (overrides = {}) => ({
  deviceType: 'pc',
  sidePanelRemoved: false,
  screenRemoved: false,
  backCoverRemoved: false,
  screws: [
    { id: 's1', removed: false },
    { id: 's2', removed: false },
  ],
  dust: 0,
  faults: ['storage_failing'],
  slots: {
    storage: { partId: 'ssd-500', condition: 100, isNew: true },
    ram1: null,
    ram2: null,
  },
  ...overrides,
});

const createPhoneDevice = (overrides = {}) => ({
  deviceType: 'smartphone',
  sidePanelRemoved: false,
  screenRemoved: false,
  backCoverRemoved: false,
  screws: [
    { id: 'p1', removed: false },
    { id: 'p2', removed: false },
  ],
  dust: 0,
  faults: ['worn_battery'],
  slots: {
    screen: { partId: 'screen-oled', condition: 85 },
    battery: { partId: 'battery-liion', condition: 100, isNew: true },
    chargingPort: null,
  },
  ...overrides,
});

const codesOf = (result) => result.issues.map((issue) => issue.code);

describe('validateRepair - PC', () => {
  it('aprova um PC com peça nova, tampas fechadas e parafusos apertados', () => {
    expect(validateRepair(createPcDevice()).ok).toBe(true);
  });

  it('reprova quando não há equipamento na bancada', () => {
    const result = validateRepair(null);

    expect(result.ok).toBe(false);
    expect(codesOf(result)).toContain('missing_device');
  });

  it('reprova tampa aberta e parafusos pendentes', () => {
    const result = validateRepair(
      createPcDevice({
        sidePanelRemoved: true,
        screws: [{ id: 's1', removed: true }],
      }),
    );

    expect(codesOf(result)).toEqual(
      expect.arrayContaining(['panel_open', 'loose_screws']),
    );
    expect(result.messages).toContain('Recoloque a tampa lateral.');
  });

  it('reprova peça antiga no slot exigido', () => {
    const result = validateRepair(
      createPcDevice({
        slots: { storage: { partId: 'hdd-1tb', condition: 45, isNew: false } },
      }),
    );

    expect(codesOf(result)).toContain('missing_new_part:storage');
  });

  it('só exige limpeza quando a ordem envolve poeira', () => {
    expect(validateRepair(createPcDevice({ dust: 80 })).ok).toBe(true);

    const dusty = validateRepair(createPcDevice({ faults: ['dust'], dust: 80 }));
    expect(codesOf(dusty)).toContain('dust_remaining');
    expect(validateRepair(createPcDevice({ faults: ['dust'], dust: 0 })).ok).toBe(true);
  });
});

describe('validateRepair - Smartphone', () => {
  it('aprova um celular com bateria nova, acessos fechados e parafusos apertados', () => {
    expect(validateRepair(createPhoneDevice()).ok).toBe(true);
  });

  it('reprova a tampa traseira aberta', () => {
    const result = validateRepair(createPhoneDevice({ backCoverRemoved: true }));

    expect(codesOf(result)).toContain('back_cover_open');
    expect(result.messages).toContain('Recoloque a tampa traseira.');
  });

  it('reprova a tela removida', () => {
    const result = validateRepair(createPhoneDevice({ screenRemoved: true }));

    expect(codesOf(result)).toContain('panel_open');
    expect(result.messages).toContain('Encaixe a tela do aparelho.');
  });

  it('reprova tela ausente com aparelho fechado', () => {
    const result = validateRepair(
      createPhoneDevice({
        slots: {
          screen: null,
          battery: { partId: 'battery-liion', condition: 100, isNew: true },
        },
      }),
    );

    expect(codesOf(result)).toContain('missing_screen');
  });

  it('reprova bateria antiga no slot exigido', () => {
    const result = validateRepair(
      createPhoneDevice({
        slots: {
          screen: { partId: 'screen-oled', condition: 85 },
          battery: { partId: 'battery-liion', condition: 35, isNew: false },
        },
      }),
    );

    expect(codesOf(result)).toContain('missing_new_part:battery');
  });
});
