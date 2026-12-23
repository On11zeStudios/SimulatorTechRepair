import { hasUpgrade } from '@/models/upgrades';
import { useGameStore } from '@/store';
import { playInstallSound, playScrewSound } from '@/utils/soundEffects';

import DustLayer from './DustLayer';
import InteractiveMesh from './InteractiveMesh';
import CablesMesh from './pc/CablesMesh';
import GpuMesh from './pc/GpuMesh';
import MotherboardMesh from './pc/MotherboardMesh';
import PsuMesh from './pc/PsuMesh';
import StorageDriveMesh from './pc/StorageDriveMesh';
import { BRUSHED_METAL, DARK_METAL } from './pc/materials';

const CASE_WIDTH = 0.24;
const CASE_HEIGHT = 0.46;
const CASE_DEPTH = 0.46;
const PANEL_THICKNESS = 0.006;
const TRAY_X = -0.088;
const STORAGE_POSITION = [-0.02, 0.16, 0.12];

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

function Screw({ screw, position, onPress, isElectric }) {
  if (screw.removed) return null;

  return (
    <InteractiveMesh
      name={`screw-${screw.id}`}
      label="Parafuso Phillips"
      status={isElectric ? 'Clique: parafusadeira remove todos' : 'Clique para soltar'}
      hoverOffset={0.02}
      position={position}
      rotation={[0, 0, Math.PI / 2]}
      castShadow
      onPress={() => onPress(screw.id)}
    >
      <cylinderGeometry args={[0.009, 0.009, 0.01, 10]} />
      <meshStandardMaterial color="#8a97ab" roughness={0.35} metalness={0.85} />

      <mesh position={[0, 0, 0.0055]}>
        <boxGeometry args={[0.009, 0.002, 0.002]} />
        <meshStandardMaterial color="#050a12" roughness={0.6} />
      </mesh>
    </InteractiveMesh>
  );
}

/**
 * Torre com picking por mesh e interior detalhado.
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
  const isElectric = hasUpgrade(upgrades, 'electricScrewdriver');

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
      {/* Chassi */}
      <mesh
        name="caseBodyBack"
        position={[-CASE_WIDTH / 2 + 0.005, CASE_HEIGHT / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.01, CASE_HEIGHT, CASE_DEPTH]} />
        <meshStandardMaterial color="#1b2432" roughness={0.62} metalness={0.38} />
      </mesh>
      <mesh name="caseBodyBottom" position={[0, 0.005, 0]} receiveShadow>
        <boxGeometry args={[CASE_WIDTH, 0.01, CASE_DEPTH]} />
        <meshStandardMaterial color="#141c2a" roughness={0.6} metalness={0.35} />
      </mesh>
      <mesh name="caseBodyTop" position={[0, CASE_HEIGHT - 0.005, 0]} castShadow>
        <boxGeometry args={[CASE_WIDTH, 0.01, CASE_DEPTH]} />
        <meshStandardMaterial color="#141c2a" roughness={0.6} metalness={0.35} />
      </mesh>

      {/* Frontal com baia de drives */}
      <mesh
        name="caseBodyFrontBase"
        position={[0, 0.03, CASE_DEPTH / 2 - 0.005]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[CASE_WIDTH, 0.06, 0.01]} />
        <meshStandardMaterial color="#121a26" roughness={0.55} metalness={0.3} />
      </mesh>
      <mesh
        name="caseBodyFrontTop"
        position={[0, CASE_HEIGHT - 0.025, CASE_DEPTH / 2 - 0.005]}
        castShadow
      >
        <boxGeometry args={[CASE_WIDTH, 0.05, 0.01]} />
        <meshStandardMaterial color="#121a26" roughness={0.55} metalness={0.3} />
      </mesh>
      {[0.09, 0.15].map((bayY) => (
        <mesh
          key={bayY}
          name="frontDriveBay"
          position={[0, bayY, CASE_DEPTH / 2 - 0.02]}
          castShadow
        >
          <boxGeometry args={[0.19, 0.05, 0.04]} />
          <meshStandardMaterial {...DARK_METAL} color="#0e1622" />
        </mesh>
      ))}
      {[0.09, 0.15].map((bayY) => (
        <mesh key={`slot-${bayY}`} position={[0, bayY, CASE_DEPTH / 2 + 0.001]}>
          <boxGeometry args={[0.15, 0.036, 0.002]} />
          <meshStandardMaterial color="#050a12" roughness={0.9} />
        </mesh>
      ))}

      {/* Bandeja da placa-mãe com passa-cabos */}
      <mesh
        name="motherboardTray"
        position={[TRAY_X, CASE_HEIGHT / 2 - 0.01, 0]}
        receiveShadow
      >
        <boxGeometry args={[0.004, CASE_HEIGHT - 0.08, CASE_DEPTH - 0.08]} />
        <meshStandardMaterial color="#101826" roughness={0.8} metalness={0.2} />
      </mesh>
      {[
        [0.2, -0.05],
        [0.12, 0.05],
      ].map(([grommetY, grommetZ]) => (
        <mesh
          key={`${grommetY}-${grommetZ}`}
          position={[TRAY_X + 0.004, grommetY, grommetZ]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <torusGeometry args={[0.028, 0.006, 6, 16]} />
          <meshStandardMaterial color="#050a12" roughness={0.9} />
        </mesh>
      ))}

      {/* Motherboard e periféricos internos */}
      <MotherboardMesh device={device} position={[-0.07, 0.27, 0]} />
      <GpuMesh position={[0.01, 0.22, 0]} />
      <PsuMesh position={[0, 0.055, -0.08]} />
      <CablesMesh />

      {/* Baia de armazenamento */}
      <StorageDriveMesh
        position={STORAGE_POSITION}
        installedPart={storagePart}
        canRemove={sidePanelRemoved}
        onPress={handleStoragePress}
      />

      <DustLayer dust={dust} />

      {/* Dicas de diagnóstico (upgrade de precisão) */}
      {showFaultHints &&
        (faults.includes('storage_failing') || faults.includes('no_os')) && (
          <mesh name="storageFaultHint" position={STORAGE_POSITION}>
            <boxGeometry args={[0.11, 0.036, 0.15]} />
            <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.5} />
          </mesh>
        )}
      {showFaultHints && faults.includes('ram_insufficient') && (
        <mesh name="ramFaultHint" position={[-0.05, 0.3, 0.067]}>
          <boxGeometry args={[0.025, 0.13, 0.13]} />
          <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.5} />
        </mesh>
      )}

      {/* Tampa lateral de vidro temperado */}
      <group
        position={sidePanelRemoved ? PANEL_DETACHED_POSITION : PANEL_ATTACHED_POSITION}
        rotation={sidePanelRemoved ? [0, 0, Math.PI / 2] : [0, 0, 0]}
      >
        <InteractiveMesh
          name="sidePanel"
          label="Tampa Lateral"
          status={sidePanelRemoved ? 'Clique para recolocar' : 'Vidro temperado fumê'}
          hoverOffset={0.03}
          castShadow
          receiveShadow
          onPress={handleSidePanelPress}
        >
          <boxGeometry args={[PANEL_THICKNESS, CASE_HEIGHT - 0.04, CASE_DEPTH - 0.04]} />
          <meshPhysicalMaterial
            color="#7fb0ff"
            transparent
            opacity={0.22}
            roughness={0.08}
            metalness={0.25}
            clearcoat={1}
          />
        </InteractiveMesh>

        {/* Moldura metálica da tampa */}
        {[
          [0, (CASE_HEIGHT - 0.04) / 2, CASE_DEPTH - 0.04, 0.008],
          [0, -(CASE_HEIGHT - 0.04) / 2, CASE_DEPTH - 0.04, 0.008],
        ].map(([x, y, depth, thickness]) => (
          <mesh key={`h-${y}`} position={[x, y, 0]} castShadow>
            <boxGeometry args={[PANEL_THICKNESS * 1.4, thickness, depth]} />
            <meshStandardMaterial {...BRUSHED_METAL} />
          </mesh>
        ))}
        {[1, -1].map((side) => (
          <mesh
            key={`v-${side}`}
            position={[0, 0, (side * (CASE_DEPTH - 0.04)) / 2]}
            castShadow
          >
            <boxGeometry args={[PANEL_THICKNESS * 1.4, CASE_HEIGHT - 0.04, 0.008]} />
            <meshStandardMaterial {...BRUSHED_METAL} />
          </mesh>
        ))}
      </group>

      {/* Parafusos: só fazem sentido com a tampa encostada */}
      {!sidePanelRemoved &&
        screws.map((screw, index) => {
          const [ySign, zSign] = SCREW_OFFSETS[index] ?? [0, 0];

          return (
            <Screw
              key={screw.id}
              screw={screw}
              isElectric={isElectric}
              position={[
                SCREW_X,
                SCREW_Y + ySign * (CASE_HEIGHT / 2 - 0.09),
                zSign * SCREW_Z,
              ]}
              onPress={handleScrewPress}
            />
          );
        })}

      {/* LED de power */}
      <mesh
        position={[CASE_WIDTH / 2 - 0.045, CASE_HEIGHT - 0.025, CASE_DEPTH / 2 + 0.001]}
      >
        <boxGeometry args={[0.018, 0.018, 0.004]} />
        <meshStandardMaterial
          color="#2e7bff"
          emissive="#2e7bff"
          emissiveIntensity={3}
          toneMapped={false}
        />
      </mesh>
      <mesh
        position={[CASE_WIDTH / 2 - 0.075, CASE_HEIGHT - 0.025, CASE_DEPTH / 2 + 0.001]}
      >
        <cylinderGeometry args={[0.008, 0.008, 0.006, 12]} />
        <meshStandardMaterial {...DARK_METAL} />
      </mesh>
    </group>
  );
}
