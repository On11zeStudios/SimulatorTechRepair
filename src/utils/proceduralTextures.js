import { CanvasTexture, SRGBColorSpace } from 'three';

/** RNG determinístico para texturas estáveis entre renders. */
const mulberry32 = (seed) => {
  let value = seed;

  return () => {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let result = Math.imul(value ^ (value >>> 15), 1 | value);
    result = (result + Math.imul(result ^ (result >>> 7), 61 | result)) ^ result;
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
};

const createCanvas = (width, height) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, context: canvas.getContext('2d') };
};

const toTexture = (canvas) => {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
};

/** PCB com trilhas, vias e serigrafia. */
export const createPcbTexture = ({
  base = '#0b2e24',
  trace = '#b9923f',
  silk = '#d7e2ee',
  seed = 7,
  labels = ['J1', 'U4', 'SATA', '24P', 'PCIe'],
  width = 256,
  height = 256,
} = {}) => {
  const { canvas, context } = createCanvas(width, height);
  const random = mulberry32(seed);

  context.fillStyle = base;
  context.fillRect(0, 0, width, height);

  // Variação sutil de tom no PCB
  for (let index = 0; index < 40; index += 1) {
    context.fillStyle = `rgba(255,255,255,${random() * 0.02})`;
    context.fillRect(random() * width, random() * height, random() * 40, random() * 2);
  }

  // Trilhas em ângulos retos
  for (let index = 0; index < 34; index += 1) {
    const startX = random() * width;
    const startY = random() * height;
    const length = 12 + random() * 60;

    context.strokeStyle = index % 5 === 0 ? silk : trace;
    context.globalAlpha = index % 5 === 0 ? 0.5 : 0.75;
    context.lineWidth = index % 3 === 0 ? 1.4 : 0.8;
    context.beginPath();
    context.moveTo(startX, startY);
    context.lineTo(startX + length, startY);
    context.lineTo(startX + length, startY + 8 + random() * 20);
    context.lineTo(startX + length + 12, startY + 8 + random() * 20);
    context.stroke();
    context.globalAlpha = 1;
  }

  // Vias e pads dourados
  for (let index = 0; index < 70; index += 1) {
    context.fillStyle = index % 4 === 0 ? '#e8c46a' : '#1b3d31';
    context.beginPath();
    context.arc(
      random() * width,
      random() * height,
      1.2 + random() * 1.6,
      0,
      Math.PI * 2,
    );
    context.fill();
  }

  // Serigrafia
  context.fillStyle = silk;
  context.font = 'bold 9px monospace';
  labels.forEach((label, index) => {
    context.fillText(label, 12 + (index % 3) * 70, 24 + Math.floor(index / 3) * 96);
  });

  return toTexture(canvas);
};

/** Etiqueta metálica de HD/SSD. */
export const createDriveLabelTexture = ({
  title = 'HDD 1TB',
  subtitle = '7200 RPM · SATA III',
  accent = '#2e7bff',
} = {}) => {
  const { canvas, context } = createCanvas(256, 160);

  context.fillStyle = '#e8eef9';
  context.fillRect(0, 0, 256, 160);
  context.fillStyle = accent;
  context.fillRect(0, 0, 256, 34);
  context.fillStyle = '#0a1322';
  context.font = 'bold 26px sans-serif';
  context.fillText(title, 14, 26);
  context.fillStyle = '#152238';
  context.font = '16px sans-serif';
  context.fillText(subtitle, 14, 64);
  context.font = '12px monospace';
  context.fillText('S/N 8F2K-77QX', 14, 92);
  context.fillText('P/N 3N1V-4410', 14, 112);
  context.fillStyle = '#0a1322';
  for (let index = 0; index < 26; index += 1) {
    context.fillRect(14 + index * 8, 126, index % 3 === 0 ? 5 : 2, 20);
  }

  return toTexture(canvas);
};

/** Rótulo de bateria Li-Ion com avisos. */
export const createBatteryTexture = () => {
  const { canvas, context } = createCanvas(256, 160);

  context.fillStyle = '#1b1f27';
  context.fillRect(0, 0, 256, 160);
  context.strokeStyle = '#3a4150';
  context.lineWidth = 6;
  context.strokeRect(6, 6, 244, 148);
  context.fillStyle = '#e8eef9';
  context.font = 'bold 22px sans-serif';
  context.fillText('Li-Ion Battery', 16, 40);
  context.font = '15px monospace';
  context.fillText('4000 mAh · 3.8 V · 15.2 Wh', 16, 66);
  context.fillText('MODEL BP-40X', 16, 88);
  context.fillStyle = '#f5a524';
  context.beginPath();
  context.moveTo(24, 140);
  context.lineTo(44, 106);
  context.lineTo(64, 140);
  context.closePath();
  context.fill();
  context.fillStyle = '#0a1322';
  context.font = 'bold 18px sans-serif';
  context.fillText('!', 40, 136);
  context.fillStyle = '#e8eef9';
  context.font = '12px sans-serif';
  context.fillText('Não perfurar · Não expor ao calor', 76, 132);
  for (let index = 0; index < 20; index += 1) {
    context.fillStyle = index % 2 === 0 ? '#e8eef9' : '#1b1f27';
    context.fillRect(180 + index * 3, 110, index % 2 === 0 ? 2 : 1, 28);
  }

  return toTexture(canvas);
};

/** Etiqueta da fonte de alimentação. */
export const createPsuLabelTexture = () => {
  const { canvas, context } = createCanvas(200, 100);

  context.fillStyle = '#111826';
  context.fillRect(0, 0, 200, 100);
  context.fillStyle = '#2e7bff';
  context.fillRect(0, 0, 200, 8);
  context.fillStyle = '#e8eef9';
  context.font = 'bold 24px sans-serif';
  context.fillText('500W', 14, 38);
  context.font = '13px monospace';
  context.fillStyle = '#a9b8ce';
  context.fillText('80 PLUS BRONZE', 14, 60);
  context.fillText('ATX 24P · SATA · PCIe', 14, 80);

  return toTexture(canvas);
};

/** Piso técnico de porcelanato com rejunte sutil. */
export const createFloorTexture = () => {
  const { canvas, context } = createCanvas(512, 512);
  const random = mulberry32(41);
  const tileSize = 256;

  context.fillStyle = '#141c28';
  context.fillRect(0, 0, 512, 512);

  for (let row = 0; row < 2; row += 1) {
    for (let column = 0; column < 2; column += 1) {
      const x = column * tileSize;
      const y = row * tileSize;
      context.fillStyle = '#2b3543';
      context.fillRect(x + 4, y + 4, tileSize - 8, tileSize - 8);

      for (let index = 0; index < 40; index += 1) {
        context.fillStyle = `rgba(255,255,255,${random() * 0.035})`;
        context.fillRect(
          x + random() * tileSize,
          y + random() * tileSize,
          random() * 60,
          random() * 3,
        );
      }

      context.strokeStyle = 'rgba(10,16,26,0.35)';
      context.lineWidth = 1;
      for (let vein = 0; vein < 4; vein += 1) {
        context.beginPath();
        context.moveTo(x + random() * tileSize, y);
        context.bezierCurveTo(
          x + random() * tileSize,
          y + tileSize * 0.33,
          x + random() * tileSize,
          y + tileSize * 0.66,
          x + random() * tileSize,
          y + tileSize,
        );
        context.stroke();
      }
    }
  }

  return toTexture(canvas);
};

/** Madeira nobre para o tampo da recepção. */
export const createWoodTexture = () => {
  const { canvas, context } = createCanvas(256, 128);
  const random = mulberry32(9);

  context.fillStyle = '#7a5236';
  context.fillRect(0, 0, 256, 128);

  for (let line = 0; line < 26; line += 1) {
    context.strokeStyle =
      line % 2 === 0 ? 'rgba(50,28,14,0.35)' : 'rgba(255,220,180,0.12)';
    context.lineWidth = 0.6 + random() * 1.8;
    context.beginPath();
    const startY = random() * 128;
    context.moveTo(0, startY);
    for (let x = 0; x <= 256; x += 16) {
      context.lineTo(x, startY + Math.sin(x * 0.05 + line) * 3 + random() * 1.5);
    }
    context.stroke();
  }

  for (let knot = 0; knot < 3; knot += 1) {
    context.strokeStyle = 'rgba(40,22,10,0.5)';
    context.lineWidth = 1.5;
    context.beginPath();
    context.ellipse(
      random() * 256,
      random() * 128,
      6 + random() * 6,
      3 + random() * 3,
      0,
      0,
      Math.PI * 2,
    );
    context.stroke();
  }

  return toTexture(canvas);
};

/** Letreiro luminoso com o nome da loja. */
export const createSignTexture = (shopName = 'Simulator Tech Repair') => {
  const { canvas, context } = createCanvas(1024, 192);

  context.fillStyle = '#070d17';
  context.fillRect(0, 0, 1024, 192);
  context.strokeStyle = '#2e7bff';
  context.lineWidth = 8;
  context.strokeRect(12, 12, 1000, 168);

  let fontSize = 92;
  const fontFor = (size) => `700 ${size}px Inter, system-ui, sans-serif`;
  context.font = fontFor(fontSize);
  while (context.measureText(shopName).width > 880 && fontSize > 28) {
    fontSize -= 4;
    context.font = fontFor(fontSize);
  }

  context.fillStyle = '#e8eef9';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(shopName, 512, 90);

  context.fillStyle = '#2e7bff';
  context.font = '600 26px Inter, system-ui, sans-serif';
  context.fillText('ASSISTÊNCIA TÉCNICA · PC & SMARTPHONE', 512, 152);

  return toTexture(canvas);
};

/** Adesivo técnico discreto para a vitrine. */
export const createStorefrontDecalTexture = () => {
  const { canvas, context } = createCanvas(512, 256);

  context.clearRect(0, 0, 512, 256);
  context.fillStyle = 'rgba(232,238,249,0.85)';
  context.font = '700 44px Inter, system-ui, sans-serif';
  context.textAlign = 'center';
  context.fillText('AUTORIZADA', 256, 92);
  context.fillStyle = '#2e7bff';
  context.fillRect(96, 112, 320, 6);
  context.fillStyle = 'rgba(232,238,249,0.7)';
  context.font = '500 28px Inter, system-ui, sans-serif';
  context.fillText('REPARO DE PC', 256, 164);
  context.fillText('TROCA DE TELA', 256, 202);

  return toTexture(canvas);
};
