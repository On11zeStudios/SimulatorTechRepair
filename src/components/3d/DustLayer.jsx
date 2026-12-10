import { DoubleSide } from 'three';

const DUST_PATCHES = [
  {
    position: [-0.064, 0.32, 0.02],
    rotation: [0, Math.PI / 2, 0],
    size: [0.16, 0.1],
  },
  {
    position: [-0.064, 0.22, -0.07],
    rotation: [0, Math.PI / 2, 0],
    size: [0.12, 0.08],
  },
  {
    position: [-0.064, 0.14, 0.08],
    rotation: [0, Math.PI / 2, 0],
    size: [0.1, 0.06],
  },
  {
    position: [0, 0.012, 0],
    rotation: [-Math.PI / 2, 0, 0],
    size: [0.18, 0.3],
  },
];

const DUST_FLAKES = [
  [0.02, 0.1, -0.08],
  [-0.02, 0.05, 0.12],
  [0.05, 0.2, -0.12],
  [-0.01, 0.28, 0.05],
  [0.04, 0.06, 0.02],
];

const MAX_DUST_OPACITY = 0.75;

/**
 * Manchas e partículas de poeira no interior do gabinete.
 * A opacidade é proporcional ao nível de sujeira (0–100).
 */
export default function DustLayer({
  dust,
  patches = DUST_PATCHES,
  flakes = DUST_FLAKES,
}) {
  if (dust <= 0) return null;

  const opacity = Math.min(dust / 100, 1) * MAX_DUST_OPACITY;

  return (
    <group name="dustLayer">
      {patches.map((patch, index) => (
        <mesh
          key={`dust-patch-${index}`}
          position={patch.position}
          rotation={patch.rotation}
        >
          <planeGeometry args={patch.size} />
          <meshBasicMaterial
            color="#9aa4b2"
            transparent
            opacity={opacity}
            depthWrite={false}
            side={DoubleSide}
          />
        </mesh>
      ))}

      {flakes.map((position, index) => (
        <mesh key={`dust-flake-${index}`} position={position}>
          <boxGeometry args={[0.006, 0.006, 0.006]} />
          <meshBasicMaterial
            color="#c3cad4"
            transparent
            opacity={opacity}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}
