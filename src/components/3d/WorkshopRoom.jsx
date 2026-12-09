const ROOM_WIDTH = 9;
const ROOM_DEPTH = 8;
const ROOM_HEIGHT = 3.2;
const WALL_THICKNESS = 0.12;

const DOOR_WIDTH = 1.3;
const DOOR_HEIGHT = 2.2;
const DOOR_X = 3.0;

const FRONT_Z = ROOM_DEPTH / 2;
const BACK_Z = -ROOM_DEPTH / 2;
const WALL_COLOR = '#101a2b';
const TRIM_COLOR = '#1e2e47';
const FLOOR_COLOR = '#0b1220';

function FrontWallSegment({ centerX, width }) {
  const glassHeight = 2.2;

  return (
    <group position={[centerX, 0, FRONT_Z]}>
      {/* Rodapé sólido */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.4, WALL_THICKNESS]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={0.8} metalness={0.1} />
      </mesh>

      {/* Vitrine de vidro semitransparente */}
      <mesh position={[0, 1.5, 0]}>
        <boxGeometry args={[width, glassHeight, 0.02]} />
        <meshStandardMaterial
          color="#7fb0ff"
          transparent
          opacity={0.12}
          roughness={0.1}
          metalness={0.3}
        />
      </mesh>

      {/* Bandeira superior */}
      <mesh position={[0, 2.9, 0]} castShadow>
        <boxGeometry args={[width, 0.6, WALL_THICKNESS]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={0.8} metalness={0.1} />
      </mesh>

      {/* Montante central */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[0.05, glassHeight, 0.06]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.5} metalness={0.5} />
      </mesh>
    </group>
  );
}

function StorageShelf({ position }) {
  const shelfHeights = [0.35, 0.85, 1.35, 1.85];
  const crateOffsets = [
    [-0.6, 0.55],
    [0.5, 0.55],
    [-0.3, 1.05],
    [0.7, 1.55],
  ];
  const crateColors = ['#2e7bff', '#f5a524', '#2ed47a', '#ff5a5f'];

  return (
    <group position={position}>
      {shelfHeights.map((height) => (
        <mesh key={height} position={[0, height, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.45, 0.04, 2.2]} />
          <meshStandardMaterial color={TRIM_COLOR} roughness={0.6} metalness={0.4} />
        </mesh>
      ))}

      {[-1, 1].map((side) => (
        <mesh key={side} position={[0, 1.1, side * 1.06]} castShadow>
          <boxGeometry args={[0.45, 2.2, 0.05]} />
          <meshStandardMaterial color={TRIM_COLOR} roughness={0.6} metalness={0.4} />
        </mesh>
      ))}

      {crateOffsets.map(([z, y], index) => (
        <mesh
          key={`${z}-${y}`}
          position={[0.02, y, z]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.3, 0.26, 0.34]} />
          <meshStandardMaterial
            color={crateColors[index % crateColors.length]}
            roughness={0.75}
            metalness={0.05}
          />
        </mesh>
      ))}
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

function ReceptionDesk({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.0, 0.9, 0.7]} />
        <meshStandardMaterial color="#152238" roughness={0.6} metalness={0.2} />
      </mesh>

      <mesh position={[0, 0.93, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.15, 0.06, 0.8]} />
        <meshStandardMaterial color="#2b3f5e" roughness={0.4} metalness={0.3} />
      </mesh>

      {/* Faixa de destaque */}
      <mesh position={[0, 0.72, 0.36]}>
        <boxGeometry args={[2.8, 0.05, 0.02]} />
        <meshStandardMaterial
          color="#2e7bff"
          emissive="#2e7bff"
          emissiveIntensity={0.8}
          toneMapped={false}
        />
      </mesh>

      {/* Monitor de recepção */}
      <mesh position={[-0.6, 1.15, -0.05]} castShadow>
        <boxGeometry args={[0.5, 0.32, 0.04]} />
        <meshStandardMaterial color="#0a1322" roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh position={[-0.6, 1.0, -0.05]}>
        <boxGeometry args={[0.06, 0.18, 0.06]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.5} metalness={0.5} />
      </mesh>
    </group>
  );
}

export default function WorkshopRoom() {
  return (
    <group name="workshopRoom">
      {/* Piso */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[ROOM_WIDTH, 0.1, ROOM_DEPTH]} />
        <meshStandardMaterial color={FLOOR_COLOR} roughness={0.95} metalness={0} />
      </mesh>
      <gridHelper
        args={[8, 16, '#1e2e47', '#121b29']}
        position={[0, 0.004, 0]}
      />

      {/* Paredes */}
      <mesh position={[0, ROOM_HEIGHT / 2, BACK_Z]} receiveShadow castShadow>
        <boxGeometry args={[ROOM_WIDTH, ROOM_HEIGHT, WALL_THICKNESS]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={0.85} metalness={0.05} />
      </mesh>
      <mesh position={[-ROOM_WIDTH / 2, ROOM_HEIGHT / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[WALL_THICKNESS, ROOM_HEIGHT, ROOM_DEPTH]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={0.85} metalness={0.05} />
      </mesh>
      <mesh position={[ROOM_WIDTH / 2, ROOM_HEIGHT / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[WALL_THICKNESS, ROOM_HEIGHT, ROOM_DEPTH]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={0.85} metalness={0.05} />
      </mesh>

      {/* Teto */}
      <mesh position={[0, ROOM_HEIGHT, 0]}>
        <boxGeometry args={[ROOM_WIDTH, 0.08, ROOM_DEPTH]} />
        <meshStandardMaterial color="#0a111c" roughness={1} />
      </mesh>

      {/* Parede frontal: vitrines + porta */}
      <FrontWallSegment centerX={-1.075} width={6.85} />
      <FrontWallSegment centerX={4.075} width={0.85} />

      {/* Moldura da porta */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[DOOR_X + side * (DOOR_WIDTH / 2 + 0.05), DOOR_HEIGHT / 2, FRONT_Z]}
          castShadow
        >
          <boxGeometry args={[0.1, DOOR_HEIGHT, 0.16]} />
          <meshStandardMaterial color={TRIM_COLOR} roughness={0.5} metalness={0.5} />
        </mesh>
      ))}
      <mesh position={[DOOR_X, DOOR_HEIGHT + 0.05, FRONT_Z]} castShadow>
        <boxGeometry args={[DOOR_WIDTH + 0.2, 0.1, 0.16]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.5} metalness={0.5} />
      </mesh>

      {/* Porta de vidro */}
      <mesh position={[DOOR_X, DOOR_HEIGHT / 2, FRONT_Z]}>
        <boxGeometry args={[DOOR_WIDTH - 0.1, DOOR_HEIGHT - 0.1, 0.02]} />
        <meshStandardMaterial
          color="#7fb0ff"
          transparent
          opacity={0.18}
          roughness={0.1}
          metalness={0.3}
        />
      </mesh>

      {/* Fuligem de parede: luminárias LED no teto */}
      <CeilingLight position={[-2.6, ROOM_HEIGHT - 0.06, 0]} />
      <CeilingLight position={[0, ROOM_HEIGHT - 0.06, 0]} />
      <CeilingLight position={[2.6, ROOM_HEIGHT - 0.06, 0]} />

      <pointLight position={[0, 3.0, 0]} intensity={16} distance={12} decay={2} color="#dce8ff" />
      <pointLight position={[-2.2, 2.6, 2.4]} intensity={7} distance={8} decay={2} color="#ffe9c7" />

      {/* Recepção */}
      <ReceptionDesk position={[-2.2, 0, 2.2]} />

      {/* Estantes de estoque */}
      <StorageShelf position={[-4.2, 0, -1.2]} />
      <StorageShelf position={[4.2, 0, -1.2]} />

      {/* Decoração técnica */}
      <Poster position={[-2.4, 2.15, BACK_Z + 0.07]} color="#2e7bff" />
      <Poster position={[0.4, 2.15, BACK_Z + 0.07]} color="#2b3f5e" />

      {/* Caixas organizadoras no chão */}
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
