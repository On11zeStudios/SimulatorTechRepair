import { DEVICE_CATALOG, DEVICE_TYPES } from './devices';

const FAULTS_BY_SERVICE = {
  // PC
  'Troca de HD': ['storage_failing'],
  'Limpeza de poeira': ['dust'],
  Formatação: ['no_os'],
  'Upgrade de RAM': ['ram_insufficient'],
  'Instalação de SSD': ['storage_failing'],
  // Celular
  'Troca de Tela Trincada': ['cracked_screen'],
  'Substituição de Bateria Viciada': ['worn_battery'],
  'Reparo de Conector USB-C': ['bad_charging_port'],
};

const PC_SCREW_IDS = ['screw-1', 'screw-2', 'screw-3', 'screw-4'];
const PHONE_SCREW_IDS = ['pentalobe-1', 'pentalobe-2'];

const createPcDevice = (order, faults) => ({
  orderId: order.id,
  deviceType: DEVICE_TYPES.PC,
  deviceModelId: DEVICE_CATALOG.pc.modelId,
  slots: {
    cpu: { partId: 'cpu-basic', condition: 80 },
    ram1: { partId: 'ram-8gb', condition: 90 },
    ram2: null,
    storage: { partId: 'hdd-1tb', condition: 45 },
  },
  screws: PC_SCREW_IDS.map((id) => ({ id, removed: false })),
  sidePanelRemoved: false,
  screenRemoved: false,
  dust: faults.includes('dust') ? 90 : 35,
  osInstalled: !faults.includes('no_os'),
  faults,
  revealedFaults: [],
});

const createSmartphoneDevice = (order, faults) => ({
  orderId: order.id,
  deviceType: DEVICE_TYPES.SMARTPHONE,
  deviceModelId: DEVICE_CATALOG.smartphone.modelId,
  slots: {
    screen: {
      partId: 'screen-oled',
      condition: faults.includes('cracked_screen') ? 20 : 85,
    },
    battery: {
      partId: 'battery-liion',
      condition: faults.includes('worn_battery') ? 35 : 80,
    },
    chargingPort: {
      partId: 'charging-port',
      condition: faults.includes('bad_charging_port') ? 40 : 85,
    },
  },
  screws: PHONE_SCREW_IDS.map((id) => ({ id, removed: false })),
  sidePanelRemoved: false,
  screenRemoved: false,
  backCoverRemoved: false,
  dust: faults.includes('dust') ? 80 : 20,
  osInstalled: true,
  faults,
  revealedFaults: [],
});

/**
 * Monta o dispositivo que entra na bancada a partir de uma ordem.
 * Ordens antigas sem `deviceType` continuam sendo PC.
 */
export const createBenchDeviceForOrder = (order) => {
  // Ordens antigas salvas antes da Fase 5 não têm `faults`.
  const faults = order.faults ?? FAULTS_BY_SERVICE[order.description] ?? [];

  return order.deviceType === DEVICE_TYPES.SMARTPHONE
    ? createSmartphoneDevice(order, faults)
    : createPcDevice(order, faults);
};
