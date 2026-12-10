/** Tipos de dispositivo suportados pela bancada. */
export const DEVICE_TYPES = {
  PC: 'pc',
  SMARTPHONE: 'smartphone',
};

export const DEVICE_LABELS = {
  pc: 'Computador',
  smartphone: 'Celular',
};

/** Metadados estruturais de cada tipo de dispositivo. */
export const DEVICE_CATALOG = {
  pc: {
    id: 'pc',
    label: 'Computador',
    modelId: 'desktop-atx',
    slots: ['cpu', 'ram1', 'ram2', 'storage', 'gpu', 'psu', 'cooler'],
    screwCount: 4,
  },
  smartphone: {
    id: 'smartphone',
    label: 'Celular',
    modelId: 'phone-standard',
    slots: ['screen', 'battery', 'chargingPort'],
    screwCount: 2,
  },
};

/** Ordens antigas (Fase 6) não tinham `deviceType`; assumimos PC. */
export const getDeviceType = (deviceOrOrder) =>
  deviceOrOrder?.deviceType ?? DEVICE_TYPES.PC;

export const isSmartphone = (deviceOrOrder) =>
  getDeviceType(deviceOrOrder) === DEVICE_TYPES.SMARTPHONE;

/** Acesso principal aberto: tampa lateral no PC, tela no celular. */
export const isDeviceOpen = (device) => {
  if (!device) return false;

  return isSmartphone(device)
    ? Boolean(device.screenRemoved)
    : Boolean(device.sidePanelRemoved);
};

export const getDeviceLabel = (deviceOrOrder) =>
  DEVICE_LABELS[getDeviceType(deviceOrOrder)] ?? DEVICE_LABELS.pc;
