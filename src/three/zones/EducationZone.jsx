import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ROOM_DIMENSIONS } from '../../data/roomConfig';
import InteractiveObject from '../InteractiveObject';
import {
  createEducationTimelineTexture,
  createWallFrameTexture,
} from '../proceduralTextures';

/**
 * 5. EDUCATION WALL REDESIGN (Left Wall):
 * - Architectural modern bookcase with detailed books & floating levitating study book
 * - Animated holographic education timeline with moving progress cursor
 * - Two 3D beveled glass degree frames with brushed silver standoffs
 */
export default function EducationZone({
  isInside = false,
  isBookPickedUp = false,
  hoveredId = null,
  onHover,
  onSelect,
}) {
  const halfW = ROOM_DIMENSIONS.width / 2;
  const floatingBookRef = useRef(null);
  const timelineCursorRef = useRef(null);

  const textures = useMemo(
    () => ({
      timeline: createEducationTimelineTexture(),
      degree1: createWallFrameTexture({
        badge: 'EDUCATION // 01',
        title: 'BCA (2025 – 2028)',
        subtitle: 'Sityog Institute • AKU Patna',
        accent: '#00d4ff',
      }),
      degree2: createWallFrameTexture({
        badge: 'DIPLOMA & BSEB // 02',
        title: 'ADCA & CLASS 12TH',
        subtitle: 'Computer Apps • BSEB 2025',
        accent: '#8b5cf6',
      }),
    }),
    []
  );

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
    };
  }, [textures]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (floatingBookRef.current) {
      floatingBookRef.current.position.y = 1.68 + Math.sin(t * 1.7) * 0.025;
      floatingBookRef.current.rotation.y = Math.sin(t * 0.7) * 0.18;
    }
    if (timelineCursorRef.current) {
      timelineCursorRef.current.position.x = Math.sin(t * 0.75) * 0.36;
    }
  });

  const shelfHeights = [0.42, 0.92, 1.42, 1.92];
  const bookPalettes = [
    ['#1e3a8a', '#0f172a', '#0284c7', '#4c1d95', '#334155', '#1d4ed8', '#0e7490'],
    ['#312e81', '#0369a1', '#1e293b', '#6d28d9', '#0f172a', '#0f766e'],
    ['#0f172a', '#1e40af', '#5b21b6', '#0284c7', '#334155', '#1e293b'],
    ['#1e3a8a', '#0e7490', '#4c1d95', '#0f172a', '#0369a1'],
  ];

  const isHovered = hoveredId === 'bookshelf';

  return (
    <group
      name="education-zone"
      position={[-halfW + 0.02, 0, 0]}
      rotation={[0, Math.PI / 2, 0]}
    >
      <InteractiveObject
        id="bookshelf"
        label="Education & Learning Journey"
        accent="purple"
        enabled={isInside}
        hoveredId={hoveredId}
        onHover={onHover}
        onSelect={onSelect}
        tooltipPosition={[1.18, 2.38, 0.25]}
      >
        {/* MODERN ARCHITECTURAL BOOKCASE */}
        <group position={[1.72, 0, 0.17]}>
          <mesh position={[0, 1.1, -0.15]} receiveShadow>
            <boxGeometry args={[1.08, 2.2, 0.025]} />
            <meshStandardMaterial color="#0b101b" roughness={0.78} />
          </mesh>
          {[-0.53, 0.53].map((xPos, idx) => (
            <mesh key={idx} position={[xPos, 1.1, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.04, 2.2, 0.32]} />
              <meshStandardMaterial color="#151d30" roughness={0.42} metalness={0.35} />
            </mesh>
          ))}
          <mesh position={[0, 2.2, 0]} castShadow>
            <boxGeometry args={[1.1, 0.04, 0.33]} />
            <meshStandardMaterial color="#151d30" roughness={0.42} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.1, 0.12, 0.33]} />
            <meshStandardMaterial color="#0b101b" roughness={0.48} metalness={0.45} />
          </mesh>

          {shelfHeights.map((yPos, sIdx) => (
            <group key={sIdx} position={[0, yPos, 0]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[1.02, 0.032, 0.3]} />
                <meshStandardMaterial color="#1c253b" roughness={0.4} metalness={0.28} />
              </mesh>
              <mesh position={[0, -0.018, 0.13]}>
                <boxGeometry args={[0.98, 0.006, 0.012]} />
                <meshStandardMaterial
                  color={sIdx % 2 === 0 ? '#00d4ff' : '#8b5cf6'}
                  emissive={sIdx % 2 === 0 ? '#00d4ff' : '#8b5cf6'}
                  emissiveIntensity={isHovered ? 2.8 : 1.5}
                />
              </mesh>

              {/* Books with metallic spine bands */}
              {bookPalettes[sIdx].map((color, bIdx) => {
                const bh = 0.21 + ((bIdx + sIdx) % 3) * 0.025;
                const bt = 0.032 + (bIdx % 2) * 0.01;
                const bx = -0.4 + bIdx * 0.056;
                return (
                  <group key={bIdx} position={[bx, 0.016 + bh / 2, 0.02]}>
                    <mesh castShadow>
                      <boxGeometry args={[bt, bh, 0.18]} />
                      <meshStandardMaterial color={color} roughness={0.6} metalness={0.14} />
                    </mesh>
                    <mesh position={[0, bh * 0.25, 0.091]}>
                      <boxGeometry args={[bt * 0.8, 0.012, 0.003]} />
                      <meshStandardMaterial color="#94a3b8" roughness={0.3} metalness={0.8} />
                    </mesh>
                  </group>
                );
              })}

              {sIdx % 2 === 1 && (
                <mesh position={[0.32, 0.08, 0.02]} rotation={[0.3, 0.5, 0.2]} castShadow>
                  <octahedronGeometry args={[0.055, 0]} />
                  <meshStandardMaterial
                    color="#00d4ff"
                    emissive="#00d4ff"
                    emissiveIntensity={0.85}
                    roughness={0.2}
                    metalness={0.82}
                  />
                </mesh>
              )}
            </group>
          ))}

          {/* FLOATING LEVITATING HOLOGRAPHIC BOOK IN ALCOVE (hides when character picks it up) */}
          <group
            ref={floatingBookRef}
            visible={!isBookPickedUp}
            position={[0.28, 1.68, 0.14]}
            rotation={[0.25, 0, -0.1]}
          >
            <mesh castShadow>
              <boxGeometry args={[0.16, 0.028, 0.21]} />
              <meshStandardMaterial
                color="#0c4a6e"
                emissive="#00d4ff"
                emissiveIntensity={0.45}
                roughness={0.35}
                metalness={0.5}
              />
            </mesh>
            <mesh position={[0, 0.016, 0]}>
              <boxGeometry args={[0.148, 0.008, 0.195]} />
              <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={0.4} />
            </mesh>
          </group>
        </group>

        {/* ANIMATED HOLOGRAPHIC EDUCATION TIMELINE */}
        <group position={[0.58, 1.98, 0.1]}>
          <mesh position={[0, 0, -0.04]}>
            <boxGeometry args={[0.92, 0.04, 0.08]} />
            <meshStandardMaterial color="#0f172a" roughness={0.32} metalness={0.84} />
          </mesh>
          <mesh>
            <boxGeometry args={[1.04, 0.46, 0.016]} />
            <meshPhysicalMaterial
              color="#0b1529"
              roughness={0.14}
              metalness={0.2}
              transparent
              opacity={0.6}
            />
          </mesh>
          <mesh position={[0, 0, 0.012]}>
            <planeGeometry args={[0.98, 0.4]} />
            <meshStandardMaterial
              map={textures.timeline}
              emissiveMap={textures.timeline}
              emissive="#ffffff"
              emissiveIntensity={isHovered ? 1.2 : 0.92}
              transparent
              opacity={0.97}
              roughness={0.94}
              metalness={0.0}
            />
          </mesh>
          {/* Animated Glowing Timeline Cursor */}
          <mesh ref={timelineCursorRef} position={[0, -0.006, 0.018]}>
            <sphereGeometry args={[0.018, 12, 12]} />
            <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={2.8} />
          </mesh>
        </group>

        {/* TWO 3D GLASS DEGREE FRAMES */}
        {[
          { x: 0.31, tex: textures.degree1 },
          { x: 0.85, tex: textures.degree2 },
        ].map((deg, idx) => (
          <group key={idx} position={[deg.x, 1.26, 0.035]}>
            <mesh castShadow>
              <boxGeometry args={[0.48, 0.36, 0.018]} />
              <meshStandardMaterial color="#0b101b" roughness={0.35} metalness={0.78} />
            </mesh>
            <mesh position={[0, 0, 0.011]}>
              <planeGeometry args={[0.44, 0.32]} />
              <meshStandardMaterial
                map={deg.tex}
                emissiveMap={deg.tex}
                emissive="#ffffff"
                emissiveIntensity={isHovered ? 0.98 : 0.78}
                roughness={0.94}
                metalness={0.0}
              />
            </mesh>
            <mesh position={[0, 0, 0.024]}>
              <boxGeometry args={[0.47, 0.35, 0.005]} />
              <meshPhysicalMaterial
                color="#bae6fd"
                roughness={0.72}
                metalness={0.0}
                transparent
                opacity={0.05}
              />
            </mesh>
            {[
              [-0.21, 0.15],
              [0.21, 0.15],
              [-0.21, -0.15],
              [0.21, -0.15],
            ].map(([sx, sy], cIdx) => (
              <mesh key={cIdx} position={[sx, sy, 0.022]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.009, 0.009, 0.024, 10]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.2} metalness={0.92} />
              </mesh>
            ))}
          </group>
        ))}
      </InteractiveObject>
    </group>
  );
}
