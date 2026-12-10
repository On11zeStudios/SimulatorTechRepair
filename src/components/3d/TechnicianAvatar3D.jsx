import { useEffect, useRef } from 'react';

import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';

import { useGameStore } from '@/store';

import HumanCharacter3D from './HumanCharacter3D';

const BENCH_SPOT = { position: [0.72, 0, -0.62], rotation: -0.86 };
const RECEPTION_SPOT = { position: [-2.2, 0, 1.45], rotation: 0 };
const MOVE_SPEED = 2.4;

/** Avatar do jogador: trabalha na bancada ou atende na recepção. */
export default function TechnicianAvatar3D() {
  const cameraMode = useGameStore((state) => state.ui.cameraMode);
  const hasActiveOrder = useGameStore((state) =>
    Boolean(state.orders.activeOrder),
  );

  const groupRef = useRef(null);
  const targetPosition = useRef(new Vector3(...BENCH_SPOT.position));
  const targetRotation = useRef(BENCH_SPOT.rotation);

  const shouldWorkAtBench = hasActiveOrder || cameraMode === 'bench';

  useEffect(() => {
    const spot = shouldWorkAtBench ? BENCH_SPOT : RECEPTION_SPOT;

    targetPosition.current.set(...spot.position);
    targetRotation.current = spot.rotation;
  }, [shouldWorkAtBench]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const alpha = 1 - Math.exp(-MOVE_SPEED * delta);
    group.position.lerp(targetPosition.current, alpha);
    group.rotation.y += (targetRotation.current - group.rotation.y) * alpha;
  });

  return (
    <group
      ref={groupRef}
      position={BENCH_SPOT.position}
      name="technicianAvatar"
    >
      <HumanCharacter3D
        scale={1.55}
        skinTone="#e8b98f"
        hairColor="#1b1f27"
        shirtColor="#2e7bff"
        pantsColor="#1e2e47"
        accentColor="#2e7bff"
        coat
        coatColor="#0e1a2e"
        badge
        headset
        glasses
      />
    </group>
  );
}
