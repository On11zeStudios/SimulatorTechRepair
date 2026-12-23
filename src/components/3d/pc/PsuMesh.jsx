import { useMemo } from 'react';

import { createPsuLabelTexture } from '@/utils/proceduralTextures';

import InteractiveMesh from '../InteractiveMesh';
import FanMesh from './FanMesh';
import { DARK_METAL } from './materials';

const PSU_SIZE = [0.2, 0.1, 0.18];

/** Fonte de alimentação no fundo do gabinete, com grade e etiqueta. */
export default function PsuMesh({ position = [0, 0, 0] }) {
  const labelTexture = useMemo(() => createPsuLabelTexture(), []);

  return (
    <group position={position} name="pc-psu">
      <InteractiveMesh
        label="Fonte de Alimentação"
        status="PSU 500W · 80 Plus Bronze"
        hoverOffset={0.05}
        castShadow
        receiveShadow
      >
        <boxGeometry args={PSU_SIZE} />
        <meshStandardMaterial {...DARK_METAL} color="#141c2a" />

        {/* Etiqueta lateral */}
        <mesh
          position={[PSU_SIZE[0] / 2 + 0.001, 0, 0.01]}
          rotation={[0, Math.PI / 2, 0]}
        >
          <planeGeometry args={[0.11, 0.055]} />
          <meshStandardMaterial map={labelTexture} roughness={0.7} />
        </mesh>

        {/* Grade de ventilação superior */}
        {[0.028, 0.044, 0.06, 0.074].map((ringRadius) => (
          <mesh
            key={ringRadius}
            position={[0, PSU_SIZE[1] / 2 + 0.001, -0.01]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <torusGeometry args={[ringRadius, 0.0016, 4, 26]} />
            <meshStandardMaterial color="#4a5668" metalness={0.8} roughness={0.35} />
          </mesh>
        ))}
        <FanMesh
          position={[0, PSU_SIZE[1] / 2 + 0.002, -0.01]}
          radius={0.032}
          color="#2b3f5e"
          blades={5}
        />

        {/* Pés e parafusos */}
        {[-1, 1].map((xSign) =>
          [-1, 1].map((zSign) => (
            <mesh
              key={`${xSign}-${zSign}`}
              position={[
                xSign * (PSU_SIZE[0] / 2 - 0.01),
                -PSU_SIZE[1] / 2 - 0.002,
                zSign * (PSU_SIZE[2] / 2 - 0.01),
              ]}
            >
              <cylinderGeometry args={[0.004, 0.004, 0.004, 8]} />
              <meshStandardMaterial color="#050a12" roughness={0.7} />
            </mesh>
          )),
        )}
      </InteractiveMesh>
    </group>
  );
}
