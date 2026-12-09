import { useEffect, useRef } from 'react';

import { getPartById } from '@/models/partCatalog';
import { hasUpgrade } from '@/models/upgrades';
import { useGameStore } from '@/store';
import { playInstallSound, playScrewSound } from '@/utils/soundEffects';

import DustLayer from './DustLayer';

const CASE_WIDTH = 0.24;
const CASE_HEIGHT = 0.46;
const CASE_DEPTH = 0.46;
const PANEL_THICKNESS = 0.006;

const HOVER_EMISSIVE = '#2e7bff';
const BASE_EMISSIVE = '#000000';
const HOVER_INTENSITY = 0.5;

// Cantos da tampa: [y, z] em sinal (-1 | 1).
const SCREW_OFFSETS = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
];

const SCREW_X = CASE_WIDTH / 2 + 0.012;
const SCREW_Y = CASE_HEIGHT / 2 - 0.05;
const SCREW_Z = CASE_DEPTH / 2 - 0.06;

const PANEL_ATTACHED_POSITION = [
  CASE_WIDTH / 2 + PANEL_THICKNESS / 2,
  CASE_HEIGHT / 2,
  0,
];
const PANEL_DETACHED_POSITION = [0.34, PANEL_THICKNESS / 2, 0];

/**
 * Hover de alta frequência sem re-render:
 * o material do mesh é mutado diretamente via ref.
 */
function useHoverHighlight() {
  const meshRef = useRef(null);
  const isHovered = useRef(false);

  const setHighlight = (active) => {
    const mesh = meshRef.current;
    if (!mesh || isHovered.current === active) return;

    isHovered.current = active;
    mesh.material.emissive.set(active ? HOVER_EMISSIVE : BASE_EMISSIVE);
    mesh.material.emissiveIntensity = active ? HOVER_INTENSITY : 0;
    document.body.style.cursor = active ? 'pointer' : 'default';
  };

  useEffect(
    () => () => {
      document.body.style.cursor = 'default';
    },
    [],
  );

  return {
    meshRef,
    hoverProps: {
      onPointerOver: (event) => {
        event.stopPropagation();
        setHighlight(true);
      },
      onPointerOut: (event) => {
        event.stopPropagation();
        setHighlight(false);
      },
    },
  };
}

function InteractiveMesh({ onPress, children, ...meshProps }) {
  const { meshRef, hoverProps } = useHoverHighlight();

  return (
    <mesh
      ref={meshRef}
      {...meshProps}
      {...hoverProps}
      onClick={(event) => {
        event.stopPropagation();
        onPress?.();
      }}
    >
      {children}
    </mesh>
  );
}

function Screw({ screw, position, onPress }) {
  if (screw.removed) return null;

  return (
    <InteractiveMesh
      name={`screw-${screw.id}`}
      position={position}
      rotation={[0, 0, Math.PI / 2]}
      castShadow
      onPress={() => onPress(screw.id)}
    >
      <cylinderGeometry args={[0.009, 0.009, 0.01, 10]} />
      <meshStandardMaterial color="#8a97ab" roughness={0.35} metalness={0.85} />
    </InteractiveMesh>
  );
}

function StorageDrive({ installedPart, onPress }) {
  const catalogPart = getPartById(installedPart.partId);
  const isSsd = catalogPart?.kind === 'ssd';

  return (
    <InteractiveMesh
      name="internalStorage"
      position={[0.02, 0.17, 0.06]}
      castShadow
      onPress={onPress}
    >
      <boxGeometry args={[0.06, 0.09, 0.13]} />
      <meshStandardMaterial
        color={isSsd ? '#2e7bff' : '#7d8899'}
        roughness={0.55}
        metalness={0.35}
      />
    </InteractiveMesh>
  );
}

/**
 * Torre low-poly com picking por mesh.
 * A origem do grupo fica na base do gabinete (y = 0).
 */
export default function PcTower({ position = [0, 0, 0] }) {
  const device = useGameStore((state) => state.bench.device);
  const upgrades = useGameStore((state) => state.shop.upgrades);
  const markScrewRemoved = useGameStore((state) => state.markScrewRemoved);
  const toggleSidePanel = useGameStore((state) => state.toggleSidePanel);
  const removePart = useGameStore((state) => state.removePart);

  const sidePanelRemoved = device?.sidePanelRemoved ?? false;
  const screws = device?.screws ?? [];
  const storagePart = device?.slots?.storage ?? null;
  const dust = device?.dust ?? 0;
  const faults = device?.faults ?? [];
  const showFaultHints = hasUpgrade(upgrades, 'benchEfficiency');

  const handleScrewPress = (screwId) => {
    const result = markScrewRemoved(screwId);
    if (result.ok) playScrewSound();
  };

  const handleSidePanelPress = () => {
    const result = toggleSidePanel();
    if (result.ok) playInstallSound();
  };

  const handleStoragePress = () => {
    const result = removePart('storage');
    if (result.ok) playInstallSound();
  };

  return (
    <group position={position}>
      {/* Chassi: fundo, topo, parede traseira e moldura frontal */}
      <mesh name="caseBodyBack" position={[-CASE_WIDTH / 2 + 0.005, CASE_HEIGHT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.01, CASE_HEIGHT, CASE_DEPTH]} />
        <meshStandardMaterial color="#1b2432" roughness={0.6} metalness={0.4} />
      </mesh>

      <mesh name="caseBodyBottom" position={[0, 0.005, 0]} receiveShadow>
        <boxGeometry args={[CASE_WIDTH, 0.01, CASE_DEPTH]} />
        <meshStandardMaterial color="#1b2432" roughness={0.6} metalness={0.4} />
      </mesh>

      <mesh name="caseBodyTop" position={[0, CASE_HEIGHT - 0.005, 0]} castShadow>
        <boxGeometry args={[CASE_WIDTH, 0.01, CASE_DEPTH]} />
        <meshStandardMaterial color="#1b2432" roughness={0.6} metalness={0.4} />
      </mesh>

      <mesh name="caseBodyFrontBase" position={[0, 0.03, CASE_DEPTH / 2 - 0.005]} castShadow receiveShadow>
        <boxGeometry args={[CASE_WIDTH, 0.06, 0.01]} />
        <meshStandardMaterial color="#121a26" roughness={0.6} metalness={0.25} />
      </mesh>

      <mesh name="caseBodyFrontTop" position={[0, CASE_HEIGHT - 0.025, CASE_DEPTH / 2 - 0.005]} castShadow>
        <boxGeometry args={[CASE_WIDTH, 0.05, 0.01]} />
        <meshStandardMaterial color="#121a26" roughness={0.6} metalness={0.25} />
      </mesh>

      {/* Placa-mãe */}
      <mesh name="motherboard" position={[-0.07, 0.24, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.006, 0.3, 0.28]} />
        <meshStandardMaterial color="#14202f" roughness={0.7} metalness={0.2} />
      </mesh>

      <DustLayer dust={dust} />

      {/* Dicas de diagnóstico (upgrade de precisão) */}
      {showFaultHints &&
        (faults.includes('storage_failing') || faults.includes('no_os')) && (
          <mesh name="storageFaultHint" position={[0.02, 0.17, 0.06]}>
            <boxGeometry args={[0.075, 0.105, 0.145]} />
            <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.5} />
          </mesh>
        )}
      {showFaultHints && faults.includes('ram_insufficient') && (
        <mesh name="ramFaultHint" position={[-0.055, 0.26, -0.05]}>
          <boxGeometry args={[0.02, 0.09, 0.13]} />
          <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.5} />
        </mesh>
      )}

      {/* Tampa lateral: presa ao chassi ou apoiada na bancada */}
      <InteractiveMesh
        name="sidePanel"
        position={
          sidePanelRemoved ? PANEL_DETACHED_POSITION : PANEL_ATTACHED_POSITION
        }
        rotation={sidePanelRemoved ? [0, 0, Math.PI / 2] : [0, 0, 0]}
        castShadow
        receiveShadow
        onPress={handleSidePanelPress}
      >
        <boxGeometry args={[PANEL_THICKNESS, CASE_HEIGHT - 0.04, CASE_DEPTH - 0.04]} />
        <meshStandardMaterial color="#2b3a52" roughness={0.5} metalness={0.35} />
      </InteractiveMesh>

      {/* Parafusos: só fazem sentido com a tampa encostada */}
      {!sidePanelRemoved &&
        screws.map((screw, index) => {
          const [ySign, zSign] = SCREW_OFFSETS[index] ?? [0, 0];

          return (
            <Screw
              key={screw.id}
              screw={screw}
              position={[SCREW_X, SCREW_Y + ySign * (CASE_HEIGHT / 2 - 0.09), zSign * SCREW_Z]}
              onPress={handleScrewPress}
            />
          );
        })}

      {/* Conteúdo interno visível apenas com a tampa fora */}
      {sidePanelRemoved &&
        (storagePart ? (
          <StorageDrive installedPart={storagePart} onPress={handleStoragePress} />
        ) : (
          <mesh name="emptyStorageBay" position={[0.02, 0.17, 0.06]}>
            <boxGeometry args={[0.06, 0.09, 0.13]} />
            <meshStandardMaterial color="#0a1322" roughness={0.9} wireframe />
          </mesh>
        ))}

      {/* LED de power */}
      <mesh position={[CASE_WIDTH / 2 - 0.045, CASE_HEIGHT - 0.025, CASE_DEPTH / 2 + 0.001]}>
        <boxGeometry args={[0.018, 0.018, 0.004]} />
        <meshStandardMaterial
          color="#2e7bff"
          emissive="#2e7bff"
          emissiveIntensity={3}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
