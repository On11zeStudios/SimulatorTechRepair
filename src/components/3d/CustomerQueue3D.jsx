import { useEffect, useRef, useState } from 'react';

import { useFrame } from '@react-three/fiber';

import { useGameStore } from '@/store';

import HumanCharacter3D from './HumanCharacter3D';

const QUEUE_ORIGIN = [-2.9, 0, 3.25];
const QUEUE_STEP_X = 0.62;
const DOOR_POSITION = [3.0, 0, 3.85];
const COUNTER_FRONT = [-2.2, 0, 2.95];
const COUNTER_CASE_POSITION = [-2.2, 1.02, 2.55];
const ENTRY_DURATION = 1.8;
const AVATAR_SCALE = 1.45;
const DEPART_WALK = 1.6;
const DEPART_WAIT = 0.7;
const DEPART_EXIT = 2.0;
const DEPART_TOTAL = DEPART_WALK + DEPART_WAIT + DEPART_EXIT;

const SHIRT_COLORS = ['#2e7bff', '#2ed47a', '#f5a524', '#ff5a5f', '#a78bfa', '#38bdf8', '#e8eef9'];
const HAIR_COLORS = ['#1b1f27', '#3b2a20', '#6b4a2f', '#8a8f98', '#c9a36a'];
const SKIN_TONES = ['#f2c6a5', '#d9a066', '#b97a4e', '#8d5524', '#e8b98f'];
const HAIR_STYLES = ['short', 'long', 'bun'];

const hashCode = (value) =>
  [...value].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7);

const queuePosition = (index) => [
  QUEUE_ORIGIN[0] + index * QUEUE_STEP_X,
  QUEUE_ORIGIN[1],
  QUEUE_ORIGIN[2],
];

const easeOutCubic = (progress) => 1 - (1 - progress) ** 3;

const characterPalette = (order) => {
  const hash = hashCode(`${order.id}-${order.customerName}`);

  return {
    skinTone: SKIN_TONES[hash % SKIN_TONES.length],
    hairColor: HAIR_COLORS[(hash >> 3) % HAIR_COLORS.length],
    shirtColor: SHIRT_COLORS[(hash >> 6) % SHIRT_COLORS.length],
    hairStyle: HAIR_STYLES[(hash >> 9) % HAIR_STYLES.length],
  };
};

function WaitingCustomer({ order, index }) {
  const groupRef = useRef(null);
  const progressRef = useRef(0);
  const elapsedRef = useRef(0);
  const palette = characterPalette(order);
  const [targetX, targetY, targetZ] = queuePosition(index);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    elapsedRef.current += delta;
    progressRef.current = Math.min(
      progressRef.current + delta / ENTRY_DURATION,
      1,
    );

    const eased = easeOutCubic(progressRef.current);
    group.position.x = DOOR_POSITION[0] + (targetX - DOOR_POSITION[0]) * eased;
    group.position.y = targetY;
    group.position.z = DOOR_POSITION[2] + (targetZ - DOOR_POSITION[2]) * eased;
    group.rotation.y = Math.PI + Math.sin(elapsedRef.current * 1.5) * 0.03;
  });

  return (
    <group ref={groupRef} position={DOOR_POSITION} rotation={[0, Math.PI, 0]}>
      <HumanCharacter3D
        scale={AVATAR_SCALE}
        {...palette}
        pantsColor="#1e2e47"
        carryCase
      />
    </group>
  );
}

function DepartingCustomer({ order, index, onDone }) {
  const groupRef = useRef(null);
  const elapsedRef = useRef(0);
  const hasFinished = useRef(false);
  const palette = characterPalette(order);
  const start = queuePosition(index);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    elapsedRef.current = Math.min(elapsedRef.current + delta, DEPART_TOTAL);
    const elapsed = elapsedRef.current;

    if (elapsed < DEPART_WALK) {
      const progress = easeOutCubic(elapsed / DEPART_WALK);
      group.position.x = start[0] + (COUNTER_FRONT[0] - start[0]) * progress;
      group.position.z = start[2] + (COUNTER_FRONT[2] - start[2]) * progress;
      group.rotation.y = Math.PI;
    } else if (elapsed < DEPART_WALK + DEPART_WAIT) {
      group.position.x = COUNTER_FRONT[0];
      group.position.z = COUNTER_FRONT[2];
      group.rotation.y = Math.PI;
    } else {
      const progress = (elapsed - DEPART_WALK - DEPART_WAIT) / DEPART_EXIT;
      group.position.x =
        COUNTER_FRONT[0] + (DOOR_POSITION[0] - COUNTER_FRONT[0]) * progress;
      group.position.z =
        COUNTER_FRONT[2] + (DOOR_POSITION[2] - COUNTER_FRONT[2]) * progress;
      group.rotation.y = Math.atan2(
        DOOR_POSITION[0] - COUNTER_FRONT[0],
        DOOR_POSITION[2] - COUNTER_FRONT[2],
      );
    }

    if (elapsed >= DEPART_TOTAL && !hasFinished.current) {
      hasFinished.current = true;
      onDone();
    }
  });

  return (
    <group ref={groupRef} position={start}>
      <HumanCharacter3D
        scale={AVATAR_SCALE}
        {...palette}
        pantsColor="#1e2e47"
      />
    </group>
  );
}

function CounterCase() {
  return (
    <group
      position={COUNTER_CASE_POSITION}
      rotation={[0, 0.25, 0]}
      name="counterCase"
    >
      <mesh castShadow>
        <boxGeometry args={[0.32, 0.17, 0.13]} />
        <meshStandardMaterial color="#0e1a2e" roughness={0.55} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.11, 0]}>
        <torusGeometry args={[0.06, 0.012, 4, 12, Math.PI]} />
        <meshStandardMaterial color="#1b2432" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.02, 0.067]}>
        <boxGeometry args={[0.11, 0.03, 0.004]} />
        <meshStandardMaterial
          color="#2e7bff"
          emissive="#2e7bff"
          emissiveIntensity={0.5}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function DeliveryFeedback({ onDone }) {
  const ringRef = useRef(null);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    const ring = ringRef.current;
    if (!ring) return;

    elapsedRef.current += delta;
    const progress = Math.min(elapsedRef.current / 1.4, 1);
    ring.scale.setScalar(1 + progress * 2.2);
    ring.material.opacity = 0.7 * (1 - progress);

    if (progress >= 1) onDone();
  });

  return (
    <group position={[-2.2, 1.06, 2.5]}>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.09, 0.12, 24]} />
        <meshBasicMaterial color="#2ed47a" transparent opacity={0.7} depthWrite={false} />
      </mesh>
      <mesh position={[0.02, 0.14, 0]} rotation={[0, 0, 0.7]}>
        <boxGeometry args={[0.14, 0.028, 0.028]} />
        <meshBasicMaterial color="#2ed47a" transparent opacity={0.85} />
      </mesh>
      <mesh position={[-0.05, 0.17, 0]} rotation={[0, 0, -0.8]}>
        <boxGeometry args={[0.09, 0.028, 0.028]} />
        <meshBasicMaterial color="#2ed47a" transparent opacity={0.85} />
      </mesh>
    </group>
  );
}

export default function CustomerQueue3D() {
  const availableOrders = useGameStore((state) => state.orders.availableOrders);
  const activeOrder = useGameStore((state) => state.orders.activeOrder);

  const [departing, setDeparting] = useState([]);
  const [deliveryFeedback, setDeliveryFeedback] = useState(0);
  const previousOrders = useRef(availableOrders);
  const previousActiveOrder = useRef(activeOrder);
  const departureCounter = useRef(0);

  useEffect(() => {
    const previous = previousOrders.current;
    const removed = previous.filter(
      (order) => !availableOrders.some((next) => next.id === order.id),
    );

    if (removed.length > 0) {
      departureCounter.current += 1;
      const batchKey = departureCounter.current;

      setDeparting((list) => [
        ...list,
        ...removed.map((order) => ({
          key: `${order.id}-${batchKey}`,
          order,
          index: previous.indexOf(order),
        })),
      ]);
    }

    previousOrders.current = availableOrders;
  }, [availableOrders]);

  useEffect(() => {
    if (previousActiveOrder.current && !activeOrder) {
      setDeliveryFeedback(Date.now());
    }

    previousActiveOrder.current = activeOrder;
  }, [activeOrder]);

  return (
    <group name="customerQueue">
      {availableOrders.map((order, index) => (
        <WaitingCustomer key={order.id} order={order} index={index} />
      ))}

      {departing.map((item) => (
        <DepartingCustomer
          key={item.key}
          order={item.order}
          index={item.index}
          onDone={() =>
            setDeparting((list) => list.filter((entry) => entry.key !== item.key))
          }
        />
      ))}

      {activeOrder && <CounterCase />}
      {deliveryFeedback > 0 && (
        <DeliveryFeedback
          key={deliveryFeedback}
          onDone={() => setDeliveryFeedback(0)}
        />
      )}
    </group>
  );
}
