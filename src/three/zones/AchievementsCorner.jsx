import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import InteractiveObject from '../InteractiveObject';
import { createAchievementHoloTexture } from '../proceduralTextures';

function SculptedTrophy({ position, scale = 1, color = '#fbbf24', accent = '#00d4ff' }) {
  const chaliceGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.036, 0.0),
      new THREE.Vector2(0.032, 0.014),
      new THREE.Vector2(0.012, 0.04),
      new THREE.Vector2(0.011, 0.085),
      new THREE.Vector2(0.022, 0.115),
      new THREE.Vector2(0.048, 0.175),
      new THREE.Vector2(0.052, 0.215),
      new THREE.Vector2(0.044, 0.215),
      new THREE.Vector2(0.036, 0.16),
      new THREE.Vector2(0.0, 0.125),
    ];
    return new THREE.LatheGeometry(pts, 24);
  }, []);

  useEffect(() => () => chaliceGeo.dispose(), [chaliceGeo]);

  return (
    <group position={position} scale={scale}>
      {/* Marble & Silver Plinth */}
      <mesh position={[0, 0.02, 0]} castShadow>
        <boxGeometry args={[0.095, 0.04, 0.095]} />
        <meshStandardMaterial color="#0b101b" roughness={0.28} metalness={0.85} />
      </mesh>
      <mesh position={[0, 0.02, 0.049]}>
        <boxGeometry args={[0.055, 0.016, 0.004]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={2.0} />
      </mesh>
      {/* Sculpted Metallic Chalice */}
      <mesh geometry={chaliceGeo} position={[0, 0.04, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.18} metalness={0.94} />
      </mesh>
      {/* Dual Sculpted Handles */}
      {[-0.048, 0.048].map((hx, idx) => (
        <mesh
          key={idx}
          position={[hx, 0.21, 0]}
          rotation={[0, idx === 0 ? 0 : Math.PI, 0]}
        >
          <torusGeometry args={[0.022, 0.0045, 8, 16, Math.PI]} />
          <meshStandardMaterial color={color} roughness={0.2} metalness={0.94} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * 8. HACKATHON ACHIEVEMENTS SHOWCASE:
 * - Two individual illuminated pedestals (HackSphere 2.0 2K26 & HackSphere 2K25)
 * - Animated rotating trophy models + holographic event displays
 * - Crystal-clear glass display cabinet
 */
export default function AchievementsCorner({
  isInside = false,
  hoveredId = null,
  onHover,
  onSelect,
}) {
  const leftTurnRef = useRef(null);
  const rightTurnRef = useRef(null);
  const isHovered = hoveredId === 'trophy';

  const holoTextures = useMemo(
    () => [
      createAchievementHoloTexture({
        title: 'HACKSPHERE 2.0',
        date: '2–3 DEC 2026',
        recognition: 'CERTIFICATE OF PARTICIPATION',
        accent: '#00d4ff',
      }),
      createAchievementHoloTexture({
        title: 'HACKSPHERE 2K25',
        date: '15–16 NOV 2025',
        recognition: 'CERTIFICATE OF PARTICIPATION',
        accent: '#8b5cf6',
      }),
    ],
    []
  );

  useEffect(() => {
    return () => {
      holoTextures.forEach((t) => t.dispose());
    };
  }, [holoTextures]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (leftTurnRef.current) leftTurnRef.current.rotation.y = t * 0.45;
    if (rightTurnRef.current) rightTurnRef.current.rotation.y = -t * 0.45;
  });

  return (
    <group
      name="achievements-corner"
      position={[2.52, 0, -2.52]}
      rotation={[0, -Math.PI / 4, 0]}
    >
      <InteractiveObject
        id="trophy"
        label="Achievements Showcase"
        accent="cyan"
        enabled={isInside}
        hoveredId={hoveredId}
        onHover={onHover}
        onSelect={onSelect}
        tooltipPosition={[0, 1.48, 0.1]}
      >
        {/* Glowing Lower Plinth */}
        <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.9, 0.06, 0.58]} />
          <meshStandardMaterial color="#0b101b" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.065, 0]}>
          <boxGeometry args={[0.84, 0.012, 0.52]} />
          <meshStandardMaterial
            color="#00d4ff"
            emissive="#00d4ff"
            emissiveIntensity={isHovered ? 3.2 : 2.1}
          />
        </mesh>

        {/* Pedestal Body with Brushed Silver Trim */}
        <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.8, 0.66, 0.5]} />
          <meshStandardMaterial color="#11182b" roughness={0.44} metalness={0.42} />
        </mesh>
        <mesh position={[0, 0.725, 0]}>
          <boxGeometry args={[0.82, 0.016, 0.52]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.9} />
        </mesh>

        {/* Illuminated Display Deck */}
        <mesh position={[0, 0.745, 0]}>
          <boxGeometry args={[0.76, 0.018, 0.46]} />
          <meshStandardMaterial color="#0f172a" roughness={0.25} metalness={0.78} />
        </mesh>
        <mesh position={[0, 0.755, 0]}>
          <boxGeometry args={[0.72, 0.006, 0.42]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={isHovered ? 2.8 : 1.6}
          />
        </mesh>

        {/* Glass Display Cabinet */}
        <group position={[0, 1.03, 0]}>
          <mesh position={[0, 0.275, 0]} castShadow>
            <boxGeometry args={[0.8, 0.03, 0.5]} />
            <meshStandardMaterial color="#0b101b" roughness={0.32} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0.255, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.66, 0.36]} />
            <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={1.7} />
          </mesh>

          {[
            [-0.38, -0.23],
            [0.38, -0.23],
            [-0.38, 0.23],
            [0.38, 0.23],
          ].map(([cx, cz], idx) => (
            <mesh key={idx} position={[cx, 0, cz]}>
              <boxGeometry args={[0.02, 0.54, 0.02]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.9} />
            </mesh>
          ))}

          <mesh>
            <boxGeometry args={[0.75, 0.52, 0.45]} />
            <meshPhysicalMaterial
              color="#bae6fd"
              roughness={0.06}
              metalness={0.12}
              transparent
              opacity={0.2}
            />
          </mesh>
        </group>

        {/* Two Individual Achievement Pedestals Inside Showcase */}
        {/* Pedestal 01: HackSphere 2.0 (2K26) */}
        <group position={[-0.2, 0.758, 0.02]}>
          <mesh position={[0, 0.03, 0]} castShadow>
            <boxGeometry args={[0.24, 0.06, 0.24]} />
            <meshStandardMaterial color="#0f172a" roughness={0.28} metalness={0.85} />
          </mesh>
          <group ref={leftTurnRef} position={[0, 0.064, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.078, 0.084, 0.012, 24]} />
              <meshStandardMaterial color="#1e293b" roughness={0.28} metalness={0.88} />
            </mesh>
            <SculptedTrophy position={[0, 0.008, 0]} scale={1.0} color="#cbd5e1" accent="#00d4ff" />
          </group>
          <mesh position={[0, 0.34, -0.11]}>
            <planeGeometry args={[0.31, 0.16]} />
            <meshStandardMaterial
              map={holoTextures[0]}
              emissiveMap={holoTextures[0]}
              emissive="#ffffff"
              emissiveIntensity={isHovered ? 1.25 : 0.9}
              transparent
              opacity={0.95}
              roughness={0.18}
            />
          </mesh>
        </group>

        {/* Pedestal 02: HackSphere 2K25 */}
        <group position={[0.2, 0.758, 0.02]}>
          <mesh position={[0, 0.03, 0]} castShadow>
            <boxGeometry args={[0.24, 0.06, 0.24]} />
            <meshStandardMaterial color="#0f172a" roughness={0.28} metalness={0.85} />
          </mesh>
          <group ref={rightTurnRef} position={[0, 0.064, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.078, 0.084, 0.012, 24]} />
              <meshStandardMaterial color="#1e293b" roughness={0.28} metalness={0.88} />
            </mesh>
            <SculptedTrophy position={[0, 0.008, 0]} scale={1.0} color="#e2e8f0" accent="#8b5cf6" />
          </group>
          <mesh position={[0, 0.34, -0.11]}>
            <planeGeometry args={[0.31, 0.16]} />
            <meshStandardMaterial
              map={holoTextures[1]}
              emissiveMap={holoTextures[1]}
              emissive="#ffffff"
              emissiveIntensity={isHovered ? 1.25 : 0.9}
              transparent
              opacity={0.95}
              roughness={0.18}
            />
          </mesh>
        </group>
      </InteractiveObject>
    </group>
  );
}
