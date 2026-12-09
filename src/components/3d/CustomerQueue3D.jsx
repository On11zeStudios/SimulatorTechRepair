import { useRef } from 'react';

import { useFrame } from '@react-three/fiber';

import { useGameStore } from '@/store';

const QUEUE_ORIGIN = [-2.9, 0, 3.25];
const QUEUE_STEP_X = 0.62;
const DOOR_POSITION = [3.0, 0, 3.85];
const ENTRY_DURATION = 1.8;
const AVATAR_SCALE = 1.25;

const SHIRT_COLORS = ['#2e7bff', '#2ed47a', '#f5a524', '#ff5a5f', '#a78bfa', '#38bdf8', '#e8eef9'];
const HAIR_COLORS = ['#1b1f27', '#3b2a20', '#6b4a2f', '#8a8f98', '#c9a36a'];
const SKIN_TONES = ['#f2c6a5', '#d9a066', '#b97a4e', '#8d5524', '#e8b98f'];

const hashCode = (value) =>
  [...value].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7);

function CustomerAvatar({ order, index }) {
  const groupRef = useRef(null);
  const progressRef = useRef(0);
  const elapsedRef = useRef(0);

  const hash = hashCode(`${order.id}-${order.customerName}`);
  const shirtColor = SHIRT_COLORS[hash % SHIRT_COLORS.length];
  const hairColor = HAIR_COLORS[(hash >> 3) % HAIR_COLORS.length];
  const skinTone = SKIN_TONES[(hash >> 6) % SKIN_TONES.length];
  const heightScale = 0.94 + ((hash >> 9) % 12) / 100;

  const targetX = QUEUE_ORIGIN[0] + index * QUEUE_STEP_X;
  const targetZ = QUEUE_ORIGIN[2];

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    elapsedRef.current += delta;
    progressRef.current = Math.min(progressRef.current + delta / ENTRY_DURATION, 1);

    // ease-out cubic na caminhada da porta até a fila
    const eased = 1 - (1 - progressRef.current) ** 3;

    group.position.x = DOOR_POSITION[0] + (targetX - DOOR_POSITION[0]) * eased;
    group.position.z = DOOR_POSITION[2] + (targetZ - DOOR_POSITION[2]) * eased;
    group.position.y = Math.sin(elapsedRef.current * 2.2 + index) * 0.006;
  });

  return (
    <group
      ref={groupRef}
      position={DOOR_POSITION}
      rotation={[0, Math.PI, 0]}
      scale={heightScale * AVATAR_SCALE}
    >
      {/* Pernas e sapatos */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.06, 0, 0]}>
          <mesh position={[0, 0.225, 0]} castShadow>
            <boxGeometry args={[0.09, 0.45, 0.12]} />
            <meshStandardMaterial color="#1e2e47" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.03, 0.03]} castShadow>
            <boxGeometry args={[0.1, 0.06, 0.16]} />
            <meshStandardMaterial color="#0a1322" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Torso */}
      <mesh position={[0, 0.675, 0]} castShadow>
        <boxGeometry args={[0.3, 0.45, 0.18]} />
        <meshStandardMaterial color={shirtColor} roughness={0.75} />
      </mesh>

      {/* Braços */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.185, 0.68, 0]} castShadow>
          <boxGeometry args={[0.07, 0.4, 0.09]} />
          <meshStandardMaterial color={shirtColor} roughness={0.75} />
        </mesh>
      ))}

      {/* Pescoço, cabeça e cabelo */}
      <mesh position={[0, 0.92, 0]}>
        <boxGeometry args={[0.08, 0.06, 0.08]} />
        <meshStandardMaterial color={skinTone} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.05, 0]} castShadow>
        <sphereGeometry args={[0.115, 12, 10]} />
        <meshStandardMaterial color={skinTone} roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.09, -0.01]}>
        <sphereGeometry args={[0.118, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={hairColor} roughness={0.8} />
      </mesh>
    </group>
  );
}

export default function CustomerQueue3D() {
  const availableOrders = useGameStore((state) => state.orders.availableOrders);

  return (
    <group name="customerQueue">
      {availableOrders.map((order, index) => (
        <CustomerAvatar key={order.id} order={order} index={index} />
      ))}
    </group>
  );
}
