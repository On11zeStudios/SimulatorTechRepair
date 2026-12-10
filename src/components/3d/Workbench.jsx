import { useGameStore } from '@/store';

import BenchMonitor from './BenchMonitor';

const BENCH_TOP = 0.9;
const SLAB_THICKNESS = 0.08;
const LEG_HEIGHT = BENCH_TOP - SLAB_THICKNESS;

const LEGS = [
  [-1.05, -0.42],
  [1.05, -0.42],
  [-1.05, 0.42],
  [1.05, 0.42],
];

const LAMP_BASE = [1.05, BENCH_TOP, -0.38];
const LAMP_JOINT = [0.92, 1.32, -0.34];
const LAMP_HEAD = [0.42, 1.48, -0.18];

function LampArm({ from, to }) {
  const deltaX = to[0] - from[0];
  const deltaY = to[1] - from[1];
  const length = Math.hypot(deltaX, deltaY);
  const midpoint = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, from[2]];
  const angleZ = Math.atan2(-deltaX, deltaY);

  return (
    <mesh position={midpoint} rotation={[0, 0, angleZ]} castShadow>
      <boxGeometry args={[0.022, length, 0.022]} />
      <meshStandardMaterial color="#1b2432" roughness={0.45} metalness={0.65} />
    </mesh>
  );
}

export default function Workbench() {
  const cameraMode = useGameStore((state) => state.ui.cameraMode);
  const isBenchView = cameraMode === 'bench';

  return (
    <group>
      <mesh
        position={[0, BENCH_TOP - SLAB_THICKNESS / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[2.4, SLAB_THICKNESS, 1.1]} />
        <meshStandardMaterial
          color="#5a4130"
          roughness={0.8}
          metalness={0.05}
        />
      </mesh>

      {/* Tapete antiestático de bancada */}
      <mesh position={[0, BENCH_TOP + 0.001, 0.05]} receiveShadow>
        <boxGeometry args={[1.7, 0.002, 0.82]} />
        <meshStandardMaterial color="#101a2b" roughness={0.92} metalness={0.05} />
      </mesh>
      <mesh position={[0, BENCH_TOP + 0.0025, 0.05 + 0.4]}>
        <boxGeometry args={[1.7, 0.001, 0.008]} />
        <meshStandardMaterial color="#2e7bff" roughness={0.6} />
      </mesh>

      {LEGS.map(([x, z]) => (
        <mesh
          key={`${x}-${z}`}
          position={[x, LEG_HEIGHT / 2, z]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.08, LEG_HEIGHT, 0.08]} />
          <meshStandardMaterial
            color="#1b2432"
            roughness={0.5}
            metalness={0.6}
          />
        </mesh>
      ))}

      {/* Monitor de diagnóstico */}
      <BenchMonitor position={[-0.82, BENCH_TOP, -0.32]} rotation={[0, 0.55, 0]} />

      {/* Luminária articulada */}
      <group name="benchLamp">
        <mesh position={[LAMP_BASE[0], BENCH_TOP + 0.012, LAMP_BASE[2]]} castShadow>
          <cylinderGeometry args={[0.075, 0.09, 0.024, 18]} />
          <meshStandardMaterial color="#1b2432" roughness={0.4} metalness={0.7} />
        </mesh>
        <mesh position={[LAMP_BASE[0], BENCH_TOP + 0.04, LAMP_BASE[2]]} castShadow>
          <cylinderGeometry args={[0.014, 0.018, 0.06, 12]} />
          <meshStandardMaterial color="#2b3a52" roughness={0.35} metalness={0.75} />
        </mesh>

        <LampArm from={LAMP_BASE} to={LAMP_JOINT} />
        <LampArm from={LAMP_JOINT} to={LAMP_HEAD} />

        {[LAMP_BASE, LAMP_JOINT].map(([x, y, z]) => (
          <mesh key={`${x}-${y}`} position={[x, y, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.018, 0.018, 0.03, 12]} />
            <meshStandardMaterial color="#2b3a52" roughness={0.3} metalness={0.8} />
          </mesh>
        ))}

        <group position={LAMP_HEAD} rotation={[0.5, 0, 0.7]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.032, 0.085, 0.1, 20, 1, true]} />
            <meshStandardMaterial
              color="#2b3a52"
              roughness={0.35}
              metalness={0.7}
              side={2}
            />
          </mesh>
          <mesh position={[0, -0.035, 0]}>
            <sphereGeometry args={[0.026, 14, 10]} />
            <meshStandardMaterial
              color="#fff4dc"
              emissive="#ffe9c7"
              emissiveIntensity={isBenchView ? 2.4 : 0.8}
              toneMapped={false}
            />
          </mesh>
        </group>

        <spotLight
          position={[LAMP_HEAD[0], LAMP_HEAD[1] - 0.06, LAMP_HEAD[2]]}
          intensity={isBenchView ? 24 : 5}
          angle={0.72}
          penumbra={0.55}
          distance={4.5}
          decay={2}
          color="#ffe9c7"
        />
        <pointLight
          position={[LAMP_HEAD[0], LAMP_HEAD[1] - 0.07, LAMP_HEAD[2]]}
          intensity={isBenchView ? 1.4 : 0.4}
          distance={1.4}
          decay={2}
          color="#ffe9c7"
        />
      </group>
    </group>
  );
}
