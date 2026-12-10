import InteractiveMesh from '../InteractiveMesh';
import FanMesh from './FanMesh';
import { DARK_METAL, GOLD_CONTACT } from './materials';

const GPU_WIDTH = 0.13;
const GPU_LENGTH = 0.24;
const GPU_THICKNESS = 0.012;

/** Placa de vídeo horizontal, com backplate e dois coolers. */
export default function GpuMesh({ position = [0, 0, 0] }) {
  return (
    <group position={position} name="pc-gpu">
      <InteractiveMesh
        label="Placa de Vídeo"
        status="GPU · backplate e 2 coolers"
        hoverOffset={0.04}
        castShadow
      >
        <boxGeometry args={[GPU_WIDTH, GPU_THICKNESS, GPU_LENGTH]} />
        <meshStandardMaterial color="#111826" metalness={0.4} roughness={0.5} />

        {/* Backplate */}
        <mesh position={[0, GPU_THICKNESS / 2 + 0.002, 0]}>
          <boxGeometry args={[GPU_WIDTH - 0.006, 0.004, GPU_LENGTH - 0.006]} />
          <meshStandardMaterial color="#2b3a52" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0, GPU_THICKNESS / 2 + 0.005, GPU_LENGTH * 0.32]}>
          <boxGeometry args={[GPU_WIDTH - 0.02, 0.001, 0.012]} />
          <meshStandardMaterial
            color="#2e7bff"
            emissive="#2e7bff"
            emissiveIntensity={0.6}
            toneMapped={false}
          />
        </mesh>

        {/* Janelas dos coolers no backplate */}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[0, GPU_THICKNESS / 2 + 0.0045, side * 0.06]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <torusGeometry args={[0.034, 0.003, 6, 20]} />
            <meshStandardMaterial color="#0a1322" metalness={0.7} roughness={0.35} />
          </mesh>
        ))}

        {/* Coolers na face inferior */}
        {[-1, 1].map((side) => (
          <FanMesh
            key={side}
            position={[0, -GPU_THICKNESS / 2 - 0.002, side * 0.06]}
            rotation={[0, 0, Math.PI]}
            radius={0.036}
            color="#2e7bff"
          />
        ))}

        {/* Conector PCIe e alimentação */}
        <mesh position={[-GPU_WIDTH / 2 + 0.004, -GPU_THICKNESS / 2, 0]}>
          <boxGeometry args={[0.006, 0.008, 0.08]} />
          <meshStandardMaterial {...GOLD_CONTACT} />
        </mesh>
        <mesh position={[0, GPU_THICKNESS / 2 + 0.004, -GPU_LENGTH / 2 + 0.03]}>
          <boxGeometry args={[0.02, 0.006, 0.012]} />
          <meshStandardMaterial {...DARK_METAL} />
        </mesh>

        {/* Suporte/espessura lateral */}
        <mesh position={[GPU_WIDTH / 2 - 0.004, 0, 0]}>
          <boxGeometry args={[0.002, GPU_THICKNESS + 0.008, GPU_LENGTH]} />
          <meshStandardMaterial color="#0a1322" metalness={0.6} roughness={0.4} />
        </mesh>
      </InteractiveMesh>
    </group>
  );
}
