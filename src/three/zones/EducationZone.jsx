import { useEffect, useMemo, useRef } from 'react';
import { Sparkles } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { ROOM_DIMENSIONS } from '../../data/roomConfig';
import InteractiveObject from '../InteractiveObject';
import {
  createBookPageTexture,
  createEducationTimelineTexture,
  createWallFrameTexture,
} from '../proceduralTextures';

/**
 * Detailed Hardcover Volume with front/back boards, inner ivory page-block,
 * curved spine, metallic foil band, and optional lean tilt.
 */
function DetailedHardcoverBook({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  width = 0.036,
  height = 0.23,
  depth = 0.175,
  coverColor = '#1e3a8a',
  foilColor = '#94a3b8',
}) {
  const boardT = 0.0045;
  const pageW = Math.max(0.014, width - boardT * 2);
  const pageH = height - 0.012;
  const pageD = depth - 0.01;

  return (
    <group position={position} rotation={rotation}>
      {/* Cream/Ivory Inner Paper Page Block */}
      <mesh position={[0, 0, 0.002]} castShadow>
        <boxGeometry args={[pageW, pageH, pageD]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.92} metalness={0.0} />
      </mesh>
      {/* Left & Right Hardcover Boards */}
      <mesh position={[-pageW / 2 - boardT / 2, 0, 0]} castShadow>
        <boxGeometry args={[boardT, height, depth]} />
        <meshStandardMaterial color={coverColor} roughness={0.55} metalness={0.22} />
      </mesh>
      <mesh position={[pageW / 2 + boardT / 2, 0, 0]} castShadow>
        <boxGeometry args={[boardT, height, depth]} />
        <meshStandardMaterial color={coverColor} roughness={0.55} metalness={0.22} />
      </mesh>
      {/* Rounded Hardcover Spine Facing Room (+Z) */}
      <mesh position={[0, 0, depth / 2]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <cylinderGeometry args={[width / 2, width / 2, height, 10, 1, false, -Math.PI / 2, Math.PI]} />
        <meshStandardMaterial color={coverColor} roughness={0.52} metalness={0.25} />
      </mesh>
      {/* Metallic Foil Spine Accents */}
      {[height * 0.28, -height * 0.22].map((fy, idx) => (
        <mesh key={idx} position={[0, fy, depth / 2 + width * 0.38]}>
          <boxGeometry args={[width * 0.72, 0.01, 0.005]} />
          <meshStandardMaterial color={foilColor} roughness={0.25} metalness={0.88} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * 5. EDUCATION WALL REDESIGN (Left Wall):
 * - Luxury architectural bookcase with recessed LED diffusers, metallic bookends,
 *   upright + stacked detailed hardcover volumes with visible ivory page blocks
 * - Centerpiece Holographic Open Codex Tome hovering over dual counter-rotating rings
 * - Animated holographic education timeline + 2 anti-glare 3D glass degree frames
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
  const outerRingRef = useRef(null);
  const innerRingRef = useRef(null);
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
      leftPage: createBookPageTexture('left'),
      rightPage: createBookPageTexture('right'),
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
      floatingBookRef.current.position.y = 1.65 + Math.sin(t * 1.65) * 0.028;
      floatingBookRef.current.rotation.y = Math.sin(t * 0.65) * 0.22;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * 0.7;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = -t * 1.1;
    }
    if (timelineCursorRef.current) {
      timelineCursorRef.current.position.x = Math.sin(t * 0.75) * 0.36;
    }
  });

  const shelfConfigs = [
    {
      y: 0.42,
      books: [
        { color: '#1e3a8a', h: 0.25, w: 0.042, foil: '#38bdf8' },
        { color: '#0f172a', h: 0.22, w: 0.036, foil: '#cbd5e1' },
        { color: '#0369a1', h: 0.26, w: 0.044, foil: '#fbbf24' },
        { color: '#4c1d95', h: 0.23, w: 0.038, foil: '#c4b5fd' },
        { color: '#1e293b', h: 0.21, w: 0.034, foil: '#38bdf8' },
        { color: '#0e7490', h: 0.24, w: 0.04, foil: '#cbd5e1', tilt: -0.14 },
      ],
      stack: [
        { color: '#0f172a', w: 0.032, foil: '#00d4ff' },
        { color: '#312e81', w: 0.03, foil: '#c4b5fd' },
        { color: '#0c4a6e', w: 0.028, foil: '#fbbf24' },
      ],
    },
    {
      y: 0.92,
      books: [
        { color: '#312e81', h: 0.25, w: 0.04, foil: '#a78bfa' },
        { color: '#0369a1', h: 0.22, w: 0.036, foil: '#38bdf8' },
        { color: '#1e293b', h: 0.26, w: 0.044, foil: '#cbd5e1' },
        { color: '#5b21b6', h: 0.23, w: 0.038, foil: '#fbbf24' },
        { color: '#0f766e', h: 0.24, w: 0.038, foil: '#5eead4' },
      ],
      hasAlcovOrb: true,
    },
    {
      y: 1.42,
      books: [
        { color: '#0f172a', h: 0.25, w: 0.042, foil: '#00d4ff' },
        { color: '#1e40af', h: 0.23, w: 0.038, foil: '#93c5fd' },
        { color: '#4c1d95', h: 0.26, w: 0.044, foil: '#c4b5fd' },
        { color: '#0284c7', h: 0.21, w: 0.034, foil: '#cbd5e1' },
        { color: '#1e293b', h: 0.24, w: 0.04, foil: '#fbbf24', tilt: -0.15 },
      ],
      hasLevitatorBase: true,
    },
    {
      y: 1.92,
      books: [
        { color: '#1e3a8a', h: 0.23, w: 0.04, foil: '#38bdf8' },
        { color: '#0e7490', h: 0.21, w: 0.036, foil: '#cbd5e1' },
        { color: '#4c1d95', h: 0.24, w: 0.042, foil: '#c4b5fd' },
        { color: '#0f172a', h: 0.22, w: 0.038, foil: '#00d4ff' },
      ],
      stack: [
        { color: '#1e293b', w: 0.032, foil: '#8b5cf6' },
        { color: '#0c4a6e', w: 0.028, foil: '#00d4ff' },
      ],
    },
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
        label="Education & Open Book Archive"
        accent="purple"
        enabled={isInside}
        hoveredId={hoveredId}
        onHover={onHover}
        onSelect={onSelect}
        tooltipPosition={[1.18, 2.38, 0.25]}
      >
        {/* LUXURY ARCHITECTURAL BOOKCASE */}
        <group position={[1.72, 0, 0.17]}>
          {/* Matte Recessed Backing */}
          <mesh position={[0, 1.1, -0.15]} receiveShadow>
            <boxGeometry args={[1.08, 2.2, 0.025]} />
            <meshStandardMaterial color="#090d18" roughness={0.82} />
          </mesh>
          {/* Brushed Titanium Vertical Pillars & Edge Trim */}
          {[-0.53, 0.53].map((xPos, idx) => (
            <group key={idx} position={[xPos, 1.1, 0]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[0.044, 2.2, 0.33]} />
                <meshStandardMaterial color="#141c2f" roughness={0.38} metalness={0.48} />
              </mesh>
              <mesh position={[idx === 0 ? 0.022 : -0.022, 0, 0.165]}>
                <boxGeometry args={[0.008, 2.16, 0.008]} />
                <meshStandardMaterial color="#64748b" roughness={0.28} metalness={0.85} />
              </mesh>
            </group>
          ))}
          {/* Top Crown & Illuminated Plinth */}
          <mesh position={[0, 2.2, 0]} castShadow>
            <boxGeometry args={[1.12, 0.045, 0.35]} />
            <meshStandardMaterial color="#151d30" roughness={0.38} metalness={0.45} />
          </mesh>
          <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.12, 0.12, 0.35]} />
            <meshStandardMaterial color="#0b101b" roughness={0.45} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.122, 0.165]}>
            <boxGeometry args={[1.04, 0.008, 0.012]} />
            <meshStandardMaterial
              color="#00d4ff"
              emissive="#00d4ff"
              emissiveIntensity={isHovered ? 2.8 : 1.5}
            />
          </mesh>

          {shelfConfigs.map((shelf, sIdx) => {
            let cursorX = -0.43;
            return (
              <group key={sIdx} position={[0, shelf.y, 0]}>
                {/* Shelf Deck with Brushed Edge */}
                <mesh castShadow receiveShadow>
                  <boxGeometry args={[1.02, 0.032, 0.3]} />
                  <meshStandardMaterial color="#1a243b" roughness={0.36} metalness={0.42} />
                </mesh>
                <mesh position={[0, -0.018, 0.132]}>
                  <boxGeometry args={[0.98, 0.006, 0.012]} />
                  <meshStandardMaterial
                    color={sIdx % 2 === 0 ? '#00d4ff' : '#8b5cf6'}
                    emissive={sIdx % 2 === 0 ? '#00d4ff' : '#8b5cf6'}
                    emissiveIntensity={isHovered ? 2.8 : 1.5}
                  />
                </mesh>

                {/* Upright Detailed Hardcover Books */}
                {shelf.books.map((bk, bIdx) => {
                  const posX = cursorX + bk.w / 2 + (bk.tilt ? 0.025 : 0);
                  cursorX += bk.w + 0.011;
                  return (
                    <DetailedHardcoverBook
                      key={bIdx}
                      position={[posX, 0.016 + bk.h / 2, 0.02]}
                      rotation={[0, 0, bk.tilt || 0]}
                      width={bk.w}
                      height={bk.h}
                      depth={0.18}
                      coverColor={bk.color}
                      foilColor={bk.foil}
                    />
                  );
                })}

                {/* Brushed Metallic Geometric Bookend */}
                <mesh position={[cursorX + 0.026, 0.08, 0.02]} castShadow>
                  <boxGeometry args={[0.014, 0.13, 0.14]} />
                  <meshStandardMaterial color="#94a3b8" roughness={0.24} metalness={0.9} />
                </mesh>

                {/* Horizontal Stacked Books (Topped with Tech Trophy/Globe) */}
                {shelf.stack && (
                  <group position={[0.26, 0.016, 0.02]}>
                    {shelf.stack.map((st, stIdx) => {
                      const stackY = stIdx * 0.035 + st.w / 2;
                      return (
                        <DetailedHardcoverBook
                          key={stIdx}
                          position={[0, stackY, 0]}
                          rotation={[0, (stIdx - 1) * 0.12, Math.PI / 2]}
                          width={st.w}
                          height={0.21}
                          depth={0.16}
                          coverColor={st.color}
                          foilColor={st.foil}
                        />
                      );
                    })}
                    {/* Mini Holographic Glass Prism on Top of Stack */}
                    <mesh position={[0, shelf.stack.length * 0.035 + 0.045, 0]} rotation={[0.4, 0.6, 0.2]}>
                      <octahedronGeometry args={[0.038, 0]} />
                      <meshStandardMaterial
                        color="#00d4ff"
                        emissive="#00d4ff"
                        emissiveIntensity={1.1}
                        roughness={0.18}
                        metalness={0.88}
                      />
                    </mesh>
                  </group>
                )}

                {/* Alcove Holographic Levitation Emitter Pad (below floating Open Tome) */}
                {shelf.hasLevitatorBase && (
                  <group position={[0.26, 0.022, 0.06]}>
                    <mesh castShadow>
                      <cylinderGeometry args={[0.12, 0.14, 0.016, 28]} />
                      <meshStandardMaterial color="#0f172a" roughness={0.28} metalness={0.88} />
                    </mesh>
                    <mesh
                      ref={outerRingRef}
                      position={[0, 0.012, 0]}
                      rotation={[-Math.PI / 2, 0, 0]}
                    >
                      <ringGeometry args={[0.095, 0.115, 32]} />
                      <meshStandardMaterial
                        color="#00d4ff"
                        emissive="#00d4ff"
                        emissiveIntensity={isHovered ? 3.2 : 2.1}
                      />
                    </mesh>
                    <mesh
                      ref={innerRingRef}
                      position={[0, 0.015, 0]}
                      rotation={[-Math.PI / 2, 0, 0]}
                    >
                      <ringGeometry args={[0.055, 0.072, 24]} />
                      <meshStandardMaterial
                        color="#8b5cf6"
                        emissive="#8b5cf6"
                        emissiveIntensity={isHovered ? 3.0 : 1.8}
                      />
                    </mesh>
                  </group>
                )}

                {shelf.hasAlcovOrb && (
                  <group position={[0.27, 0.085, 0.02]}>
                    <mesh castShadow>
                      <cylinderGeometry args={[0.055, 0.065, 0.02, 20]} />
                      <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.85} />
                    </mesh>
                    <mesh position={[0, 0.07, 0]} castShadow>
                      <icosahedronGeometry args={[0.048, 0]} />
                      <meshStandardMaterial
                        color="#8b5cf6"
                        emissive="#8b5cf6"
                        emissiveIntensity={1.15}
                        roughness={0.2}
                        metalness={0.85}
                      />
                    </mesh>
                  </group>
                )}
              </group>
            );
          })}

          {/* Subtle Holographic Sparkles around the Featured Education Tome */}
          {!isBookPickedUp && (
            <Sparkles
              position={[0.26, 1.68, 0.08]}
              count={18}
              scale={[0.35, 0.35, 0.35]}
              size={1.4}
              speed={0.35}
              opacity={0.7}
              color="#00d4ff"
            />
          )}

          {/* CINEMATIC LEVITATING OPEN HOLOGRAPHIC CODEX TOME (hides when character picks it up) */}
          <group
            ref={floatingBookRef}
            visible={!isBookPickedUp}
            position={[0.26, 1.65, 0.08]}
            rotation={[0.45, -0.18, 0]}
          >
            {/* Glowing Spine Hinge */}
            <mesh position={[0, -0.006, 0]}>
              <cylinderGeometry args={[0.013, 0.013, 0.24, 14]} />
              <meshStandardMaterial
                color="#00d4ff"
                emissive="#00d4ff"
                emissiveIntensity={isHovered ? 2.8 : 1.7}
              />
            </mesh>
            {/* Left Open Cover + Crisp Folio Printed Page */}
            <group position={[-0.095, 0.015, 0]} rotation={[0, 0, -0.26]}>
              <mesh castShadow>
                <boxGeometry args={[0.185, 0.014, 0.235]} />
                <meshStandardMaterial color="#0c4a6e" roughness={0.35} metalness={0.62} />
              </mesh>
              <mesh position={[0, 0.009, 0]}>
                <boxGeometry args={[0.168, 0.008, 0.215]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.162, 0.205]} />
                <meshStandardMaterial
                  map={textures.leftPage}
                  emissiveMap={textures.leftPage}
                  emissive="#ffffff"
                  emissiveIntensity={0.38}
                  roughness={0.9}
                />
              </mesh>
            </group>
            {/* Right Open Cover + Crisp Folio Printed Page */}
            <group position={[0.095, 0.015, 0]} rotation={[0, 0, 0.26]}>
              <mesh castShadow>
                <boxGeometry args={[0.185, 0.014, 0.235]} />
                <meshStandardMaterial color="#312e81" roughness={0.35} metalness={0.62} />
              </mesh>
              <mesh position={[0, 0.009, 0]}>
                <boxGeometry args={[0.168, 0.008, 0.215]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.162, 0.205]} />
                <meshStandardMaterial
                  map={textures.rightPage}
                  emissiveMap={textures.rightPage}
                  emissive="#ffffff"
                  emissiveIntensity={0.38}
                  roughness={0.9}
                />
              </mesh>
            </group>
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
