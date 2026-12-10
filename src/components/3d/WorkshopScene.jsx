import { OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';

import { isSmartphone } from '@/models/devices';
import { useGameStore } from '@/store';

import CameraRig from './CameraRig';
import CustomerQueue3D from './CustomerQueue3D';
import PartHoverLabel from './PartHoverLabel';
import PcTower from './PcTower';
import SmartphoneDevice from './SmartphoneDevice';
import TechnicianAvatar3D from './TechnicianAvatar3D';
import Workbench from './Workbench';
import WorkshopRoom from './WorkshopRoom';

export default function WorkshopScene() {
  const isPhoneJob = useGameStore((state) =>
    isSmartphone(state.bench.device),
  );

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [2, 1.7, 2.6], fov: 42, near: 0.1, far: 60 }}
    >
      <color attach="background" args={['#070d17']} />
      <fog attach="fog" args={['#070d17', 14, 30]} />

      {/* Luz principal com sombras + preenchimento frio */}
      <ambientLight intensity={0.9} />
      <hemisphereLight args={['#8fb4ff', '#0a0f18', 0.4]} />
      <directionalLight
        castShadow
        position={[3.5, 5, 2.5]}
        intensity={2.4}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
      />

      {/* Cenário completo da oficina */}
      <WorkshopRoom />

      {/* Bancada de precisão: PC ou celular conforme a ordem ativa */}
      <Workbench />
      {isPhoneJob ? (
        <SmartphoneDevice position={[0.2, 0.9, 0.16]} />
      ) : (
        <PcTower position={[-0.45, 0.9, 0.05]} />
      )}

      {/* Clientes aguardando na recepção */}
      <CustomerQueue3D />

      {/* Avatar do jogador */}
      <TechnicianAvatar3D />

      {/* Tooltip 3D do alvo em hover */}
      <PartHoverLabel />

      {/* Transição suave entre as visões */}
      <CameraRig />

      {/* Limites amplos o bastante para os dois modos; os presets guiam a câmera */}
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        target={[0, 1, 0]}
        enablePan={false}
        minDistance={1.6}
        maxDistance={13}
        minPolarAngle={0.3}
        maxPolarAngle={1.45}
        minAzimuthAngle={-2.75}
        maxAzimuthAngle={2.75}
      />
    </Canvas>
  );
}
