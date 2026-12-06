import { useEffect, useMemo } from 'react';
import { Stars } from '@react-three/drei';
import { ROOM_DIMENSIONS } from '../data/roomConfig';
import { createNeonPlaqueTexture } from './proceduralTextures';

/**
 * Simple, cinematic futuristic studio exterior placed outside the +Z entrance:
 * - Architectural front facade, cantilevered canopy & glowing FUTUREVERSE fascia sign
 * - Frosted sidelight windows flanking the entrance door
 * - Stepped slate porch, glowing pathway bollards & low architectural planters
 * - Soft twilight lighting and starfield
 */
export default function StudioEntrance({ isInside }) {
  const halfD = ROOM_DIMENSIONS.depth / 2;
  const wallOuterZ = halfD + ROOM_DIMENSIONS.wallThickness;

  const signTex = useMemo(
    () => createNeonPlaqueTexture('FUTUREVERSE', 'INTERACTIVE 3D DEVELOPER STUDIO'),
    []
  );

  useEffect(() => {
    return () => {
      signTex.dispose();
    };
  }, [signTex]);

  return (
    <group name="studio-entrance-exterior">
      {/* Subtle Starfield visible from outside */}
      {!isInside && (
        <Stars
          radius={26}
          depth={16}
          count={550}
          factor={2.2}
          saturation={0.15}
          fade
          speed={0.35}
        />
      )}

      {/* Exterior Twilight Ground & Stepped Porch Deck */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 7.6]} receiveShadow>
        <planeGeometry args={[28, 16]} />
        <meshStandardMaterial color="#070c16" roughness={0.92} metalness={0.05} />
      </mesh>

      {/* Main Architectural Porch Deck */}
      <mesh position={[0, -0.015, wallOuterZ + 1.55]} receiveShadow>
        <boxGeometry args={[7.2, 0.04, 3.2]} />
        <meshStandardMaterial color="#131b2d" roughness={0.58} metalness={0.2} />
      </mesh>

      {/* Illuminated Entry Walkway Slabs */}
      {[wallOuterZ + 3.6, wallOuterZ + 4.8].map((zPos, idx) => (
        <group key={idx} position={[0, -0.015, zPos]}>
          <mesh receiveShadow>
            <boxGeometry args={[2.5, 0.035, 1.0]} />
            <meshStandardMaterial color="#182238" roughness={0.55} metalness={0.22} />
          </mesh>
          <mesh position={[-1.26, 0, 0]}>
            <boxGeometry args={[0.025, 0.028, 0.92]} />
            <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={1.9} />
          </mesh>
          <mesh position={[1.26, 0, 0]}>
            <boxGeometry args={[0.025, 0.028, 0.92]} />
            <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={1.9} />
          </mesh>
        </group>
      ))}

      {/* Exterior Architectural Cladding Flanking the Entrance Wall */}
      <mesh position={[-2.2, 1.65, wallOuterZ + 0.06]} castShadow receiveShadow>
        <boxGeometry args={[2.35, 3.3, 0.12]} />
        <meshStandardMaterial color="#141c2f" roughness={0.62} metalness={0.25} />
      </mesh>
      <mesh position={[2.2, 1.65, wallOuterZ + 0.06]} castShadow receiveShadow>
        <boxGeometry args={[2.35, 3.3, 0.12]} />
        <meshStandardMaterial color="#141c2f" roughness={0.62} metalness={0.25} />
      </mesh>

      {/* Exterior Frosted Architectural Windows */}
      {[-2.2, 2.2].map((wx, idx) => (
        <group key={idx} position={[wx, 1.68, wallOuterZ + 0.13]}>
          <mesh>
            <boxGeometry args={[1.55, 2.05, 0.03]} />
            <meshPhysicalMaterial
              color="#0c192c"
              roughness={0.12}
              metalness={0.22}
              transparent
              opacity={0.78}
            />
          </mesh>
          <mesh position={[0, -1.04, 0.015]}>
            <boxGeometry args={[1.58, 0.022, 0.02]} />
            <meshStandardMaterial
              color={idx === 0 ? '#00d4ff' : '#8b5cf6'}
              emissive={idx === 0 ? '#00d4ff' : '#8b5cf6'}
              emissiveIntensity={2.1}
            />
          </mesh>
        </group>
      ))}

      {/* Vertical Architectural Portal Fins flanking the Entrance Door */}
      {[-0.86, 0.86].map((fx, idx) => (
        <group key={idx} position={[fx, 1.65, wallOuterZ + 0.14]}>
          <mesh castShadow>
            <boxGeometry args={[0.16, 3.3, 0.24]} />
            <meshStandardMaterial color="#0b101b" roughness={0.35} metalness={0.75} />
          </mesh>
          <mesh position={[0, -0.15, 0.125]}>
            <boxGeometry args={[0.02, 2.45, 0.012]} />
            <meshStandardMaterial
              color={idx === 0 ? '#00d4ff' : '#8b5cf6'}
              emissive={idx === 0 ? '#00d4ff' : '#8b5cf6'}
              emissiveIntensity={2.5}
            />
          </mesh>
        </group>
      ))}

      {/* Cantilevered Entrance Canopy & Illuminated Header Sign */}
      <group position={[0, 2.86, wallOuterZ + 1.05]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[7.1, 0.22, 2.1]} />
          <meshStandardMaterial color="#0b101b" roughness={0.38} metalness={0.72} />
        </mesh>
        {/* Cyan Edge Fascia Strip */}
        <mesh position={[0, -0.09, 1.06]}>
          <boxGeometry args={[7.05, 0.025, 0.02]} />
          <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={2.4} />
        </mesh>
        {/* Recessed Canopy Soffit Light Panel */}
        <mesh position={[0, -0.115, -0.1]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.2, 1.2]} />
          <meshStandardMaterial
            color="#e0f2fe"
            emissive="#bae6fd"
            emissiveIntensity={1.4}
          />
        </mesh>
        {/* Exterior Studio Plaque */}
        <mesh position={[0, 0.26, 0.85]}>
          <boxGeometry args={[2.1, 0.42, 0.06]} />
          <meshStandardMaterial color="#0d1322" roughness={0.35} metalness={0.75} />
        </mesh>
        <mesh position={[0, 0.26, 0.885]}>
          <planeGeometry args={[2.0, 0.36]} />
          <meshStandardMaterial
            map={signTex}
            emissiveMap={signTex}
            emissive="#ffffff"
            emissiveIntensity={1.2}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Two Architectural Entrance Bollard Lights & Planters */}
      {[-1.48, 1.48].map((bx, idx) => (
        <group key={idx} position={[bx, 0, wallOuterZ + 2.55]}>
          {/* Bollard */}
          <mesh position={[0, 0.32, 0]} castShadow>
            <boxGeometry args={[0.1, 0.64, 0.1]} />
            <meshStandardMaterial color="#0f172a" roughness={0.38} metalness={0.75} />
          </mesh>
          <mesh position={[0, 0.5, 0]}>
            <boxGeometry args={[0.108, 0.12, 0.108]} />
            <meshStandardMaterial
              color={idx === 0 ? '#00d4ff' : '#8b5cf6'}
              emissive={idx === 0 ? '#00d4ff' : '#8b5cf6'}
              emissiveIntensity={2.6}
            />
          </mesh>

          {/* Low Exterior Planter Shrub */}
          <group position={[idx === 0 ? -0.75 : 0.75, 0, -0.55]}>
            <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.9, 0.44, 0.9]} />
              <meshStandardMaterial color="#111827" roughness={0.68} metalness={0.2} />
            </mesh>
            <mesh position={[0, 0.6, 0]} castShadow>
              <dodecahedronGeometry args={[0.38, 1]} />
              <meshStandardMaterial color="#14532d" roughness={0.76} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Outdoor Porch Welcome Lighting */}
      <pointLight
        position={[0, 2.55, wallOuterZ + 1.4]}
        intensity={3.6}
        distance={8.5}
        decay={1.35}
        color="#bae6fd"
      />
      <pointLight
        position={[-1.5, 1.4, wallOuterZ + 2.4]}
        intensity={1.8}
        distance={5.5}
        decay={1.5}
        color="#00d4ff"
      />
      <pointLight
        position={[1.5, 1.4, wallOuterZ + 2.4]}
        intensity={1.8}
        distance={5.5}
        decay={1.5}
        color="#8b5cf6"
      />
    </group>
  );
}
