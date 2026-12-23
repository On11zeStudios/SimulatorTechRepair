import { useMemo } from 'react';

import { createPcbTexture } from '@/utils/proceduralTextures';

import InteractiveMesh from '../InteractiveMesh';

const BOARD_SIZE = [0.1, 0.002, 0.024];
const SHIELD_SIZE = [0.05, 0.003, 0.018];

/** Placa lógica compacta com blindagens EMI e conectores flex. */
export default function LogicBoardMesh({ position = [0, 0, 0], onPress }) {
  const pcbTexture = useMemo(
    () =>
      createPcbTexture({
        base: '#0a1a16',
        trace: '#8f7430',
        seed: 23,
        width: 128,
        height: 64,
        labels: ['FPC1', 'J2', 'U7'],
      }),
    [],
  );

  return (
    <group position={position} name="phone-logic-board">
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={BOARD_SIZE} />
        <meshStandardMaterial map={pcbTexture} roughness={0.7} metalness={0.2} />
      </mesh>

      <InteractiveMesh
        label="Placa Lógica"
        status="Blindagem EMI · conectores flex"
        hoverOffset={0.015}
        position={[0, 0.003, 0]}
        onPress={onPress}
      >
        <boxGeometry args={SHIELD_SIZE} />
        <meshStandardMaterial color="#aeb8c6" metalness={0.9} roughness={0.28} />

        {[-0.03, 0.03].map((shieldX) => (
          <mesh key={shieldX} position={[shieldX, 0.0008, 0]}>
            <boxGeometry args={[0.018, 0.002, 0.016]} />
            <meshStandardMaterial color="#8a97ab" metalness={0.9} roughness={0.32} />
          </mesh>
        ))}
      </InteractiveMesh>

      {[
        [-0.042, 0.009, 0.008],
        [0.042, 0.009, 0.008],
        [0.0, -0.007, 0.006],
      ].map(([connectorX, connectorZ, size]) => (
        <mesh
          key={`${connectorX}-${connectorZ}`}
          position={[connectorX, 0.0025, connectorZ]}
        >
          <boxGeometry args={[0.008, 0.0015, size]} />
          <meshStandardMaterial color="#d8b45a" metalness={0.9} roughness={0.3} />
        </mesh>
      ))}

      {/* Flex conectando a placa à bateria e à sub-placa */}
      <mesh position={[-0.03, 0.0015, 0.022]}>
        <boxGeometry args={[0.004, 0.0008, 0.03]} />
        <meshStandardMaterial color="#c27a2c" roughness={0.6} />
      </mesh>
      <mesh position={[0.035, 0.0015, 0.03]}>
        <boxGeometry args={[0.003, 0.0008, 0.026]} />
        <meshStandardMaterial color="#e8eef9" roughness={0.5} />
      </mesh>
    </group>
  );
}
