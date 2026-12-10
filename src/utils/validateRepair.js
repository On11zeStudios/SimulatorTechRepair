import { isSmartphone } from '@/models/devices';

/**
 * Grupos de peças exigidos por falha revelada no diagnóstico.
 * Cada grupo é satisfeito se QUALQUER um dos slots tiver peça nova.
 */
const REQUIRED_GROUPS_BY_FAULT = {
  storage_failing: [{ label: 'armazenamento', slots: ['storage'] }],
  no_os: [{ label: 'armazenamento', slots: ['storage'] }],
  ram_insufficient: [{ label: 'memória RAM', slots: ['ram1', 'ram2'] }],
  cracked_screen: [{ label: 'tela', slots: ['screen'] }],
  worn_battery: [{ label: 'bateria', slots: ['battery'] }],
  bad_charging_port: [{ label: 'conector USB-C', slots: ['chargingPort'] }],
};

const collectRequiredGroups = (faults) => {
  const groups = new Map();

  faults.forEach((fault) => {
    (REQUIRED_GROUPS_BY_FAULT[fault] ?? []).forEach((group) => {
      groups.set(group.label, group);
    });
  });

  return [...groups.values()];
};

/**
 * Valida se o reparo da bancada pode ser entregue.
 *
 * Regras:
 * 1. Acesso principal fechado (tampa lateral no PC, tela no celular).
 * 2. Todos os parafusos apertados (nenhum removido).
 * 3. Interior limpo quando a ordem envolve poeira (`dust`).
 * 4. Peça nova instalada no slot exigido pelas falhas reveladas.
 *
 * @returns {{ ok: boolean, issues: { code: string, message: string }[], messages: string[] }}
 */
export const validateRepair = (device) => {
  const issues = [];

  if (!device) {
    issues.push({
      code: 'missing_device',
      message: 'Nenhum equipamento na bancada.',
    });
    return { ok: false, issues, messages: issues.map((issue) => issue.message) };
  }

  if (isSmartphone(device)) {
    if (device.backCoverRemoved) {
      issues.push({
        code: 'back_cover_open',
        message: 'Recoloque a tampa traseira.',
      });
    }

    if (device.screenRemoved) {
      issues.push({
        code: 'panel_open',
        message: 'Encaixe a tela do aparelho.',
      });
    }

    // Defensivo: um celular fechado precisa ter a tela encaixada no slot.
    if (!device.screenRemoved && !device.slots?.screen) {
      issues.push({
        code: 'missing_screen',
        message: 'Instale a tela frontal do aparelho.',
      });
    }
  } else if (device.sidePanelRemoved) {
    issues.push({
      code: 'panel_open',
      message: 'Recoloque a tampa lateral.',
    });
  }

  const pendingScrews = (device.screws ?? []).filter(
    (screw) => screw.removed,
  ).length;

  if (pendingScrews > 0) {
    issues.push({
      code: 'loose_screws',
      message: `Aperte ${pendingScrews} parafuso(s) pendente(s).`,
    });
  }

  // Ordens de limpeza só passam com o interior sem poeira.
  if ((device.faults ?? []).includes('dust') && device.dust > 0) {
    issues.push({
      code: 'dust_remaining',
      message: 'Limpe a poeira com ar comprimido.',
    });
  }

  collectRequiredGroups(device.faults ?? []).forEach((group) => {
    const satisfied = group.slots.some(
      (slot) => device.slots?.[slot]?.isNew,
    );

    if (!satisfied) {
      issues.push({
        code: `missing_new_part:${group.slots.join('|')}`,
        message: `Instale uma peça nova de ${group.label}.`,
      });
    }
  });

  return {
    ok: issues.length === 0,
    issues,
    messages: issues.map((issue) => issue.message),
  };
};
