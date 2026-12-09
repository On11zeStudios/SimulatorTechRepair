import { useEffect, useRef } from 'react';

import { useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';

import { CAMERA_PRESETS } from '@/models/cameraPresets';
import { useGameStore } from '@/store';

const TRANSITION_SPEED = 3.2;
const POSITION_EPSILON = 0.02;

/**
 * Interpola posição e alvo da câmera em useFrame.
 * Nenhum estado React muda durante a transição: só refs e objetos Three.js.
 */
export default function CameraRig() {
  const cameraMode = useGameStore((state) => state.ui.cameraMode);
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls);

  const targetPosition = useRef(new Vector3());
  const targetLookAt = useRef(new Vector3());
  const isTransitioning = useRef(false);

  useEffect(() => {
    const preset = CAMERA_PRESETS[cameraMode] ?? CAMERA_PRESETS.bench;

    targetPosition.current.set(...preset.position);
    targetLookAt.current.set(...preset.target);
    isTransitioning.current = true;

    // Evita que o OrbitControls dispute com o lerp durante a transição.
    // oxlint-disable-next-line react/immutability -- controle imperativo do Three.js
    if (controls) controls.enabled = false;
  }, [cameraMode, controls]);

  useFrame((_, delta) => {
    if (!isTransitioning.current) return;

    const alpha = 1 - Math.exp(-TRANSITION_SPEED * delta);
    camera.position.lerp(targetPosition.current, alpha);

    if (controls) {
      controls.target.lerp(targetLookAt.current, alpha);
      camera.lookAt(controls.target);

      const arrived =
        camera.position.distanceTo(targetPosition.current) < POSITION_EPSILON &&
        controls.target.distanceTo(targetLookAt.current) < POSITION_EPSILON;

      if (arrived) {
        camera.position.copy(targetPosition.current);
        controls.target.copy(targetLookAt.current);
        // oxlint-disable-next-line react/immutability -- controle imperativo do Three.js
        controls.enabled = true;
        isTransitioning.current = false;
      }

      return;
    }

    camera.lookAt(targetLookAt.current);

    if (camera.position.distanceTo(targetPosition.current) < POSITION_EPSILON) {
      camera.position.copy(targetPosition.current);
      isTransitioning.current = false;
    }
  });

  return null;
}
