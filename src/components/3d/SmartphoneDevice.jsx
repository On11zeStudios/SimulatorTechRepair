import { RoundedBox } from '@react-three/drei';

import { useHoverHighlight } from '@/hooks/useHoverHighlight';
import { useGameStore } from '@/store';
import { playInstallSound, playScrewSound } from '@/utils/soundEffects';

import DustLayer from './DustLayer';
import InteractiveMesh from './InteractiveMesh';
import BatteryMesh from './smartphone/BatteryMesh';
import ChargingBoardMesh from './smartphone/ChargingBoardMesh';
import LogicBoardMesh from './smartphone/LogicBoardMesh';
import ScreenAssemblyMesh from './smartphone/ScreenAssemblyMesh';

const PHONE_WIDTH = 0.17;
const PHONE_DEPTH = 0.085;
const BASE_THICKNESS = 0.004;
const WALL_HEIGHT = 0.008;
const SCREEN_Y = BASE_THICKNESS + WALL_HEIGHT;
const CORNER_RADIUS = 0.006;

// Ampliação de leitura: o celular real seria pequeno demais para a câmera da bancada.
const PHONE_SCALE = 2.2;
const WORK_MAT_WIDTH = 0.52;
const WORK_MAT_DEPTH = 0.38;

const PHONE_DUST_PATCHES = [
  {
    position: [0.03, BASE_THICKNESS + 0.001, -0.01],
    rotation: [-Math.PI / 2, 0, 0],
    size: [0.08, 0.05],
  },
  {
    position: [-0.04, BASE_THICKNESS + 0.001, 0.02],
    rotation: [-Math.PI / 2, 0, 0],
    size: [0.06, 0.035],
  },
];

const PHONE_DUST_FLAKES = [
  [0.05, BASE_THICKNESS + 0.002, 0.02],
  [-0.02, BASE_THICKNESS + 0.002, -0.02],
  [0.01, BASE_THICKNESS + 0.002, 0.03],
];

const SPEAKER_HOLES = [-0.026, -0.02, -0.014, -0.008, -0.002, 0.004];

function Screw({ screw, position, onPress }) {
  if (screw.removed) return null;

  return (
    <InteractiveMesh
      name={`phone-screw-${screw.id}`}
      label="Parafuso Pentalobe"
      status="Clique para soltar"
      hoverOffset={0.02}
      position={position}
      castShadow
      onPress={() => onPress(screw.id)}
    >
      <cylinderGeometry args={[0.006, 0.006, 0.003, 8]} />
      <meshStandardMaterial color="#8a97ab" roughness={0.35} metalness={0.85} />

      <mesh position={[0, 0.0016, 0]}>
        <cylinderGeometry args={[0.002, 0.002, 0.0008, 5]} />
        <meshStandardMaterial color="#050a12" roughness={0.5} />
      </mesh>
    </InteractiveMesh>
  );
}

/**
 * Celular deitado na bancada, com o mesmo padrão de picking do PcTower.
 * A origem do grupo fica na superfície da bancada (y = 0).
 */
export default function SmartphoneDevice({ position = [0, 0, 0] }) {
  // 3. Estados
  const device = useGameStore((state) => state.bench.device);
  const markScrewRemoved = useGameStore((state) => state.markScrewRemoved);
  const toggleScreen = useGameStore((state) => state.toggleScreen);
  const removePart = useGameStore((state) => state.removePart);

  const screenRemoved = device?.screenRemoved ?? false;
  const screws = device?.screws ?? [];
  const dust = device?.dust ?? 0;
  const faults = device?.faults ?? [];
  const screenPart = device?.slots?.screen ?? null;
  const batteryPart = device?.slots?.battery ?? null;
  const chargingPortPart = device?.slots?.chargingPort ?? null;

  const { meshRef: frameRef, hoverProps: frameHoverProps } = useHoverHighlight({
    label: 'Chassi do Celular',
    status: screenRemoved
      ? 'Clique para fechar o aparelho'
      : 'Corpo de alumínio · bordas arredondadas',
    hoverOffset: 0.02,
  });

  // 5. Handlers
  const handleScrewPress = (screwId) => {
    const result = markScrewRemoved(screwId);
    if (result.ok) playScrewSound();
  };

  const handleAccessPress = () => {
    const result = toggleScreen();
    if (result.ok) playInstallSound();
  };

  const handlePartPress = (slot) => {
    const result = removePart(slot);
    if (result.ok) playInstallSound();
  };

  // 7. JSX
  return (
    <group position={position}>
      {/* Tapete antiestático */}
      <mesh name="phoneWorkMat" position={[0, 0.003, 0]} receiveShadow>
        <boxGeometry args={[WORK_MAT_WIDTH, 0.006, WORK_MAT_DEPTH]} />
        <meshStandardMaterial color="#0a1322" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.0065, WORK_MAT_DEPTH / 2 - 0.02]}>
        <boxGeometry args={[WORK_MAT_WIDTH - 0.04, 0.001, 0.006]} />
        <meshStandardMaterial color="#2e7bff" roughness={0.6} />
      </mesh>

      {/* Bandeja de parafusos */}
      <group position={[0.2, 0.0065, 0.1]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.035, 20]} />
          <meshStandardMaterial color="#0e1728" roughness={0.9} />
        </mesh>
        {[-0.012, 0, 0.012].map((offset) => (
          <mesh key={offset} position={[offset, 0.003, offset * 0.4]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.003, 0.003, 0.005, 8]} />
            <meshStandardMaterial color="#8a97ab" metalness={0.85} roughness={0.3} />
          </mesh>
        ))}
      </group>

      <group position={[0, 0.006, 0]} rotation={[0, -0.25, 0]} scale={PHONE_SCALE}>
        {/* Chassi base arredondado */}
        <RoundedBox
          ref={frameRef}
          name="phoneFrame"
          args={[PHONE_WIDTH, BASE_THICKNESS, PHONE_DEPTH]}
          radius={CORNER_RADIUS}
          smoothness={3}
          position={[0, BASE_THICKNESS / 2, 0]}
          receiveShadow
          {...frameHoverProps}
          onClick={(event) => {
            event.stopPropagation();
            handleAccessPress();
          }}
        >
          <meshStandardMaterial color="#2b3a52" roughness={0.32} metalness={0.75} />
        </RoundedBox>

        {/* Bordas laterais */}
        {[-1, 1].map((side) => (
          <mesh
            key={`side-${side}`}
            position={[side * (PHONE_WIDTH / 2 - 0.002), BASE_THICKNESS + WALL_HEIGHT / 2, 0]}
            castShadow
          >
            <boxGeometry args={[0.004, WALL_HEIGHT, PHONE_DEPTH - 0.012]} />
            <meshStandardMaterial color="#1b2432" roughness={0.4} metalness={0.75} />
          </mesh>
        ))}
        {[-1, 1].map((side) => (
          <mesh
            key={`edge-${side}`}
            position={[0, BASE_THICKNESS + WALL_HEIGHT / 2, side * (PHONE_DEPTH / 2 - 0.002)]}
            castShadow
          >
            <boxGeometry args={[PHONE_WIDTH - 0.012, WALL_HEIGHT, 0.004]} />
            <meshStandardMaterial color="#1b2432" roughness={0.4} metalness={0.75} />
          </mesh>
        ))}

        {/* Botões laterais */}
        <mesh position={[-PHONE_WIDTH / 2 - 0.001, BASE_THICKNESS / 2 + 0.002, 0.012]} castShadow>
          <boxGeometry args={[0.002, 0.003, 0.016]} />
          <meshStandardMaterial color="#1b2432" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[PHONE_WIDTH / 2 + 0.001, BASE_THICKNESS / 2 + 0.002, -0.008]} castShadow>
          <boxGeometry args={[0.002, 0.003, 0.01]} />
          <meshStandardMaterial color="#1b2432" metalness={0.8} roughness={0.3} />
        </mesh>

        {/* Ilha de câmeras traseira, visível na borda superior */}
        <group position={[0.022, BASE_THICKNESS + 0.001, -PHONE_DEPTH / 2 + 0.004]}>
          <mesh castShadow>
            <boxGeometry args={[0.05, 0.003, 0.012]} />
            <meshStandardMaterial color="#1b1f27" roughness={0.35} metalness={0.5} />
          </mesh>
          {[-0.013, 0.013].map((lensX) => (
            <mesh key={lensX} position={[lensX, 0.002, 0]}>
              <cylinderGeometry args={[0.0055, 0.0055, 0.002, 16]} />
              <meshStandardMaterial color="#050a12" metalness={1} roughness={0.05} />
            </mesh>
          ))}
          {[-0.013, 0.013].map((lensX) => (
            <mesh key={`ring-${lensX}`} position={[lensX, 0.0032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.004, 0.0052, 16]} />
              <meshStandardMaterial
                color="#2e7bff"
                emissive="#2e7bff"
                emissiveIntensity={0.5}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>

        {/* Grade do alto-falante e porta USB-C na borda inferior */}
        {SPEAKER_HOLES.map((holeX) => (
          <mesh key={holeX} position={[holeX, BASE_THICKNESS + 0.0002, PHONE_DEPTH / 2 - 0.003]}>
            <cylinderGeometry args={[0.0009, 0.0009, 0.0008, 6]} />
            <meshStandardMaterial color="#050a12" />
          </mesh>
        ))}
        <mesh position={[0, BASE_THICKNESS / 2, PHONE_DEPTH / 2 + 0.0005]}>
          <boxGeometry args={[0.016, 0.0025, 0.0012]} />
          <meshStandardMaterial color="#050a12" metalness={0.6} roughness={0.4} />
        </mesh>

        {/* Interior exposto */}
        {screenRemoved && (
          <>
            <DustLayer
              dust={dust}
              patches={PHONE_DUST_PATCHES}
              flakes={PHONE_DUST_FLAKES}
            />
            <LogicBoardMesh
              position={[0, BASE_THICKNESS, -0.03]}
              onPress={handleAccessPress}
            />
            <BatteryMesh
              position={[-0.03, BASE_THICKNESS + 0.002, 0.005]}
              part={batteryPart}
              onPress={() => handlePartPress('battery')}
            />
            <ChargingBoardMesh
              position={[0, BASE_THICKNESS, 0.03]}
              part={chargingPortPart}
              onPress={() => handlePartPress('chargingPort')}
            />
          </>
        )}

        {/* Tela frontal: tampa/acesso principal */}
        {!screenRemoved && (
          <ScreenAssemblyMesh
            position={[0, SCREEN_Y + 0.001, 0]}
            width={PHONE_WIDTH - 0.014}
            depth={PHONE_DEPTH - 0.014}
            cracked={faults.includes('cracked_screen')}
            onPress={handleAccessPress}
          />
        )}

        {/* Slot de tela vazio */}
        {screenRemoved && !screenPart && (
          <mesh position={[0, SCREEN_Y + 0.001, 0]}>
            <boxGeometry args={[PHONE_WIDTH - 0.014, 0.002, PHONE_DEPTH - 0.014]} />
            <meshStandardMaterial color="#38bdf8" wireframe transparent opacity={0.35} />
          </mesh>
        )}

        {/* Parafusos pentalobe inferiores */}
        {!screenRemoved &&
          screws.map((screw, index) => (
            <Screw
              key={screw.id}
              screw={screw}
              position={[
                (index === 0 ? -1 : 1) * (PHONE_WIDTH / 2 - 0.03),
                SCREEN_Y + 0.0025,
                PHONE_DEPTH / 2 - 0.006,
              ]}
              onPress={handleScrewPress}
            />
          ))}
      </group>
    </group>
  );
}
