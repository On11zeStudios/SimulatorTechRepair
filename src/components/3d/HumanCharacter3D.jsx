import { useRef } from 'react';

import { useFrame } from '@react-three/fiber';

const SKIN_ROUGHNESS = 0.55;
const FABRIC_ROUGHNESS = 0.85;

/**
 * Personagem humano estilizado com proporções naturais.
 * A origem fica nos pés (y = 0); rostos olham para +Z.
 */
export default function HumanCharacter3D({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  skinTone = '#d9a066',
  hairColor = '#1b1f27',
  shirtColor = '#2e7bff',
  pantsColor = '#1e2e47',
  shoeColor = '#0a1322',
  accentColor = '#38bdf8',
  hairStyle = 'short',
  coat = false,
  coatColor = '#0e1a2e',
  badge = false,
  headset = false,
  glasses = false,
  carryCase = false,
  animated = true,
}) {
  const bobRef = useRef(null);

  useFrame((state) => {
    if (!animated || !bobRef.current) return;

    bobRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.7) * 0.004;
  });

  const skinMaterial = (
    <meshStandardMaterial color={skinTone} roughness={SKIN_ROUGHNESS} metalness={0.02} />
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group ref={bobRef}>
        {/* Calçados e pernas */}
        {[-1, 1].map((side) => (
          <group key={`leg-${side}`} position={[side * 0.07, 0, 0]}>
            <mesh position={[0, 0.035, 0.03]} castShadow>
              <boxGeometry args={[0.1, 0.07, 0.19]} />
              <meshStandardMaterial color={shoeColor} roughness={0.5} metalness={0.1} />
            </mesh>
            <mesh position={[0, 0.18, 0]} castShadow>
              <boxGeometry args={[0.085, 0.24, 0.09]} />
              <meshStandardMaterial color={pantsColor} roughness={FABRIC_ROUGHNESS} />
            </mesh>
            <mesh position={[0, 0.4, 0]} castShadow>
              <boxGeometry args={[0.1, 0.24, 0.1]} />
              <meshStandardMaterial color={pantsColor} roughness={FABRIC_ROUGHNESS} />
            </mesh>
          </group>
        ))}

        {/* Quadril e tronco */}
        <mesh position={[0, 0.54, 0]} castShadow>
          <boxGeometry args={[0.24, 0.12, 0.14]} />
          <meshStandardMaterial color={pantsColor} roughness={FABRIC_ROUGHNESS} />
        </mesh>
        <mesh position={[0, 0.77, 0]} castShadow>
          <boxGeometry args={[0.28, 0.34, 0.16]} />
          <meshStandardMaterial color={shirtColor} roughness={FABRIC_ROUGHNESS} />
        </mesh>

        {/* Gola */}
        {[-1, 1].map((side) => (
          <mesh
            key={`collar-${side}`}
            position={[side * 0.045, 0.93, 0.075]}
            rotation={[0.2, 0, side * 0.35]}
          >
            <boxGeometry args={[0.08, 0.04, 0.02]} />
            <meshStandardMaterial color={accentColor} roughness={FABRIC_ROUGHNESS} />
          </mesh>
        ))}

        {/* Jaleco do técnico */}
        {coat && (
          <>
            <mesh position={[0, 0.74, 0]} castShadow>
              <boxGeometry args={[0.33, 0.42, 0.19]} />
              <meshStandardMaterial color={coatColor} roughness={FABRIC_ROUGHNESS} />
            </mesh>
            {[-1, 1].map((side) => (
              <mesh
                key={`lapel-${side}`}
                position={[side * 0.07, 0.82, 0.1]}
                rotation={[0, 0, side * 0.4]}
              >
                <boxGeometry args={[0.07, 0.18, 0.015]} />
                <meshStandardMaterial color="#16233a" roughness={FABRIC_ROUGHNESS} />
              </mesh>
            ))}
          </>
        )}

        {badge && (
          <mesh position={[0.09, 0.83, 0.105]}>
            <boxGeometry args={[0.05, 0.035, 0.008]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={0.4}
              toneMapped={false}
            />
          </mesh>
        )}

        {/* Braços articulados */}
        {[-1, 1].map((side) => (
          <group key={`arm-${side}`} position={[side * 0.175, 0.88, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.05, 10, 8]} />
              <meshStandardMaterial color={shirtColor} roughness={FABRIC_ROUGHNESS} />
            </mesh>
            <mesh
              position={[side * 0.01, -0.1, 0]}
              rotation={[0, 0, side * 0.08]}
              castShadow
            >
              <boxGeometry args={[0.07, 0.2, 0.08]} />
              <meshStandardMaterial
                color={coat ? coatColor : shirtColor}
                roughness={FABRIC_ROUGHNESS}
              />
            </mesh>
            <mesh position={[side * 0.02, -0.21, 0]} castShadow>
              <sphereGeometry args={[0.035, 10, 8]} />
              {skinMaterial}
            </mesh>
            <mesh position={[side * 0.025, -0.31, 0.01]} castShadow>
              <boxGeometry args={[0.06, 0.18, 0.07]} />
              <meshStandardMaterial color={skinTone} roughness={SKIN_ROUGHNESS} />
            </mesh>
            <mesh position={[side * 0.03, -0.42, 0.02]} castShadow>
              <sphereGeometry args={[0.032, 10, 8]} />
              {skinMaterial}
            </mesh>
          </group>
        ))}

        {/* Pescoço e cabeça */}
        <mesh position={[0, 0.97, 0]}>
          <cylinderGeometry args={[0.038, 0.045, 0.07, 10]} />
          {skinMaterial}
        </mesh>
        <mesh position={[0, 1.08, 0]} castShadow>
          <sphereGeometry args={[0.1, 18, 14]} />
          <meshStandardMaterial color={skinTone} roughness={SKIN_ROUGHNESS} />
        </mesh>
        <mesh position={[0, 1.05, 0.04]} scale={[0.92, 0.9, 0.95]}>
          <sphereGeometry args={[0.095, 16, 12]} />
          {skinMaterial}
        </mesh>

        {/* Cabelo */}
        <group>
          <mesh position={[0, 1.16, -0.01]}>
            <sphereGeometry args={[0.106, 14, 10, 0, Math.PI * 2, 0, Math.PI / 1.9]} />
            <meshStandardMaterial color={hairColor} roughness={0.75} />
          </mesh>
          {hairStyle === 'bun' && (
            <mesh position={[0, 1.18, -0.09]}>
              <sphereGeometry args={[0.045, 10, 8]} />
              <meshStandardMaterial color={hairColor} roughness={0.75} />
            </mesh>
          )}
          {hairStyle === 'long' && (
            <mesh position={[0, 1.0, -0.075]}>
              <boxGeometry args={[0.16, 0.28, 0.05]} />
              <meshStandardMaterial color={hairColor} roughness={0.75} />
            </mesh>
          )}
        </group>

        {/* Rosto */}
        {[-1, 1].map((side) => (
          <group key={`eye-${side}`} position={[side * 0.038, 1.1, 0.085]}>
            <mesh>
              <sphereGeometry args={[0.016, 10, 8]} />
              <meshStandardMaterial color="#e8eef9" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.013]}>
              <sphereGeometry args={[0.008, 8, 6]} />
              <meshStandardMaterial color="#1b2432" roughness={0.3} />
            </mesh>
          </group>
        ))}
        {[-1, 1].map((side) => (
          <mesh
            key={`brow-${side}`}
            position={[side * 0.04, 1.13, 0.095]}
            rotation={[0, 0, side * 0.12]}
          >
            <boxGeometry args={[0.034, 0.007, 0.008]} />
            <meshStandardMaterial color={hairColor} roughness={0.8} />
          </mesh>
        ))}
        <mesh position={[0, 1.075, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.012, 0.03, 6]} />
          {skinMaterial}
        </mesh>
        <mesh position={[0, 1.04, 0.096]}>
          <boxGeometry args={[0.03, 0.006, 0.005]} />
          <meshStandardMaterial color="#8a4b4b" roughness={0.6} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={`ear-${side}`} position={[side * 0.098, 1.08, 0]}>
            <sphereGeometry args={[0.02, 8, 6]} />
            {skinMaterial}
          </mesh>
        ))}

        {/* Óculos de bancada */}
        {glasses &&
          [-1, 1].map((side) => (
            <mesh key={`glass-${side}`} position={[side * 0.038, 1.1, 0.1]}>
              <torusGeometry args={[0.02, 0.003, 4, 14]} />
              <meshStandardMaterial color="#c7cfda" metalness={0.8} roughness={0.25} />
            </mesh>
          ))}
        {glasses && (
          <mesh position={[0, 1.1, 0.1]}>
            <boxGeometry args={[0.036, 0.004, 0.004]} />
            <meshStandardMaterial color="#c7cfda" metalness={0.8} roughness={0.25} />
          </mesh>
        )}

        {/* Headset */}
        {headset && (
          <>
            <mesh position={[0, 1.17, 0]} rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[0.105, 0.007, 4, 18, Math.PI]} />
              <meshStandardMaterial color="#1b2432" roughness={0.5} />
            </mesh>
            {[-1, 1].map((side) => (
              <mesh key={`cup-${side}`} position={[side * 0.1, 1.1, 0]}>
                <cylinderGeometry args={[0.024, 0.024, 0.014, 10]} />
                <meshStandardMaterial color="#0a1322" roughness={0.45} />
              </mesh>
            ))}
            <mesh position={[0.08, 1.03, 0.05]} rotation={[0, 0, -0.6]}>
              <boxGeometry args={[0.012, 0.08, 0.012]} />
              <meshStandardMaterial color="#1b2432" roughness={0.5} />
            </mesh>
          </>
        )}

        {/* Maleta de transporte */}
        {carryCase && (
          <group position={[0.24, 0.42, 0.04]}>
            <mesh castShadow>
              <boxGeometry args={[0.17, 0.11, 0.07]} />
              <meshStandardMaterial color="#0e1a2e" roughness={0.6} metalness={0.15} />
            </mesh>
            <mesh position={[0, 0.07, 0]}>
              <torusGeometry args={[0.03, 0.007, 4, 10, Math.PI]} />
              <meshStandardMaterial color="#1b2432" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.01, 0.036]}>
              <boxGeometry args={[0.06, 0.02, 0.004]} />
              <meshStandardMaterial color="#2e7bff" roughness={0.5} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}
