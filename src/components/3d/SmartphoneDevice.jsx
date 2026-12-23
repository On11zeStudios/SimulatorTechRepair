import { useRef } from 'react';

import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';

import { useHoverHighlight } from '@/hooks/useHoverHighlight';
import { useGameStore } from '@/store';
import { playInstallSound, playScrewSound } from '@/utils/soundEffects';

import DustLayer from './DustLayer';
import InteractiveMesh from './InteractiveMesh';
import BatteryMesh from './smartphone/BatteryMesh';
import ChargingBoardMesh from './smartphone/ChargingBoardMesh';
import LogicBoardMesh from './smartphone/LogicBoardMesh';
import ScreenAssemblyMesh from './smartphone/ScreenAssemblyMesh';

const PHONE_WIDTH = 0.17;
const PHONE_DEPTH = 0.085;
const BACK_COVER_THICKNESS = 0.0015;
const PHONE_THICKNESS = 0.0115;
const MID_FRAME_Y = 0.0075;
const SCREEN_Y = 0.0095;
const CORNER_RADIUS = 0.006;

// Ampliação de leitura: o celular real seria pequeno demais para a câmera da bancada.
const PHONE_SCALE = 2.2;
const WORK_MAT_WIDTH = 0.9;
const WORK_MAT_DEPTH = 0.5;
const FLIP_SPEED = 3.5;

const PHONE_DUST_PATCHES = [
  {
    position: [0.03, 0.0016, -0.01],
    rotation: [-Math.PI / 2, 0, 0],
    size: [0.08, 0.05],
  },
  {
    position: [-0.04, 0.0016, 0.02],
    rotation: [-Math.PI / 2, 0, 0],
    size: [0.06, 0.035],
  },
];

const PHONE_DUST_FLAKES = [
  [0.05, 0.0018, 0.02],
  [-0.02, 0.0018, -0.02],
  [0.01, 0.0018, 0.03],
];

const SPEAKER_HOLES = [-0.026, -0.02, -0.014, -0.008, -0.002, 0.004];

function CameraIsland({ outerSign }) {
  return (
    <group
      position={[
        0.022,
        outerSign * (BACK_COVER_THICKNESS / 2 + 0.0008),
        -PHONE_DEPTH / 2 + 0.01,
      ]}
    >
      <mesh castShadow>
        <boxGeometry args={[0.05, 0.0016, 0.012]} />
        <meshStandardMaterial color="#1b1f27" roughness={0.3} metalness={0.6} />
      </mesh>
      {[-0.013, 0.013].map((lensX) => (
        <mesh key={lensX} position={[lensX, outerSign * 0.0012, 0]}>
          <cylinderGeometry args={[0.0055, 0.0055, 0.0012, 16]} />
          <meshStandardMaterial color="#050a12" metalness={1} roughness={0.05} />
        </mesh>
      ))}
      {[-0.013, 0.013].map((lensX) => (
        <mesh
          key={`ring-${lensX}`}
          position={[lensX, outerSign * 0.0018, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.004, 0.0052, 16]} />
          <meshStandardMaterial
            color="#2e7bff"
            emissive="#2e7bff"
            emissiveIntensity={0.5}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function BackCoverMesh({ detached = false, onPress }) {
  const outerSign = detached ? 1 : -1;
  const { meshRef, hoverProps } = useHoverHighlight({
    label: 'Tampa Traseira',
    status: detached ? 'Clique para recolocar' : 'Clique para remover',
    hoverOffset: 0.02,
  });

  return (
    <group position={[0, detached ? 0.00075 : BACK_COVER_THICKNESS / 2, 0]}>
      <RoundedBox
        ref={meshRef}
        name={detached ? 'backCoverDetached' : 'backCover'}
        args={[PHONE_WIDTH, BACK_COVER_THICKNESS, PHONE_DEPTH]}
        radius={CORNER_RADIUS}
        smoothness={3}
        castShadow
        {...hoverProps}
        onClick={(event) => {
          event.stopPropagation();
          onPress();
        }}
      >
        <meshStandardMaterial
          color={detached ? '#2b3a52' : '#1b2432'}
          roughness={0.3}
          metalness={0.65}
        />
        {detached && <CameraIsland outerSign={outerSign} />}
      </RoundedBox>
    </group>
  );
}

function Screw({ screw, position, onPress }) {
  if (screw.removed) return null;

  return (
    <InteractiveMesh
      name={`phone-screw-${screw.id}`}
      label="Parafuso Pentalobe"
      status="Clique para soltar"
      hoverOffset={0.02}
      position={position}
      castShadow
      onPress={() => onPress(screw.id)}
    >
      <cylinderGeometry args={[0.006, 0.006, 0.003, 8]} />
      <meshStandardMaterial color="#8a97ab" roughness={0.35} metalness={0.85} />

      <mesh position={[0, 0.0016, 0]}>
        <cylinderGeometry args={[0.002, 0.002, 0.0008, 5]} />
        <meshStandardMaterial color="#050a12" roughness={0.5} />
      </mesh>
    </InteractiveMesh>
  );
}

/**
 * Celular deitado na bancada, com frente/verso alternáveis e picking por mesh.
 * A origem do grupo fica na superfície do tapete (y = 0).
 */
export default function SmartphoneDevice({ position = [0, 0, 0] }) {
  // 3. Estados
  const device = useGameStore((state) => state.bench.device);
  const phoneFlipped = useGameStore((state) => state.bench.phoneFlipped);
  const markScrewRemoved = useGameStore((state) => state.markScrewRemoved);
  const toggleScreen = useGameStore((state) => state.toggleScreen);
  const toggleBackCover = useGameStore((state) => state.toggleBackCover);
  const removePart = useGameStore((state) => state.removePart);

  const flipRef = useRef(null);
  const flipProgress = useRef(0);

  const screenRemoved = device?.screenRemoved ?? false;
  const backCoverRemoved = device?.backCoverRemoved ?? false;
  const screws = device?.screws ?? [];
  const dust = device?.dust ?? 0;
  const faults = device?.faults ?? [];
  const screenPart = device?.slots?.screen ?? null;
  const batteryPart = device?.slots?.battery ?? null;
  const chargingPortPart = device?.slots?.chargingPort ?? null;

  const { meshRef: logicRef, hoverProps: logicHoverProps } = useHoverHighlight({
    label: 'Estrutura do Celular',
    status: 'Chassi de alumínio',
    hoverOffset: 0.02,
  });

  // Animação do giro sem re-render por frame.
  useFrame((_, delta) => {
    const group = flipRef.current;
    if (!group) return;

    const target = phoneFlipped ? 1 : 0;
    const step = FLIP_SPEED * delta;
    const difference = target - flipProgress.current;

    if (Math.abs(difference) > 0.0001) {
      flipProgress.current +=
        Math.sign(difference) * Math.min(Math.abs(difference), step);
    }

    const progress = flipProgress.current;
    group.rotation.x = Math.PI * progress;
    group.position.y = progress * PHONE_THICKNESS + Math.sin(progress * Math.PI) * 0.02;
  });

  // 5. Handlers
  const handleScrewPress = (screwId) => {
    const result = markScrewRemoved(screwId);
    if (result.ok) playScrewSound();
  };

  const handleFramePress = () => {
    if (backCoverRemoved) {
      toggleBackCover();
      return;
    }

    if (screenRemoved) {
      toggleScreen();
      return;
    }

    if (phoneFlipped) {
      toggleBackCover();
    } else {
      toggleScreen();
    }
  };

  const handleScreenPress = () => {
    const result = toggleScreen();
    if (result.ok) playInstallSound();
  };

  const handleBackCoverPress = () => {
    const result = toggleBackCover();
    if (result.ok) playInstallSound();
  };

  const handlePartPress = (slot) => {
    const result = removePart(slot);
    if (result.ok) playInstallSound();
  };

  const screwY = phoneFlipped ? PHONE_THICKNESS + 0.0025 : PHONE_THICKNESS - 0.0005;
  const screwZ = phoneFlipped ? -(PHONE_DEPTH / 2 - 0.006) : PHONE_DEPTH / 2 - 0.006;

  return (
    <group position={position}>
      {/* Tapete antiestático */}
      <mesh name="phoneWorkMat" position={[0, 0.003, 0]} receiveShadow>
        <boxGeometry args={[WORK_MAT_WIDTH, 0.006, WORK_MAT_DEPTH]} />
        <meshStandardMaterial color="#0a1322" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.0065, WORK_MAT_DEPTH / 2 - 0.02]}>
        <boxGeometry args={[WORK_MAT_WIDTH - 0.04, 0.001, 0.006]} />
        <meshStandardMaterial color="#2e7bff" roughness={0.6} />
      </mesh>

      {/* Bandeja de parafusos */}
      <group position={[0.32, 0.0065, 0.16]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.04, 20]} />
          <meshStandardMaterial color="#0e1728" roughness={0.9} />
        </mesh>
        {[-0.014, 0, 0.014].map((offset) => (
          <mesh
            key={offset}
            position={[offset, 0.003, offset * 0.4]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.003, 0.003, 0.005, 8]} />
            <meshStandardMaterial color="#8a97ab" metalness={0.85} roughness={0.3} />
          </mesh>
        ))}
      </group>

      <group position={[0, 0.006, 0]} rotation={[0, -0.25, 0]} scale={PHONE_SCALE}>
        {/* Tampa traseira removida, apoiada no tapete */}
        {backCoverRemoved && (
          <group position={[0.11, 0, 0]}>
            <BackCoverMesh detached onPress={handleBackCoverPress} />
          </group>
        )}

        {/* Parafusos: sempre no lado voltado para cima */}
        {!screenRemoved &&
          !backCoverRemoved &&
          screws.map((screw, index) => (
            <Screw
              key={screw.id}
              screw={screw}
              position={[
                (index === 0 ? -1 : 1) * (PHONE_WIDTH / 2 - 0.03),
                screwY,
                screwZ,
              ]}
              onPress={handleScrewPress}
            />
          ))}

        <group ref={flipRef}>
          {/* Tampa traseira presa */}
          {!backCoverRemoved && <BackCoverMesh onPress={handleBackCoverPress} />}

          {/* Interior, exposto pela tampa traseira */}
          <DustLayer
            dust={dust}
            patches={PHONE_DUST_PATCHES}
            flakes={PHONE_DUST_FLAKES}
          />
          <LogicBoardMesh position={[0, 0.0025, -0.028]} onPress={handleFramePress} />
          <BatteryMesh
            position={[-0.03, 0.0035, 0.008]}
            part={batteryPart}
            onPress={() => handlePartPress('battery')}
          />
          <ChargingBoardMesh
            position={[0, 0.0025, 0.03]}
            part={chargingPortPart}
            onPress={() => handlePartPress('chargingPort')}
          />

          {/* Estrutura intermediária */}
          <mesh
            ref={logicRef}
            name="phoneMidFrame"
            position={[0, MID_FRAME_Y, 0]}
            receiveShadow
            {...logicHoverProps}
            onClick={(event) => {
              event.stopPropagation();
              handleFramePress();
            }}
          >
            <boxGeometry args={[PHONE_WIDTH, 0.001, PHONE_DEPTH]} />
            <meshStandardMaterial color="#1b2432" roughness={0.45} metalness={0.6} />
          </mesh>

          {/* Bordas laterais */}
          {[-1, 1].map((side) => (
            <mesh
              key={`side-${side}`}
              position={[side * (PHONE_WIDTH / 2 - 0.002), PHONE_THICKNESS / 2, 0]}
              castShadow
            >
              <boxGeometry args={[0.004, PHONE_THICKNESS, PHONE_DEPTH]} />
              <meshStandardMaterial color="#1b2432" roughness={0.4} metalness={0.75} />
            </mesh>
          ))}
          {[-1, 1].map((side) => (
            <mesh
              key={`edge-${side}`}
              position={[0, PHONE_THICKNESS / 2, side * (PHONE_DEPTH / 2 - 0.002)]}
              castShadow
            >
              <boxGeometry args={[PHONE_WIDTH, PHONE_THICKNESS, 0.004]} />
              <meshStandardMaterial color="#1b2432" roughness={0.4} metalness={0.75} />
            </mesh>
          ))}

          {/* Botões laterais */}
          <mesh
            position={[-PHONE_WIDTH / 2 - 0.001, PHONE_THICKNESS / 2, 0.012]}
            castShadow
          >
            <boxGeometry args={[0.002, 0.003, 0.016]} />
            <meshStandardMaterial color="#1b2432" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh
            position={[PHONE_WIDTH / 2 + 0.001, PHONE_THICKNESS / 2, -0.008]}
            castShadow
          >
            <boxGeometry args={[0.002, 0.003, 0.01]} />
            <meshStandardMaterial color="#1b2432" metalness={0.8} roughness={0.3} />
          </mesh>

          {/* Grade do alto-falante e porta USB-C na borda inferior */}
          {SPEAKER_HOLES.map((holeX) => (
            <mesh
              key={holeX}
              position={[holeX, PHONE_THICKNESS + 0.0002, PHONE_DEPTH / 2 - 0.003]}
            >
              <cylinderGeometry args={[0.0009, 0.0009, 0.0008, 6]} />
              <meshStandardMaterial color="#050a12" />
            </mesh>
          ))}
          <mesh position={[0, PHONE_THICKNESS / 2, PHONE_DEPTH / 2 + 0.0005]}>
            <boxGeometry args={[0.016, 0.0025, 0.0012]} />
            <meshStandardMaterial color="#050a12" metalness={0.6} roughness={0.4} />
          </mesh>

          {/* Tela frontal */}
          {!screenRemoved && !phoneFlipped && (
            <ScreenAssemblyMesh
              position={[0, SCREEN_Y, 0]}
              width={PHONE_WIDTH - 0.014}
              depth={PHONE_DEPTH - 0.014}
              cracked={faults.includes('cracked_screen')}
              onPress={handleScreenPress}
            />
          )}

          {/* Slot de tela vazio */}
          {screenRemoved && !screenPart && (
            <mesh position={[0, SCREEN_Y, 0]}>
              <boxGeometry args={[PHONE_WIDTH - 0.014, 0.002, PHONE_DEPTH - 0.014]} />
              <meshStandardMaterial
                color="#38bdf8"
                wireframe
                transparent
                opacity={0.35}
              />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
}
