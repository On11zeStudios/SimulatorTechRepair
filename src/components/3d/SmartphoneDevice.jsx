import { useGameStore } from '@/store';
import { playInstallSound, playScrewSound } from '@/utils/soundEffects';

import DustLayer from './DustLayer';
import InteractiveMesh from './InteractiveMesh';

const PHONE_WIDTH = 0.17;
const PHONE_DEPTH = 0.085;
const BASE_THICKNESS = 0.004;
const WALL_HEIGHT = 0.008;
const SCREEN_Y = BASE_THICKNESS + WALL_HEIGHT;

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

const CRACK_LINES = [
  { length: 0.055, angle: 0.35, offset: [-0.012, 0.012] },
  { length: 0.045, angle: 1.15, offset: [0.006, 0.02] },
  { length: 0.05, angle: 2.05, offset: [0.018, -0.006] },
  { length: 0.038, angle: 2.75, offset: [-0.006, -0.018] },
  { length: 0.042, angle: 1.7, offset: [-0.028, -0.004] },
  { length: 0.03, angle: 0.9, offset: [0.03, 0.012] },
];

function Screw({ screw, position, onPress }) {
  if (screw.removed) return null;

  return (
    <InteractiveMesh
      name={`phone-screw-${screw.id}`}
      position={position}
      castShadow
      onPress={() => onPress(screw.id)}
    >
      <cylinderGeometry args={[0.006, 0.006, 0.003, 8]} />
      <meshStandardMaterial color="#8a97ab" roughness={0.35} metalness={0.85} />
    </InteractiveMesh>
  );
}

function CrackPattern() {
  return (
    <group position={[0, SCREEN_Y + 0.002, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.0035, 10]} />
        <meshBasicMaterial color="#9aa4b2" transparent opacity={0.85} />
      </mesh>

      {CRACK_LINES.map((line, index) => (
        <mesh
          key={index}
          position={[line.offset[0], 0, line.offset[1]]}
          rotation={[0, line.angle, 0]}
        >
          <boxGeometry args={[line.length, 0.0004, 0.0012]} />
          <meshBasicMaterial color="#9aa4b2" transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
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
      {/* Tapete antiestático: contraste para as peças pequenas */}
      <mesh name="phoneWorkMat" position={[0, 0.003, 0]} receiveShadow>
        <boxGeometry args={[WORK_MAT_WIDTH, 0.006, WORK_MAT_DEPTH]} />
        <meshStandardMaterial color="#0a1322" roughness={0.95} />
      </mesh>

      <group position={[0, 0.006, 0]} rotation={[0, -0.25, 0]} scale={PHONE_SCALE}>
        {/* Base/chassi: clicável para fechar o aparelho quando aberto */}
        <InteractiveMesh
          name="phoneFrame"
          position={[0, BASE_THICKNESS / 2, 0]}
          receiveShadow
          onPress={handleAccessPress}
        >
          <boxGeometry args={[PHONE_WIDTH, BASE_THICKNESS, PHONE_DEPTH]} />
          <meshStandardMaterial color="#2b3a52" roughness={0.35} metalness={0.7} />
        </InteractiveMesh>

        {/* Bordas do chassi */}
        {[-1, 1].map((side) => (
          <mesh
            key={`side-${side}`}
            position={[side * (PHONE_WIDTH / 2 - 0.002), BASE_THICKNESS + WALL_HEIGHT / 2, 0]}
            castShadow
          >
            <boxGeometry args={[0.004, WALL_HEIGHT, PHONE_DEPTH]} />
            <meshStandardMaterial color="#1b2432" roughness={0.4} metalness={0.75} />
          </mesh>
        ))}
        {[-1, 1].map((side) => (
          <mesh
            key={`edge-${side}`}
            position={[0, BASE_THICKNESS + WALL_HEIGHT / 2, side * (PHONE_DEPTH / 2 - 0.002)]}
            castShadow
          >
            <boxGeometry args={[PHONE_WIDTH, WALL_HEIGHT, 0.004]} />
            <meshStandardMaterial color="#1b2432" roughness={0.4} metalness={0.75} />
          </mesh>
        ))}

        {/* Interior: poeira e componentes */}
        <DustLayer
          dust={dust}
          patches={PHONE_DUST_PATCHES}
          flakes={PHONE_DUST_FLAKES}
        />

        {screenRemoved && batteryPart && (
          <InteractiveMesh
            name="phoneBattery"
            position={[-0.028, BASE_THICKNESS + 0.002, 0.005]}
            castShadow
            onPress={() => handlePartPress('battery')}
          >
            <boxGeometry args={[0.085, 0.004, 0.05]} />
            <meshStandardMaterial color="#2ed47a" roughness={0.6} metalness={0.25} />
          </InteractiveMesh>
        )}

        {screenRemoved && !batteryPart && (
          <mesh position={[-0.028, BASE_THICKNESS + 0.002, 0.005]}>
            <boxGeometry args={[0.085, 0.004, 0.05]} />
            <meshStandardMaterial color="#0a1322" roughness={0.9} wireframe />
          </mesh>
        )}

        {screenRemoved && chargingPortPart && (
          <InteractiveMesh
            name="phoneChargingPort"
            position={[0.02, BASE_THICKNESS + 0.002, PHONE_DEPTH / 2 - 0.014]}
            castShadow
            onPress={() => handlePartPress('chargingPort')}
          >
            <boxGeometry args={[0.032, 0.004, 0.012]} />
            <meshStandardMaterial color="#f5a524" roughness={0.5} metalness={0.5} />
          </InteractiveMesh>
        )}

        {screenRemoved && !chargingPortPart && (
          <mesh position={[0.02, BASE_THICKNESS + 0.002, PHONE_DEPTH / 2 - 0.014]}>
            <boxGeometry args={[0.032, 0.004, 0.012]} />
            <meshStandardMaterial color="#0a1322" roughness={0.9} wireframe />
          </mesh>
        )}

        {/* Tela frontal: tampa/acesso principal */}
        {!screenRemoved && (
          <InteractiveMesh
            name="screenPanel"
            position={[0, SCREEN_Y + 0.001, 0]}
            castShadow
            onPress={handleAccessPress}
          >
            <boxGeometry args={[PHONE_WIDTH - 0.014, 0.002, PHONE_DEPTH - 0.014]} />
            <meshStandardMaterial
              color="#0a1322"
              roughness={0.15}
              metalness={0.4}
              emissive="#0f1b2e"
              emissiveIntensity={0.35}
            />
          </InteractiveMesh>
        )}

        {!screenRemoved && faults.includes('cracked_screen') && <CrackPattern />}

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

        {/* Slot de tela vazio (indicador de peça faltando) */}
        {screenRemoved && !screenPart && (
          <mesh position={[0, SCREEN_Y + 0.001, 0]}>
            <boxGeometry args={[PHONE_WIDTH - 0.014, 0.002, PHONE_DEPTH - 0.014]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.9} wireframe />
          </mesh>
        )}

        {/* Câmera frontal decorativa */}
        <mesh position={[0, SCREEN_Y + 0.0025, -PHONE_DEPTH / 2 + 0.014]}>
          <cylinderGeometry args={[0.003, 0.003, 0.001, 10]} />
          <meshStandardMaterial color="#050a12" roughness={0.2} metalness={0.8} />
        </mesh>
      </group>
    </group>
  );
}
