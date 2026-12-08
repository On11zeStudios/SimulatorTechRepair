/**
 * Grupos de peças exigidos por falha revelada no diagnóstico.
 * Cada grupo é satisfeito se QUALQUER um dos slots tiver peça nova.
 */
const REQUIRED_GROUPS_BY_FAULT = {
  storage_failing: [{ label: 'armazenamento', slots: ['storage'] }],
  no_os: [{ label: 'armazenamento', slots: ['storage'] }],
  ram_insufficient: [{ label: 'memória RAM', slots: ['ram1', 'ram2'] }],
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
 * Regras (MVP):
 * 1. Tampa lateral recolocada.
 * 2. Todos os parafusos apertados (nenhum removido).
 * 3. Peça nova instalada no slot exigido pelas falhas reveladas.
 *
 * A limpeza de poeira ainda não entra na validação: a ferramenta de
 * escova será implementada depois e só então `dust` poderá reprovar.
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

  if (device.sidePanelRemoved) {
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
