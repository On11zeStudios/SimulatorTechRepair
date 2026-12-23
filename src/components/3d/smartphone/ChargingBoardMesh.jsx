import InteractiveMesh from '../InteractiveMesh';
import { COPPER } from '../pc/materials';

const BOARD_SIZE = [0.07, 0.002, 0.014];

/** Sub-placa inferior com receptáculo USB-C, bobina e alto-falante. */
export default function ChargingBoardMesh({
  position = [0, 0, 0],
  part = null,
  onPress,
}) {
  return (
    <group position={position} name="phone-charging-board">
      <mesh castShadow>
        <boxGeometry args={BOARD_SIZE} />
        <meshStandardMaterial color="#0a1a16" roughness={0.7} metalness={0.2} />
      </mesh>

      {/* Bobina de indução / módulo inferior */}
      <mesh position={[0.024, 0.003, 0.001]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.008, 0.0025, 8, 20]} />
        <meshStandardMaterial {...COPPER} />
      </mesh>
      <mesh position={[0.024, 0.0025, 0.001]}>
        <cylinderGeometry args={[0.004, 0.004, 0.001, 12]} />
        <meshStandardMaterial color="#1b1f27" roughness={0.6} />
      </mesh>

      {/* Alto-falante */}
      <mesh position={[-0.026, 0.0025, 0.0]} castShadow>
        <boxGeometry args={[0.016, 0.003, 0.01]} />
        <meshStandardMaterial color="#1b1f27" roughness={0.8} />
      </mesh>
      {[-0.006, -0.003, 0.0, 0.003, 0.006].map((holeZ) => (
        <mesh
          key={holeZ}
          position={[-0.026, 0.0045, holeZ]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.0007, 0.0007, 0.001, 6]} />
          <meshStandardMaterial color="#050a12" />
        </mesh>
      ))}

      {/* Receptáculo USB-C */}
      <InteractiveMesh
        label="Conector USB-C"
        status={part ? 'Clique para remover' : 'Slot vazio'}
        hoverOffset={0.015}
        position={[0, 0.003, 0.006]}
        onPress={part ? onPress : undefined}
      >
        <boxGeometry args={[0.014, 0.0035, 0.008]} />
        <meshStandardMaterial
          color={part ? '#c7cfda' : '#0a1322'}
          metalness={0.9}
          roughness={0.25}
        />

        {[-0.004, 0, 0.004].map((pinX) => (
          <mesh key={pinX} position={[pinX, 0.001, -0.001]}>
            <boxGeometry args={[0.0012, 0.0006, 0.004]} />
            <meshStandardMaterial color="#d8b45a" metalness={0.95} roughness={0.2} />
          </mesh>
        ))}
      </InteractiveMesh>
    </group>
  );
}
