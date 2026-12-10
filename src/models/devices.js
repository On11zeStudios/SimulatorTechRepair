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

/** Acesso principal aberto: tampa lateral no PC, tela ou tampa traseira no celular. */
export const isDeviceOpen = (device) => {
  if (!device) return false;

  return isSmartphone(device)
    ? Boolean(device.screenRemoved || device.backCoverRemoved)
    : Boolean(device.sidePanelRemoved);
};

export const SLOT_ACCESS = {
  PANEL: 'panel',
  SCREEN: 'screen',
  BACK_COVER: 'backCover',
};

/** De onde cada slot pode ser acessado. */
export const getSlotAccess = (device, slot) => {
  if (!isSmartphone(device)) return SLOT_ACCESS.PANEL;

  return slot === 'screen' ? SLOT_ACCESS.SCREEN : SLOT_ACCESS.BACK_COVER;
};

export const hasSlotAccess = (device, slot) => {
  if (!device) return false;

  switch (getSlotAccess(device, slot)) {
    case SLOT_ACCESS.SCREEN:
      return Boolean(device.screenRemoved);
    case SLOT_ACCESS.BACK_COVER:
      return Boolean(device.backCoverRemoved);
    default:
      return Boolean(device.sidePanelRemoved);
  }
};

export const getAccessClosedMessage = (device, slot) => {
  switch (getSlotAccess(device, slot)) {
    case SLOT_ACCESS.SCREEN:
      return 'Remova a tela frontal primeiro.';
    case SLOT_ACCESS.BACK_COVER:
      return 'Vire o celular e abra a tampa traseira.';
    default:
      return 'Abra a tampa lateral primeiro.';
  }
};

export const getDeviceLabel = (deviceOrOrder) =>
  DEVICE_LABELS[getDeviceType(deviceOrOrder)] ?? DEVICE_LABELS.pc;
