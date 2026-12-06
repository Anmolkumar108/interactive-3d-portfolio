import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * Reusable stylized architectural indoor potted plant with subtle breeze sway.
 */
function IndoorPlant({ position, scale = 1 }) {
  const foliageRef = useRef(null);
  const leaves = useMemo(
    () => [
      { rotY: 0, tilt: 0.45, h: 0.48, len: 0.28 },
      { rotY: 0.9, tilt: 0.55, h: 0.42, len: 0.26 },
      { rotY: 1.8, tilt: 0.42, h: 0.52, len: 0.3 },
      { rotY: 2.7, tilt: 0.6, h: 0.38, len: 0.25 },
      { rotY: 3.6, tilt: 0.48, h: 0.46, len: 0.28 },
      { rotY: 4.5, tilt: 0.58, h: 0.4, len: 0.24 },
      { rotY: 5.4, tilt: 0.36, h: 0.54, len: 0.27 },
      { rotY: 2.2, tilt: 0.22, h: 0.6, len: 0.24 },
    ],
    []
  );

  useFrame(({ clock }) => {
    if (!foliageRef.current) return;
    const t = clock.getElapsedTime();
    foliageRef.current.rotation.z = Math.sin(t * 0.9 + position[0]) * 0.025;
  });

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.19, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.19, 0.145, 0.38, 20]} />
        <meshStandardMaterial color="#141b2d" roughness={0.68} metalness={0.12} />
      </mesh>
      <mesh position={[0, 0.375, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.188, 0.008, 8, 24]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.28} metalness={0.85} />
      </mesh>
      <mesh position={[0, 0.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.175, 18]} />
        <meshStandardMaterial color="#1f1610" roughness={0.95} />
      </mesh>

      <group ref={foliageRef}>
        {leaves.map((leaf, idx) => (
          <group key={idx} position={[0, 0.35, 0]} rotation={[0, leaf.rotY, 0]}>
            <mesh
              position={[0, leaf.h / 2, 0.05]}
              rotation={[leaf.tilt * 0.45, 0, 0]}
              castShadow
            >
              <cylinderGeometry args={[0.006, 0.009, leaf.h, 8]} />
              <meshStandardMaterial color="#166534" roughness={0.65} />
            </mesh>
            <mesh
              position={[0, leaf.h * 0.92, leaf.h * 0.25]}
              rotation={[leaf.tilt, 0, 0]}
              scale={[0.55, 0.12, 1]}
              castShadow
            >
              <sphereGeometry args={[leaf.len * 0.45, 12, 10]} />
              <meshStandardMaterial color="#15803d" roughness={0.52} metalness={0.05} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/**
 * Luxury side table with glowing glass orb & hardcover books
 * positioned cleanly below the Right Wall holographic project monitors.
 */
function SideTable({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.32, 0.32, 0.022, 28]} />
        <meshPhysicalMaterial
          color="#0f172a"
          roughness={0.14}
          metalness={0.2}
          transparent
          opacity={0.78}
        />
      </mesh>
      <mesh position={[0, 0.52, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.322, 0.01, 10, 32]} />
        <meshStandardMaterial color="#334155" roughness={0.32} metalness={0.82} />
      </mesh>

      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, idx) => (
        <group key={idx} rotation={[0, angle, 0]}>
          <mesh position={[0.18, 0.26, 0]} rotation={[0, 0, -0.14]} castShadow>
            <cylinderGeometry args={[0.012, 0.01, 0.53, 12]} />
            <meshStandardMaterial color="#111827" roughness={0.35} metalness={0.8} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.18, 0.008, 8, 24]} />
        <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.8} />
      </mesh>

      {/* Glowing Glass Orb Tech Sculpture */}
      <group position={[-0.08, 0.62, -0.05]}>
        <mesh position={[0, -0.078, 0]} castShadow>
          <cylinderGeometry args={[0.048, 0.055, 0.02, 18]} />
          <meshStandardMaterial color="#0b101b" roughness={0.35} metalness={0.8} />
        </mesh>
        <mesh castShadow>
          <sphereGeometry args={[0.068, 22, 18]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#00d4ff"
            emissiveIntensity={1.25}
            roughness={0.12}
            metalness={0.25}
          />
        </mesh>
        <mesh rotation={[0.6, 0.4, 0]}>
          <torusGeometry args={[0.092, 0.004, 8, 28]} />
          <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={1.8} />
        </mesh>
      </group>

      {/* Stacked Hardcover Books */}
      <mesh position={[0.11, 0.545, 0.06]} rotation={[0, 0.35, 0]} castShadow>
        <boxGeometry args={[0.17, 0.026, 0.23]} />
        <meshStandardMaterial color="#1e293b" roughness={0.65} />
      </mesh>
      <mesh position={[0.1, 0.57, 0.05]} rotation={[0, 0.15, 0]} castShadow>
        <boxGeometry args={[0.15, 0.022, 0.21]} />
        <meshStandardMaterial color="#312e81" roughness={0.65} />
      </mesh>
    </group>
  );
}

/**
 * Studio decorative objects:
 * - Two indoor plants in architectural ceramic planters (clear of shelves & zones)
 * - Luxury smoked-glass side table beneath the Right Wall gallery
 */
export default function StudioDecor() {
  return (
    <group name="studio-decor">
      {/* Back-Left Corner Indoor Plant */}
      <IndoorPlant position={[-2.62, 0, -2.62]} scale={1.1} />

      {/* Front-Left Corner Indoor Plant */}
      <IndoorPlant position={[-2.58, 0, 2.66]} scale={0.98} />

      {/* Right-Side Luxury Side Table */}
      <SideTable position={[2.55, 0, 0.05]} />
    </group>
  );
}
