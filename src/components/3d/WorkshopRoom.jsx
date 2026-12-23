import { useMemo } from 'react';

import { RepeatWrapping } from 'three';

import { useGameStore } from '@/store';
import {
  createFloorTexture,
  createSignTexture,
  createStorefrontDecalTexture,
  createWoodTexture,
} from '@/utils/proceduralTextures';

const ROOM_WIDTH = 9;
const ROOM_DEPTH = 8;
const ROOM_HEIGHT = 3.2;
const WALL_THICKNESS = 0.12;

const DOOR_WIDTH = 1.3;
const DOOR_HEIGHT = 2.2;
const DOOR_X = 3.0;

const FRONT_Z = ROOM_DEPTH / 2;
const BACK_Z = -ROOM_DEPTH / 2;
const WALL_COLOR = '#16202f';
const TRIM_COLOR = '#1e2e47';
const METAL_FRAME = '#0b111b';
const SHELF_LEVELS = [0.35, 0.85, 1.35, 1.85];
const SHELF_BOX_Z = [-0.7, 0, 0.7];
const BOX_COLORS = ['#2e7bff', '#0a1322', '#e8eef9', '#1b2432', '#1e4fa3'];

function FrontWallSegment({ centerX, width }) {
  const mullionCount = Math.max(2, Math.round(width / 1.6));
  const mullions = Array.from(
    { length: mullionCount },
    (_, index) => -width / 2 + (width / (mullionCount - 1)) * index,
  );

  return (
    <group position={[centerX, 0, FRONT_Z]}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.4, WALL_THICKNESS]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={0.7} metalness={0.1} />
      </mesh>

      <mesh position={[0, 1.5, 0]}>
        <boxGeometry args={[width, 2.2, 0.02]} />
        <meshPhysicalMaterial
          color="#9cc2ff"
          transparent
          opacity={0.13}
          roughness={0.05}
          metalness={0.15}
          clearcoat={1}
        />
      </mesh>

      <mesh position={[0, 2.9, 0]} castShadow>
        <boxGeometry args={[width, 0.6, WALL_THICKNESS]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={0.7} metalness={0.1} />
      </mesh>

      {/* Esquadrias metálicas pretas */}
      {mullions.map((mullionX) => (
        <mesh key={mullionX} position={[mullionX, 1.5, 0]} castShadow>
          <boxGeometry args={[0.05, 2.2, 0.07]} />
          <meshStandardMaterial color={METAL_FRAME} roughness={0.35} metalness={0.8} />
        </mesh>
      ))}
      {[0.42, 2.58].map((railY) => (
        <mesh key={railY} position={[0, railY, 0]} castShadow>
          <boxGeometry args={[width, 0.05, 0.07]} />
          <meshStandardMaterial color={METAL_FRAME} roughness={0.35} metalness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function DoubleGlassDoor({ decalTexture }) {
  const panelWidth = (DOOR_WIDTH - 0.12) / 2 - 0.02;

  return (
    <group position={[DOOR_X, 0, FRONT_Z]}>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * (DOOR_WIDTH / 2 + 0.05), DOOR_HEIGHT / 2, 0]}
          castShadow
        >
          <boxGeometry args={[0.1, DOOR_HEIGHT, 0.16]} />
          <meshStandardMaterial color={METAL_FRAME} roughness={0.35} metalness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, DOOR_HEIGHT + 0.05, 0]} castShadow>
        <boxGeometry args={[DOOR_WIDTH + 0.2, 0.1, 0.16]} />
        <meshStandardMaterial color={METAL_FRAME} roughness={0.35} metalness={0.8} />
      </mesh>

      {[-1, 1].map((side) => (
        <group key={side} position={[side * (panelWidth / 2 + 0.03), 0, 0]}>
          <mesh position={[0, DOOR_HEIGHT / 2 - 0.02, 0]}>
            <boxGeometry args={[panelWidth, DOOR_HEIGHT - 0.12, 0.02]} />
            <meshPhysicalMaterial
              color="#9cc2ff"
              transparent
              opacity={0.16}
              roughness={0.05}
              metalness={0.2}
              clearcoat={1}
            />
          </mesh>
          <mesh position={[0, DOOR_HEIGHT / 2 - 0.02, 0]} castShadow>
            <boxGeometry args={[panelWidth + 0.04, 0.04, 0.05]} />
            <meshStandardMaterial color={METAL_FRAME} roughness={0.4} metalness={0.8} />
          </mesh>
          <mesh position={[0, 0.06, 0]} castShadow>
            <boxGeometry args={[panelWidth + 0.04, 0.06, 0.05]} />
            <meshStandardMaterial color={METAL_FRAME} roughness={0.4} metalness={0.8} />
          </mesh>

          {/* Puxador inox */}
          <mesh position={[-side * (panelWidth / 2 - 0.04), 1.1, -0.06]} castShadow>
            <cylinderGeometry args={[0.012, 0.012, 0.36, 10]} />
            <meshStandardMaterial color="#c7cfda" metalness={0.95} roughness={0.18} />
          </mesh>
        </group>
      ))}

      {/* Adesivo técnico na porta */}
      <mesh position={[-0.34, 1.35, -0.02]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.48, 0.24]} />
        <meshBasicMaterial map={decalTexture} transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

function ShopSign({ shopName }) {
  const signTexture = useMemo(() => createSignTexture(shopName), [shopName]);

  return (
    <group position={[0.6, 2.82, FRONT_Z - 0.1]} rotation={[0, Math.PI, 0]}>
      <mesh castShadow>
        <boxGeometry args={[3.9, 0.62, 0.06]} />
        <meshStandardMaterial color="#070d17" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.04]}>
        <planeGeometry args={[3.7, 0.52]} />
        <meshBasicMaterial map={signTexture} toneMapped={false} />
      </mesh>
      <pointLight
        position={[0, 0, 0.35]}
        intensity={2.5}
        distance={3.2}
        decay={2}
        color="#2e7bff"
      />
    </group>
  );
}

function StorageShelf({ position, boxCount, boxOffset }) {
  return (
    <group position={position}>
      {SHELF_LEVELS.map((height) => (
        <mesh key={height} position={[0, height, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.45, 0.04, 2.2]} />
          <meshStandardMaterial color={TRIM_COLOR} roughness={0.55} metalness={0.45} />
        </mesh>
      ))}

      {[-1, 1].map((side) => (
        <mesh key={side} position={[0, 1.1, side * 1.06]} castShadow>
          <boxGeometry args={[0.45, 2.2, 0.05]} />
          <meshStandardMaterial color={TRIM_COLOR} roughness={0.55} metalness={0.45} />
        </mesh>
      ))}

      {Array.from({ length: boxCount }, (_, index) => {
        const boxIndex = boxOffset + index;
        const level = SHELF_LEVELS[boxIndex % SHELF_LEVELS.length];
        const z =
          SHELF_BOX_Z[Math.floor(boxIndex / SHELF_LEVELS.length) % SHELF_BOX_Z.length];

        return (
          <group key={boxIndex} position={[0.02, level + 0.14, z]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.3, 0.26, 0.34]} />
              <meshStandardMaterial
                color={BOX_COLORS[boxIndex % BOX_COLORS.length]}
                roughness={0.7}
                metalness={0.1}
              />
            </mesh>
            <mesh position={[0.16, 0.02, 0]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[0.2, 0.12]} />
              <meshStandardMaterial color="#e8eef9" roughness={0.9} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function CounterRadio({ position, enabled }) {
  return (
    <group position={position} name="counterRadio">
      <mesh castShadow>
        <boxGeometry args={[0.26, 0.14, 0.12]} />
        <meshStandardMaterial color="#1b2432" roughness={0.45} metalness={0.35} />
      </mesh>
      <mesh position={[-0.06, 0, 0.062]}>
        <circleGeometry args={[0.045, 20]} />
        <meshStandardMaterial color="#0a1322" roughness={0.8} />
      </mesh>
      {[-0.02, 0, 0.02].map((barY) => (
        <mesh key={barY} position={[-0.06, barY, 0.064]}>
          <boxGeometry args={[0.07, 0.004, 0.002]} />
          <meshStandardMaterial color="#2b3a52" roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0.07, 0.02, 0.062]}>
        <planeGeometry args={[0.07, 0.03]} />
        <meshBasicMaterial color={enabled ? '#2e7bff' : '#12202f'} toneMapped={false} />
      </mesh>
      {[0.05, 0.09].map((knobX) => (
        <mesh key={knobX} position={[knobX, -0.03, 0.066]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.011, 0.011, 0.012, 10]} />
          <meshStandardMaterial color="#c7cfda" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[-0.09, 0.11, 0]} rotation={[0, 0, -0.4]}>
        <cylinderGeometry args={[0.003, 0.003, 0.14, 6]} />
        <meshStandardMaterial color="#c7cfda" metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  );
}

function ReceptionDesk({ position, radioEnabled, woodTexture }) {
  const slatCount = 14;

  return (
    <group position={position}>
      <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.0, 0.88, 0.62]} />
        <meshStandardMaterial color="#111a2b" roughness={0.58} metalness={0.25} />
      </mesh>

      {Array.from({ length: slatCount }, (_, index) => (
        <mesh
          key={index}
          position={[-1.35 + index * (2.7 / (slatCount - 1)), 0.44, 0.33]}
          castShadow
        >
          <boxGeometry args={[0.07, 0.8, 0.035]} />
          <meshStandardMaterial color="#1b2a40" roughness={0.72} metalness={0.12} />
        </mesh>
      ))}

      <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 0.07, 0.8]} />
        <meshPhysicalMaterial
          map={woodTexture}
          color="#e0c3a0"
          roughness={0.36}
          metalness={0.05}
          clearcoat={0.5}
        />
      </mesh>

      {/* Terminal de atendimento */}
      <mesh position={[-0.35, 1.15, -0.1]} castShadow>
        <boxGeometry args={[0.5, 0.32, 0.04]} />
        <meshStandardMaterial color="#0a1322" roughness={0.3} metalness={0.5} />
      </mesh>
      <mesh position={[-0.35, 1.0, -0.1]}>
        <boxGeometry args={[0.06, 0.18, 0.06]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position={[-0.35, 0.97, 0.12]}>
        <boxGeometry args={[0.4, 0.025, 0.14]} />
        <meshStandardMaterial color="#0a1322" roughness={0.6} />
      </mesh>

      <CounterRadio position={[1.1, 1.0, 0.1]} enabled={radioEnabled} />
    </group>
  );
}

function CeilingLight({ position }) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[1.8, 0.05, 0.5]} />
        <meshStandardMaterial
          color="#e8eef9"
          emissive="#dce8ff"
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[1.9, 0.04, 0.6]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.5} metalness={0.6} />
      </mesh>
    </group>
  );
}

function Poster({ position, color }) {
  return (
    <group position={position}>
      <mesh receiveShadow>
        <planeGeometry args={[1.0, 1.4]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.2, 0.005]}>
        <planeGeometry args={[0.7, 0.5]} />
        <meshStandardMaterial color="#0a1322" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.45, 0.005]}>
        <planeGeometry args={[0.6, 0.1]} />
        <meshStandardMaterial color="#e8eef9" roughness={0.9} />
      </mesh>
    </group>
  );
}

export default function WorkshopRoom() {
  // 3. Estados
  const shopName = useGameStore((state) => state.shop.shopName);
  const radioEnabled = useGameStore((state) => state.shop.radioEnabled);
  const stock = useGameStore((state) => state.inventory.stock);

  // 3.1 Dados derivados e texturas
  const totalParts = Object.values(stock).reduce(
    (total, quantity) => total + quantity,
    0,
  );
  const boxCount = Math.max(3, Math.min(12, totalParts));

  const floorTexture = useMemo(() => {
    const texture = createFloorTexture();
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set(5, 4);
    return texture;
  }, []);
  const woodTexture = useMemo(() => createWoodTexture(), []);
  const decalTexture = useMemo(() => createStorefrontDecalTexture(), []);

  // 7. JSX
  return (
    <group name="workshopRoom">
      {/* Piso porcelanato */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[ROOM_WIDTH, 0.1, ROOM_DEPTH]} />
        <meshStandardMaterial map={floorTexture} roughness={0.42} metalness={0.08} />
      </mesh>

      {/* Paredes */}
      {[
        {
          position: [0, ROOM_HEIGHT / 2, BACK_Z],
          size: [ROOM_WIDTH, ROOM_HEIGHT, WALL_THICKNESS],
        },
        {
          position: [-ROOM_WIDTH / 2, ROOM_HEIGHT / 2, 0],
          size: [WALL_THICKNESS, ROOM_HEIGHT, ROOM_DEPTH],
        },
        {
          position: [ROOM_WIDTH / 2, ROOM_HEIGHT / 2, 0],
          size: [WALL_THICKNESS, ROOM_HEIGHT, ROOM_DEPTH],
        },
      ].map((wall) => (
        <mesh
          key={wall.position.join('-')}
          position={wall.position}
          receiveShadow
          castShadow
        >
          <boxGeometry args={wall.size} />
          <meshStandardMaterial color={WALL_COLOR} roughness={0.62} metalness={0.08} />
        </mesh>
      ))}

      {/* Rodapés de alumínio */}
      <mesh position={[0, 0.06, BACK_Z + 0.07]}>
        <boxGeometry args={[ROOM_WIDTH - 0.1, 0.12, 0.03]} />
        <meshStandardMaterial color="#0b111b" roughness={0.35} metalness={0.8} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (ROOM_WIDTH / 2 - 0.07), 0.06, 0]}>
          <boxGeometry args={[0.03, 0.12, ROOM_DEPTH - 0.1]} />
          <meshStandardMaterial color="#0b111b" roughness={0.35} metalness={0.8} />
        </mesh>
      ))}

      {/* Faixa arquitetônica */}
      <mesh position={[0, 2.25, BACK_Z + 0.07]}>
        <boxGeometry args={[ROOM_WIDTH - 0.2, 0.025, 0.012]} />
        <meshStandardMaterial color="#2e7bff" roughness={0.5} metalness={0.2} />
      </mesh>

      {/* Teto */}
      <mesh position={[0, ROOM_HEIGHT, 0]}>
        <boxGeometry args={[ROOM_WIDTH, 0.08, ROOM_DEPTH]} />
        <meshStandardMaterial color="#0a111c" roughness={1} />
      </mesh>

      {/* Fachada com vitrine e porta dupla */}
      <FrontWallSegment centerX={-1.075} width={6.85} />
      <FrontWallSegment centerX={4.075} width={0.85} />
      <DoubleGlassDoor decalTexture={decalTexture} />
      <ShopSign shopName={shopName} />

      {/* Iluminação de teto */}
      <CeilingLight position={[-2.6, ROOM_HEIGHT - 0.06, 0]} />
      <CeilingLight position={[0, ROOM_HEIGHT - 0.06, 0]} />
      <CeilingLight position={[2.6, ROOM_HEIGHT - 0.06, 0]} />
      <pointLight
        position={[0, 3.0, 0]}
        intensity={16}
        distance={12}
        decay={2}
        color="#dce8ff"
      />
      <pointLight
        position={[-2.2, 2.6, 2.4]}
        intensity={7}
        distance={8}
        decay={2}
        color="#ffe9c7"
      />

      {/* Recepção */}
      <ReceptionDesk
        position={[-2.2, 0, 2.2]}
        radioEnabled={radioEnabled}
        woodTexture={woodTexture}
      />

      {/* Estantes industriais com caixas proporcionais ao estoque */}
      <StorageShelf
        position={[-4.2, 0, -1.2]}
        boxCount={Math.ceil(boxCount / 2)}
        boxOffset={0}
      />
      <StorageShelf
        position={[4.2, 0, -1.2]}
        boxCount={Math.floor(boxCount / 2)}
        boxOffset={6}
      />

      {/* Decoração */}
      <Poster position={[-2.4, 2.15, BACK_Z + 0.07]} color="#2e7bff" />
      <Poster position={[0.4, 2.15, BACK_Z + 0.07]} color="#2b3f5e" />

      {/* Caixas organizadoras */}
      {[
        [-3.6, 0.2, -3.2, '#2e7bff'],
        [-3.0, 0.15, -3.4, '#f5a524'],
        [3.6, 0.25, -3.1, '#2ed47a'],
      ].map(([x, y, z, color]) => (
        <mesh key={`${x}-${z}`} position={[x, y, z]} castShadow receiveShadow>
          <boxGeometry args={[0.5, y * 2, 0.5]} />
          <meshStandardMaterial color={color} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}
