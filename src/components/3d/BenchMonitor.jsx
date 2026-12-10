import { useEffect, useMemo } from 'react';

import { CanvasTexture, SRGBColorSpace } from 'three';

import { isSmartphone } from '@/models/devices';
import { useGameStore } from '@/store';

const SCREEN_WIDTH = 512;
const SCREEN_HEIGHT = 288;
const BRAND = '#2e7bff';
const INK = '#e8eef9';
const MUTED = '#6f819b';
const OK = '#2ed47a';
const WARN = '#f5a524';

const drawStandby = (context) => {
  context.fillStyle = '#050a12';
  context.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

  context.strokeStyle = '#101a2b';
  context.lineWidth = 1;
  for (let x = 0; x < SCREEN_WIDTH; x += 32) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, SCREEN_HEIGHT);
    context.stroke();
  }
  for (let y = 0; y < SCREEN_HEIGHT; y += 32) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(SCREEN_WIDTH, y);
    context.stroke();
  }

  context.fillStyle = BRAND;
  context.font = '700 30px monospace';
  context.fillText('STR // DIAGNOSTICS', 36, 96);

  context.fillStyle = MUTED;
  context.font = '16px monospace';
  context.fillText('BANCADA 01 · AGUARDANDO EQUIPAMENTO', 36, 132);
  context.fillText('CONECTE UM DISPOSITIVO PARA INICIAR', 36, 156);

  context.strokeStyle = BRAND;
  context.globalAlpha = 0.5;
  context.strokeRect(36, 190, 440, 54);
  context.globalAlpha = 1;
  context.fillStyle = MUTED;
  context.font = '13px monospace';
  context.fillText('STANDBY', 52, 222);
};

const drawDiagnostic = (context, device, stage) => {
  context.fillStyle = '#061018';
  context.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

  context.fillStyle = '#0e2233';
  context.fillRect(0, 0, SCREEN_WIDTH, 44);
  context.fillStyle = BRAND;
  context.font = '700 19px monospace';
  context.fillText('DIAGNÓSTICO ATIVO', 18, 29);
  context.fillStyle = OK;
  context.font = '700 15px monospace';
  context.fillText('● ONLINE', SCREEN_WIDTH - 108, 28);

  context.fillStyle = INK;
  context.font = '700 22px monospace';
  context.fillText(isSmartphone(device) ? 'SMARTPHONE' : 'DESKTOP PC', 18, 82);

  context.fillStyle = MUTED;
  context.font = '14px monospace';
  context.fillText(`MODELO: ${device.deviceModelId ?? '-'}`, 18, 104);
  context.fillText(`ESTÁGIO: ${String(stage).toUpperCase()}`, 18, 124);
  context.fillText(`POEIRA: ${device.dust ?? 0}%`, 18, 144);

  const pendingScrews = (device.screws ?? []).filter(
    (screw) => !screw.removed,
  ).length;
  context.fillText(
    `PARAFUSOS: ${pendingScrews}/${device.screws?.length ?? 0}`,
    18,
    164,
  );

  const accessLabel = isSmartphone(device)
    ? device.backCoverRemoved
      ? 'TAMPA TRASEIRA ABERTA'
      : device.screenRemoved
        ? 'TELA ABERTA'
        : 'APARELHO FECHADO'
    : device.sidePanelRemoved
      ? 'TAMPA LATERAL ABERTA'
      : 'GABINETE FECHADO';
  context.fillStyle = device.backCoverRemoved || device.screenRemoved || device.sidePanelRemoved ? WARN : OK;
  context.fillText(accessLabel, 18, 184);
  context.fillStyle = MUTED;

  context.fillText(
    `FALHAS: ${(device.faults ?? []).join(', ') || 'nenhuma'}`,
    18,
    204,
  );

  // Ondas determinísticas
  context.strokeStyle = BRAND;
  context.lineWidth = 1.5;
  context.beginPath();
  const seed = (device.dust ?? 0) + (device.screws?.length ?? 0) * 7;
  for (let x = 0; x <= SCREEN_WIDTH - 170; x += 2) {
    const y =
      238 +
      Math.sin((x + seed) * 0.09) * 8 +
      Math.sin((x + seed) * 0.031) * 5;
    if (x === 0) context.moveTo(x + 18, y);
    else context.lineTo(x + 18, y);
  }
  context.stroke();

  // Barras de slots
  const slots = Object.entries(device.slots ?? {}).slice(0, 4);
  context.font = '12px monospace';
  slots.forEach(([slot, part], index) => {
    const barY = 224 + index * 16;
    const condition = part?.condition ?? 0;
    context.fillStyle = MUTED;
    context.fillText(slot.toUpperCase(), SCREEN_WIDTH - 148, barY + 9);
    context.fillStyle = '#12202f';
    context.fillRect(SCREEN_WIDTH - 100, barY, 80, 8);
    context.fillStyle = condition >= 60 ? OK : WARN;
    context.fillRect(SCREEN_WIDTH - 100, barY, (80 * condition) / 100, 8);
  });
};

/**
 * Monitor widescreen articulado da bancada.
 * A tela usa CanvasTexture redesenhada apenas quando o estado muda.
 */
export default function BenchMonitor({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  const device = useGameStore((state) => state.bench.device);
  const stage = useGameStore((state) => state.bench.stage);

  const { canvas, texture } = useMemo(() => {
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = SCREEN_WIDTH;
    screenCanvas.height = SCREEN_HEIGHT;

    const canvasTexture = new CanvasTexture(screenCanvas);
    canvasTexture.colorSpace = SRGBColorSpace;

    return { canvas: screenCanvas, texture: canvasTexture };
  }, []);

  useEffect(() => {
    const context = canvas.getContext('2d');

    if (device && stage !== 'idle') {
      drawDiagnostic(context, device, stage);
    } else {
      drawStandby(context);
    }

    // oxlint-disable-next-line react/immutability -- CanvasTexture é atualizada imperativamente
    texture.needsUpdate = true;
  }, [canvas, device, stage, texture]);

  return (
    <group position={position} rotation={rotation} name="benchMonitor">
      <mesh position={[0, 0.012, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.11, 0.024, 16]} />
        <meshStandardMaterial color="#1b2432" roughness={0.4} metalness={0.7} />
      </mesh>
      <mesh position={[0, 0.13, -0.02]} castShadow>
        <boxGeometry args={[0.035, 0.24, 0.035]} />
        <meshStandardMaterial color="#2b3a52" roughness={0.35} metalness={0.75} />
      </mesh>
      <mesh position={[0, 0.24, -0.02]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.024, 0.024, 0.04, 12]} />
        <meshStandardMaterial color="#1b2432" roughness={0.3} metalness={0.8} />
      </mesh>
      <mesh position={[0.04, 0.3, 0.02]} rotation={[0.16, 0, -0.55]} castShadow>
        <boxGeometry args={[0.035, 0.2, 0.035]} />
        <meshStandardMaterial color="#2b3a52" roughness={0.35} metalness={0.75} />
      </mesh>

      <group position={[0.08, 0.4, 0.03]} rotation={[-0.14, 0.04, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.54, 0.33, 0.03]} />
          <meshStandardMaterial color="#050a12" roughness={0.3} metalness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.017]}>
          <planeGeometry args={[0.5, 0.29]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.18, -0.01]}>
          <boxGeometry args={[0.1, 0.04, 0.03]} />
          <meshStandardMaterial color="#1b2432" roughness={0.4} metalness={0.7} />
        </mesh>
      </group>
    </group>
  );
}
