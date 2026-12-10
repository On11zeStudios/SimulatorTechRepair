import { useMemo } from 'react';

import { createBatteryTexture } from '@/utils/proceduralTextures';

import InteractiveMesh from '../InteractiveMesh';

const BATTERY_SIZE = [0.07, 0.0035, 0.045];

/** Bateria Li-Ion com rótulo e cabo flat para a placa lógica. */
export default function BatteryMesh({ position = [0, 0, 0], part = null, onPress }) {
  const batteryTexture = useMemo(() => createBatteryTexture(), []);

  if (!part) {
    return (
      <mesh position={position} name="phone-battery-bay">
        <boxGeometry args={BATTERY_SIZE} />
        <meshStandardMaterial color="#38bdf8" wireframe transparent opacity={0.35} />
      </mesh>
    );
  }

  return (
    <group position={position} name="phone-battery">
      <InteractiveMesh
        label="Bateria Li-Ion"
        status="4000 mAh · clique para remover"
        hoverOffset={0.02}
        castShadow
        onPress={onPress}
      >
        <boxGeometry args={BATTERY_SIZE} />
        <meshStandardMaterial color="#2b313c" metalness={0.55} roughness={0.42} />

        <mesh
          position={[0, BATTERY_SIZE[1] / 2 + 0.001, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[BATTERY_SIZE[0] * 0.92, BATTERY_SIZE[2] * 0.86]} />
          <meshStandardMaterial map={batteryTexture} roughness={0.8} />
        </mesh>

        {/* Cabo flat até a placa lógica */}
        <mesh position={[-0.02, 0.002, -BATTERY_SIZE[2] / 2 - 0.008]}>
          <boxGeometry args={[0.006, 0.0008, 0.018]} />
          <meshStandardMaterial color="#c27a2c" roughness={0.6} />
        </mesh>
        <mesh position={[-0.02, 0.0035, -BATTERY_SIZE[2] / 2 - 0.016]}>
          <boxGeometry args={[0.012, 0.0012, 0.006]} />
          <meshStandardMaterial color="#0a1322" roughness={0.5} metalness={0.4} />
        </mesh>
      </InteractiveMesh>
    </group>
  );
}
