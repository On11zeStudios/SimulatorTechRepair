import InteractiveMesh from '../InteractiveMesh';

const CRACK_RAY_COUNT = 12;
const CRACK_SEGMENTS_PER_RING = 8;
const CRACK_RING_RADII = [0.012, 0.024];

const crackMaterial = {
  color: '#cfd8e6',
  metalness: 0.3,
  roughness: 0.1,
  transparent: true,
  opacity: 0.6,
};

function CrackWeb({ width, depth }) {
  const impactX = width * 0.12;
  const impactZ = -depth * 0.1;

  const rays = Array.from({ length: CRACK_RAY_COUNT }, (_, index) => {
    const angle = (index / CRACK_RAY_COUNT) * Math.PI * 2 + 0.18;
    const length = 0.014 + ((index * 7) % 5) * 0.005;
    const centerX = impactX + Math.cos(angle) * length * 0.5;
    const centerZ = impactZ - Math.sin(angle) * length * 0.5;

    return { angle, length, centerX, centerZ };
  });

  return (
    <group position={[0, 0.0022, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.0028, 10]} />
        <meshPhysicalMaterial {...crackMaterial} opacity={0.8} />
      </mesh>

      {rays.map((ray) => (
        <mesh
          key={ray.angle}
          position={[ray.centerX, 0, ray.centerZ]}
          rotation={[0, ray.angle, 0]}
        >
          <boxGeometry args={[ray.length, 0.0003, 0.0007]} />
          <meshPhysicalMaterial {...crackMaterial} />
        </mesh>
      ))}

      {CRACK_RING_RADII.map((radius) =>
        Array.from({ length: CRACK_SEGMENTS_PER_RING }, (_, index) => {
          const angle = (index / CRACK_SEGMENTS_PER_RING) * Math.PI * 2;
          const arc = (2 * Math.PI * radius) / CRACK_SEGMENTS_PER_RING;

          return (
            <mesh
              key={`${radius}-${angle}`}
              position={[
                impactX + Math.cos(angle) * radius,
                0,
                impactZ + Math.sin(angle) * radius,
              ]}
              rotation={[0, -(angle + Math.PI / 2), 0]}
            >
              <boxGeometry args={[arc * 0.8, 0.0003, 0.0006]} />
              <meshPhysicalMaterial {...crackMaterial} opacity={0.45} />
            </mesh>
          );
        }),
      )}
    </group>
  );
}

/** Conjunto frontal: moldura, vidro reflexivo, câmera frontal e rachaduras. */
export default function ScreenAssemblyMesh({
  position = [0, 0, 0],
  width,
  depth,
  cracked = false,
  onPress,
}) {
  return (
    <group position={position} name="phone-screen-assembly">
      <InteractiveMesh
        label="Tela OLED"
        status="Clique para remover (solte os parafusos)"
        hoverOffset={0.02}
        castShadow
        onPress={onPress}
      >
        <boxGeometry args={[width, 0.0018, depth]} />
        <meshPhysicalMaterial
          color="#0a1322"
          roughness={0.05}
          metalness={0.3}
          clearcoat={1}
          clearcoatRoughness={0.05}
          emissive="#0f1b2e"
          emissiveIntensity={0.5}
        />

        <mesh position={[0, 0.0012, 0]}>
          <boxGeometry args={[width - 0.006, 0.0006, depth - 0.006]} />
          <meshStandardMaterial color="#050a12" roughness={0.4} />
        </mesh>

        <mesh position={[0, 0.0016, 0]}>
          <boxGeometry args={[width - 0.01, 0.0004, depth - 0.01]} />
          <meshPhysicalMaterial
            color="#7fb0ff"
            transparent
            opacity={0.18}
            roughness={0.03}
            metalness={0.2}
            clearcoat={1}
          />
        </mesh>

        <mesh position={[0, 0.0019, -depth / 2 + 0.008]} rotation={[-Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.0025, 0.0025, 0.0006, 12]} />
          <meshStandardMaterial color="#050a12" metalness={0.8} roughness={0.2} />
        </mesh>

        <mesh
          position={[-width * 0.18, 0.002, depth * 0.1]}
          rotation={[-Math.PI / 2, 0, 0.5]}
        >
          <planeGeometry args={[width * 0.5, depth * 0.08]} />
          <meshBasicMaterial color="#e8eef9" transparent opacity={0.08} />
        </mesh>

        {cracked && <CrackWeb width={width} depth={depth} />}
      </InteractiveMesh>
    </group>
  );
}
