import { useMemo } from 'react';

import { getPartById } from '@/models/partCatalog';
import { createDriveLabelTexture } from '@/utils/proceduralTextures';

import InteractiveMesh from '../InteractiveMesh';
import { BRUSHED_METAL, DARK_METAL, GOLD_CONTACT } from './materials';

const HDD_SIZE = [0.1, 0.026, 0.14];
const SSD_SIZE = [0.07, 0.008, 0.1];

function ScrewRow({ size }) {
  const [width, height, depth] = size;

  return [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ].map(([xSign, zSign]) => (
    <mesh
      key={`${xSign}-${zSign}`}
      position={[
        xSign * (width / 2 - 0.008),
        height / 2 + 0.001,
        zSign * (depth / 2 - 0.008),
      ]}
    >
      <cylinderGeometry args={[0.0025, 0.0025, 0.002, 8]} />
      <meshStandardMaterial color="#c7cfda" metalness={0.9} roughness={0.25} />
    </mesh>
  ));
}

/** Baia de armazenamento: HDD 3.5", SSD 2.5" ou suporte vazio. */
export default function StorageDriveMesh({
  position = [0, 0, 0],
  installedPart = null,
  canRemove = false,
  onPress,
}) {
  const catalogPart = installedPart ? getPartById(installedPart.partId) : null;
  const isSsd = catalogPart?.kind === 'ssd';

  const labelTexture = useMemo(
    () =>
      createDriveLabelTexture({
        title: catalogPart?.name ?? 'Baia vazia',
        subtitle: isSsd ? 'SATA III · 2.5"' : '7200 RPM · SATA III',
        accent: isSsd ? '#2e7bff' : '#6f819b',
      }),
    [catalogPart?.name, isSsd],
  );

  if (!installedPart) {
    return (
      <group position={position} name="pc-storage-bay">
        {[-1, 1].map((side) => (
          <mesh key={side} position={[0, 0, side * 0.07]} castShadow>
            <boxGeometry args={[0.1, 0.004, 0.006]} />
            <meshStandardMaterial {...DARK_METAL} />
          </mesh>
        ))}
        <mesh>
          <boxGeometry args={HDD_SIZE} />
          <meshStandardMaterial color="#38bdf8" wireframe transparent opacity={0.35} />
        </mesh>
        <InteractiveMesh
          label="Baia de armazenamento"
          status="Vazia · instale uma peça pelo inventário"
          hoverOffset={0.03}
        >
          <boxGeometry args={[0.052, 0.002, 0.02]} />
          <meshStandardMaterial color="#0a1322" transparent opacity={0.4} />
        </InteractiveMesh>
      </group>
    );
  }

  const size = isSsd ? SSD_SIZE : HDD_SIZE;
  const [width, height, depth] = size;

  return (
    <group position={position} name="pc-storage-drive">
      <InteractiveMesh
        name="internalStorage"
        label="Armazenamento"
        status={`${catalogPart?.name ?? 'Peça'}${
          canRemove ? ' · clique para remover' : ' · abra a tampa lateral'
        }`}
        hoverOffset={0.03}
        castShadow
        onPress={canRemove ? onPress : undefined}
      >
        <boxGeometry args={size} />
        <meshStandardMaterial
          {...(isSsd ? DARK_METAL : BRUSHED_METAL)}
          color={isSsd ? '#111826' : '#9aa7b8'}
        />

        {/* Etiqueta superior */}
        <mesh position={[0, height / 2 + 0.001, -0.004]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width * 0.82, depth * 0.7]} />
          <meshStandardMaterial map={labelTexture} roughness={0.85} />
        </mesh>

        {isSsd ? (
          <mesh position={[0, height / 2 + 0.0015, depth * 0.3]}>
            <boxGeometry args={[width * 0.7, 0.001, 0.008]} />
            <meshStandardMaterial color="#2e7bff" metalness={0.4} roughness={0.4} />
          </mesh>
        ) : (
          <>
            <mesh position={[0.018, height / 2 + 0.002, 0.012]}>
              <cylinderGeometry args={[0.032, 0.032, 0.002, 24]} />
              <meshStandardMaterial color="#c7cfda" metalness={0.95} roughness={0.18} />
            </mesh>
            <mesh position={[0.018, height / 2 + 0.004, 0.012]}>
              <cylinderGeometry args={[0.008, 0.008, 0.004, 12]} />
              <meshStandardMaterial color="#2b3a52" metalness={0.8} roughness={0.3} />
            </mesh>
          </>
        )}

        {/* Conector SATA */}
        <mesh position={[0, 0, -depth / 2 - 0.002]}>
          <boxGeometry args={[width * 0.5, height * 0.5, 0.006]} />
          <meshStandardMaterial color="#050a12" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, -depth / 2 - 0.004]}>
          <boxGeometry args={[width * 0.4, height * 0.3, 0.002]} />
          <meshStandardMaterial {...GOLD_CONTACT} />
        </mesh>

        <ScrewRow size={size} />
      </InteractiveMesh>
    </group>
  );
}
