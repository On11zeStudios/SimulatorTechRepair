import { DoubleSide } from 'three';

const BLADE_COUNT = 7;

/** Ventoinha estilizada, virada para +Y por padrão. */
export default function FanMesh({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  radius = 0.03,
  color = '#2e7bff',
  blades = BLADE_COUNT,
}) {
  const angles = Array.from(
    { length: blades },
    (_, index) => (index / blades) * Math.PI * 2,
  );

  return (
    <group position={position} rotation={rotation}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[radius, radius * 0.09, 6, 22]} />
        <meshStandardMaterial
          color="#121a26"
          roughness={0.55}
          metalness={0.45}
          side={DoubleSide}
        />
      </mesh>

      {angles.map((angle) => (
        <group key={angle} rotation={[0, angle, 0]}>
          <mesh
            position={[radius * 0.52, 0.001, 0]}
            rotation={[0, 0.38, 0]}
            castShadow
          >
            <boxGeometry args={[radius * 0.82, 0.002, radius * 0.22]} />
            <meshStandardMaterial color={color} roughness={0.45} metalness={0.15} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 0.002, 0]}>
        <cylinderGeometry args={[radius * 0.24, radius * 0.24, 0.008, 14]} />
        <meshStandardMaterial color="#0a1322" roughness={0.35} metalness={0.65} />
      </mesh>
      <mesh position={[0, 0.007, 0]}>
        <cylinderGeometry args={[radius * 0.1, radius * 0.1, 0.002, 10]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.8}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
