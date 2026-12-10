import { getPartById } from '@/models/partCatalog';

import InteractiveMesh from '../InteractiveMesh';
import { GOLD_CONTACT } from './materials';

const CHIP_ROWS = [-0.038, -0.02, 0.0, 0.02, 0.038];

/** Pente de memória RAM com chips e contatos dourados. */
export default function RamStickMesh({ position, part, slotIndex }) {
  const catalogPart = part ? getPartById(part.partId) : null;
  const isNew = Boolean(part?.isNew);

  return (
    <group position={position}>
      <InteractiveMesh
        name={`ram-stick-${slotIndex}`}
        label="Memória RAM"
        status={`Slot ${slotIndex}${catalogPart ? ` · ${catalogPart.name}` : ''}`}
        hoverOffset={0.03}
        castShadow
      >
        <boxGeometry args={[0.006, 0.11, 0.028]} />
        <meshStandardMaterial
          color={isNew ? '#1b2432' : '#0f3b2e'}
          roughness={0.55}
          metalness={0.2}
        />

        {CHIP_ROWS.map((chipY) => (
          <mesh key={chipY} position={[0.004, chipY, 0]}>
            <boxGeometry args={[0.003, 0.012, 0.02]} />
            <meshStandardMaterial color="#050a12" roughness={0.5} metalness={0.3} />
          </mesh>
        ))}

        <mesh position={[0, -0.055, 0]}>
          <boxGeometry args={[0.0065, 0.008, 0.026]} />
          <meshStandardMaterial {...GOLD_CONTACT} />
        </mesh>

        {isNew && (
          <mesh position={[0.004, 0, 0]}>
            <boxGeometry args={[0.004, 0.1, 0.03]} />
            <meshStandardMaterial color="#2e7bff" metalness={0.7} roughness={0.3} />
          </mesh>
        )}
      </InteractiveMesh>
    </group>
  );
}
