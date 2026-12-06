import { useMemo } from 'react';
import { CHAIR_CONFIG } from '../data/roomConfig';
import InteractiveObject from './InteractiveObject';

/**
 * Premium black ergonomic gaming/developer chair:
 * Clickable inside the room to walk over and Sit at the Developer Workstation.
 */
export default function GamingChair({
  isInside = false,
  isSeated = false,
  hoveredId = null,
  onHover,
  onSitClick,
}) {
  const { position, rotationY } = CHAIR_CONFIG;

  const legAngles = useMemo(
    () => Array.from({ length: 5 }, (_, i) => (i * Math.PI * 2) / 5),
    []
  );

  return (
    <InteractiveObject
      id="chair-sit"
      label={isSeated ? 'Desk Seated (Click for Desktop)' : 'Sit at Developer Desk'}
      accent="cyan"
      enabled={isInside}
      hoveredId={hoveredId}
      onHover={onHover}
      onSelect={() => onSitClick?.()}
      tooltipPosition={[position[0], 1.42, position[2]]}
    >
      <group
        name="ergonomic-gaming-chair"
        position={position}
        rotation={[0, rotationY, 0]}
      >
      {/* 5-Star Wheelbase & Casters */}
      <group position={[0, 0.065, 0]}>
        {legAngles.map((angle, idx) => (
          <group key={idx} rotation={[0, angle, 0]}>
            {/* Wheelbase Arm */}
            <mesh position={[0, 0.02, 0.16]} rotation={[0.14, 0, 0]} castShadow>
              <boxGeometry args={[0.042, 0.026, 0.32]} />
              <meshStandardMaterial color="#1e293b" roughness={0.32} metalness={0.8} />
            </mesh>
            {/* Caster Wheel */}
            <mesh
              position={[0, -0.038, 0.3]}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
            >
              <cylinderGeometry args={[0.027, 0.027, 0.028, 14]} />
              <meshStandardMaterial color="#090d16" roughness={0.65} metalness={0.3} />
            </mesh>
          </group>
        ))}

        {/* Central Hub & Gas Lift Cylinder */}
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.038, 0.24, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.85} />
        </mesh>
      </group>

      {/* Seat & Backrest Assembly (at ergonomic seat height ~0.46m) */}
      <group position={[0, 0.45, 0]}>
        {/* Under-Seat Tilt Mechanism */}
        <mesh position={[0, -0.035, 0]} castShadow>
          <boxGeometry args={[0.24, 0.045, 0.26]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.78} />
        </mesh>

        {/* Main Seat Cushion */}
        <mesh position={[0, 0.02, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[0.48, 0.085, 0.48]} />
          <meshStandardMaterial color="#111827" roughness={0.72} metalness={0.08} />
        </mesh>

        {/* Seat Side Bolsters */}
        <mesh position={[-0.25, 0.045, 0.02]} rotation={[0, 0, 0.25]} castShadow>
          <boxGeometry args={[0.07, 0.08, 0.46]} />
          <meshStandardMaterial color="#161f33" roughness={0.68} metalness={0.1} />
        </mesh>
        <mesh position={[0.25, 0.045, 0.02]} rotation={[0, 0, -0.25]} castShadow>
          <boxGeometry args={[0.07, 0.08, 0.46]} />
          <meshStandardMaterial color="#161f33" roughness={0.68} metalness={0.1} />
        </mesh>

        {/* Adjustable Armrests */}
        {[-0.295, 0.295].map((armX, idx) => (
          <group key={idx} position={[armX, 0.11, 0.02]}>
            <mesh position={[0, -0.06, 0]} castShadow>
              <boxGeometry args={[0.032, 0.16, 0.045]} />
              <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.8} />
            </mesh>
            <mesh position={[0, 0.035, 0.02]} castShadow receiveShadow>
              <boxGeometry args={[0.075, 0.028, 0.26]} />
              <meshStandardMaterial color="#0f172a" roughness={0.6} metalness={0.15} />
            </mesh>
          </group>
        ))}

        {/* Backrest Spine & High-Back Cushion */}
        <group position={[0, 0.43, 0.23]} rotation={[0.08, 0, 0]}>
          {/* Spine Bracket */}
          <mesh position={[0, -0.34, 0.035]} castShadow>
            <boxGeometry args={[0.12, 0.26, 0.032]} />
            <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.8} />
          </mesh>

          {/* Main Backrest Cushion */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.46, 0.78, 0.085]} />
            <meshStandardMaterial color="#111827" roughness={0.72} metalness={0.08} />
          </mesh>

          {/* Upper Shoulder Wing Bolsters */}
          <mesh position={[-0.24, 0.12, -0.025]} rotation={[0, 0.22, 0.08]} castShadow>
            <boxGeometry args={[0.075, 0.48, 0.08]} />
            <meshStandardMaterial color="#161f33" roughness={0.68} metalness={0.1} />
          </mesh>
          <mesh position={[0.24, 0.12, -0.025]} rotation={[0, -0.22, -0.08]} castShadow>
            <boxGeometry args={[0.075, 0.48, 0.08]} />
            <meshStandardMaterial color="#161f33" roughness={0.68} metalness={0.1} />
          </mesh>

          {/* Subtle Cyan & Purple Stitched Accent Trim */}
          <mesh position={[-0.19, 0.04, -0.045]}>
            <boxGeometry args={[0.012, 0.62, 0.008]} />
            <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={0.9} />
          </mesh>
          <mesh position={[0.19, 0.04, -0.045]}>
            <boxGeometry args={[0.012, 0.62, 0.008]} />
            <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={0.9} />
          </mesh>

          {/* Ergonomic Lumbar Support Pillow */}
          <mesh position={[0, -0.18, -0.062]} castShadow>
            <boxGeometry args={[0.31, 0.16, 0.055]} />
            <meshStandardMaterial color="#182235" roughness={0.78} />
          </mesh>

          {/* Memory-Foam Headrest Pillow */}
          <mesh position={[0, 0.28, -0.062]} castShadow>
            <boxGeometry args={[0.25, 0.13, 0.055]} />
            <meshStandardMaterial color="#182235" roughness={0.78} />
          </mesh>
        </group>
      </group>
    </group>
    </InteractiveObject>
  );
}
