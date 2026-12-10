import { useMemo } from 'react';

import { CatmullRomCurve3, Vector3 } from 'three';

const CABLE_DEFINITIONS = [
  {
    id: 'cable-24pin',
    points: [
      [0.04, 0.11, -0.05],
      [0.08, 0.15, -0.02],
      [-0.03, 0.19, -0.05],
      [-0.05, 0.18, -0.09],
    ],
    radius: 0.005,
    color: '#121a26',
  },
  {
    id: 'cable-sata',
    points: [
      [0.03, 0.11, -0.02],
      [0.07, 0.13, 0.03],
      [0.03, 0.14, 0.09],
      [0.0, 0.15, 0.11],
    ],
    radius: 0.0035,
    color: '#1e2e47',
  },
  {
    id: 'cable-pcie',
    points: [
      [0.05, 0.11, -0.06],
      [0.1, 0.16, -0.02],
      [0.07, 0.2, 0.02],
      [0.03, 0.21, 0.05],
    ],
    radius: 0.0035,
    color: '#7a1f24',
  },
];

/** Cabos curvos ligando a fonte à placa-mãe, GPU e armazenamento. */
export default function CablesMesh() {
  const cables = useMemo(
    () =>
      CABLE_DEFINITIONS.map((definition) => ({
        ...definition,
        curve: new CatmullRomCurve3(
          definition.points.map(([x, y, z]) => new Vector3(x, y, z)),
        ),
      })),
    [],
  );

  return (
    <group name="pc-cables">
      {cables.map((cable) => (
        <mesh key={cable.id} castShadow>
          <tubeGeometry args={[cable.curve, 28, cable.radius, 6, false]} />
          <meshStandardMaterial
            color={cable.color}
            roughness={0.82}
            metalness={0.1}
          />
        </mesh>
      ))}

      {/* Conectores nas pontas */}
      {[
        [0.04, 0.11, -0.05],
        [0.03, 0.11, -0.02],
        [0.05, 0.11, -0.06],
      ].map((position, index) => (
        <mesh key={index} position={position}>
          <boxGeometry args={[0.012, 0.008, 0.012]} />
          <meshStandardMaterial color="#050a12" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}
