import { useMemo } from 'react';

import { createPcbTexture } from '@/utils/proceduralTextures';

import InteractiveMesh from '../InteractiveMesh';
import FanMesh from './FanMesh';
import RamStickMesh from './RamStickMesh';
import { COPPER, DARK_METAL, GOLD_CONTACT, PCB_DARK } from './materials';

const RAM_SLOT_Z = [0.015, 0.05, 0.085, 0.12];
const RAM_LATCH_COLORS = ['#e8eef9', '#a9b8ce', '#e8eef9', '#a9b8ce'];
const COOLER_FIN_Z = [
  -0.075, -0.069, -0.063, -0.057, -0.051, -0.045, -0.039, -0.033, -0.027,
];
const CAPACITOR_Y = [0.11, 0.09, 0.05, -0.08];

export default function MotherboardMesh({ device, position = [0, 0, 0] }) {
  const pcbTexture = useMemo(
    () =>
      createPcbTexture({
        base: '#0b2e24',
        trace: '#b9923f',
        seed: 11,
        labels: ['J1', 'U4', 'SATA', '24P', 'PCIe', 'CPU'],
      }),
    [],
  );

  const ram1 = device?.slots?.ram1 ?? null;
  const ram2 = device?.slots?.ram2 ?? null;

  return (
    <group position={position} name="pc-motherboard">
      <InteractiveMesh
        label="Placa-Mãe"
        status="PCB ATX · soquete, slots e conectores"
        hoverOffset={0.04}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.006, 0.3, 0.28]} />
        <meshStandardMaterial map={pcbTexture} roughness={0.72} metalness={0.18} />

        {/* Chipset com dissipador passivo */}
        <mesh position={[0.012, -0.03, 0.07]} castShadow>
          <boxGeometry args={[0.014, 0.05, 0.055]} />
          <meshStandardMaterial {...DARK_METAL} />
        </mesh>
        <mesh position={[0.02, -0.03, 0.07]}>
          <boxGeometry args={[0.001, 0.052, 0.012]} />
          <meshStandardMaterial
            color="#2e7bff"
            emissive="#2e7bff"
            emissiveIntensity={0.4}
            toneMapped={false}
          />
        </mesh>

        {/* Soquete, base do cooler e aletas */}
        <mesh position={[0.007, 0.07, -0.05]}>
          <boxGeometry args={[0.012, 0.05, 0.05]} />
          <meshStandardMaterial {...DARK_METAL} />
        </mesh>

        <InteractiveMesh
          label="Processador · Cooler"
          status="Soquete CPU · ventoinha ativa"
          hoverOffset={0.05}
          position={[0.024, 0.07, -0.05]}
          castShadow
        >
          <boxGeometry args={[0.012, 0.042, 0.046]} />
          <meshStandardMaterial {...COPPER} />

          {COOLER_FIN_Z.map((finZ) => (
            <mesh key={finZ} position={[0.012, 0, finZ + 0.05]} castShadow>
              <boxGeometry args={[0.032, 0.05, 0.0025]} />
              <meshStandardMaterial color="#aeb8c6" metalness={0.9} roughness={0.25} />
            </mesh>
          ))}

          {[-0.008, 0.008].map((pipeZ) => (
            <mesh key={pipeZ} position={[0.012, 0, pipeZ]}>
              <cylinderGeometry args={[0.002, 0.002, 0.07, 8]} />
              <meshStandardMaterial {...COPPER} />
            </mesh>
          ))}
        </InteractiveMesh>

        <FanMesh
          position={[0.06, 0.07, -0.05]}
          rotation={[0, 0, -Math.PI / 2]}
          radius={0.03}
          color="#38bdf8"
        />

        {/* Slots de RAM com travas */}
        {RAM_SLOT_Z.map((slotZ, index) => (
          <group key={slotZ} position={[0.008, 0.03, slotZ]}>
            <mesh castShadow>
              <boxGeometry args={[0.008, 0.115, 0.008]} />
              <meshStandardMaterial color="#0a1322" roughness={0.6} metalness={0.3} />
            </mesh>
            {[-1, 1].map((side) => (
              <mesh key={side} position={[0, side * 0.062, 0]}>
                <boxGeometry args={[0.01, 0.012, 0.012]} />
                <meshStandardMaterial
                  color={RAM_LATCH_COLORS[index]}
                  roughness={0.5}
                  metalness={0.2}
                />
              </mesh>
            ))}
            <mesh position={[0.005, 0, 0]}>
              <boxGeometry args={[0.001, 0.1, 0.004]} />
              <meshStandardMaterial {...GOLD_CONTACT} />
            </mesh>
          </group>
        ))}

        {ram1 && (
          <RamStickMesh
            position={[0.018, 0.03, RAM_SLOT_Z[0]]}
            part={ram1}
            slotIndex={1}
          />
        )}
        {ram2 && (
          <RamStickMesh
            position={[0.018, 0.03, RAM_SLOT_Z[2]]}
            part={ram2}
            slotIndex={2}
          />
        )}

        {/* Slot PCIe com trava */}
        <mesh position={[0.01, -0.05, 0]} castShadow>
          <boxGeometry args={[0.014, 0.008, 0.13]} />
          <meshStandardMaterial color="#0a1322" roughness={0.5} metalness={0.4} />
        </mesh>
        <mesh position={[0.01, -0.05, 0.07]}>
          <boxGeometry args={[0.016, 0.01, 0.012]} />
          <meshStandardMaterial color="#e8eef9" roughness={0.5} />
        </mesh>

        {/* Conector 24-pin, SATA e VRM */}
        <mesh position={[0.012, -0.09, -0.1]} castShadow>
          <boxGeometry args={[0.014, 0.04, 0.012]} />
          <meshStandardMaterial color="#1b2432" roughness={0.5} />
        </mesh>
        {[0.02, 0.05].map((sataZ) => (
          <mesh key={sataZ} position={[0.012, -0.115, sataZ]} castShadow>
            <boxGeometry args={[0.016, 0.012, 0.014]} />
            <meshStandardMaterial color="#7a1f24" roughness={0.6} />
          </mesh>
        ))}
        <mesh position={[0.012, 0.1, -0.1]} castShadow>
          <boxGeometry args={[0.014, 0.04, 0.05]} />
          <meshStandardMaterial {...DARK_METAL} />
        </mesh>

        {/* M.2 com dissipador */}
        <mesh position={[0.012, -0.005, 0.07]} castShadow>
          <boxGeometry args={[0.01, 0.026, 0.07]} />
          <meshStandardMaterial color="#2b3a52" metalness={0.7} roughness={0.35} />
        </mesh>

        {/* Bateria CMOS e capacitores */}
        <mesh position={[0.01, -0.07, 0.06]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.009, 0.009, 0.002, 16]} />
          <meshStandardMaterial color="#c7cfda" metalness={0.9} roughness={0.2} />
        </mesh>
        {CAPACITOR_Y.map((capacitorY) => (
          <mesh
            key={capacitorY}
            position={[0.008, capacitorY, -0.11]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.003, 0.003, 0.012, 8]} />
            <meshStandardMaterial color="#1e2e47" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}

        {/* Painel de I/O na traseira */}
        <InteractiveMesh
          label="Painel de Conexões"
          status="USB · áudio · rede"
          hoverOffset={0.04}
          position={[0.006, 0.06, -0.138]}
        >
          <boxGeometry args={[0.012, 0.09, 0.008]} />
          <meshStandardMaterial color="#aeb8c6" metalness={0.8} roughness={0.3} />

          <mesh position={[0.008, 0.025, 0]}>
            <boxGeometry args={[0.004, 0.02, 0.02]} />
            <meshStandardMaterial color="#1e4fa3" roughness={0.5} />
          </mesh>
          <mesh position={[0.008, 0.0, 0]}>
            <boxGeometry args={[0.004, 0.016, 0.016]} />
            <meshStandardMaterial color="#2ed47a" roughness={0.5} />
          </mesh>
          <mesh position={[0.008, -0.03, 0]}>
            <boxGeometry args={[0.004, 0.018, 0.018]} />
            <meshStandardMaterial color="#f5a524" roughness={0.5} />
          </mesh>
        </InteractiveMesh>

        {/* Espaçadores/parafusos da placa */}
        {[
          [0, 0.13, -0.12],
          [0, 0.13, 0.12],
          [0, -0.12, -0.12],
          [0, -0.12, 0.12],
        ].map(([x, y, z]) => (
          <mesh key={`${y}-${z}`} position={[x, y, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.003, 0.003, 0.008, 8]} />
            <meshStandardMaterial {...GOLD_CONTACT} />
          </mesh>
        ))}

        {/* Base PCB escura sob o mapa */}
        <mesh position={[-0.004, 0, 0]}>
          <boxGeometry args={[0.001, 0.298, 0.278]} />
          <meshStandardMaterial {...PCB_DARK} />
        </mesh>
      </InteractiveMesh>
    </group>
  );
}
