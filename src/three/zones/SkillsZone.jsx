import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ROOM_DIMENSIONS } from '../../data/roomConfig';
import InteractiveObject from '../InteractiveObject';
import { createSkillHoloTexture } from '../proceduralTextures';

const SKILL_CARDS = [
  {
    key: 'programming',
    title: 'PROGRAMMING',
    tag: 'PANEL 01 // LANGUAGES',
    badge: 'PY / C',
    items: ['Python (Practicing)', 'C Fundamentals (Familiar)', 'Logic & Problem Solving'],
    statusLabel: 'PRACTICING & FAMILIAR',
    accent: '#00d4ff',
    layout: 'radar',
    pos: [-2.42, 2.38, 0.1],
  },
  {
    key: 'web',
    title: 'WEB TECH',
    tag: 'PANEL 02 // WEB TECHNOLOGIES',
    badge: 'HTML/CSS',
    items: ['HTML Semantic Markup', 'CSS Layouts & Responsive UI', 'Clean Page Structure'],
    statusLabel: 'PRACTICING',
    accent: '#8b5cf6',
    layout: 'bars',
    pos: [-2.42, 1.72, 0.1],
  },
  {
    key: 'tools',
    title: 'DEV TOOLS',
    tag: 'PANEL 03 // DEVELOPMENT TOOLS',
    badge: 'GIT / VS',
    items: ['Git & GitHub', 'Visual Studio Code', 'Expo Go Mobile Preview'],
    statusLabel: 'PRACTICING & FAMILIAR',
    accent: '#00d4ff',
    layout: 'bars',
    pos: [2.42, 2.38, 0.1],
  },
  {
    key: 'learning',
    title: 'EXPLORING',
    tag: 'PANEL 04 // CURRENTLY LEARNING',
    badge: 'LEARN',
    items: ['Full Stack Web Development', 'JavaScript & Modern Stack', 'Basic Cybersecurity'],
    statusLabel: 'CURRENTLY LEARNING',
    accent: '#8b5cf6',
    layout: 'radar',
    pos: [2.42, 1.72, 0.1],
  },
];

/**
 * 6. SKILLS WALL REDESIGN (Back Wall):
 * - Four unique holographic glass panels: Programming, Frontend, Backend, Developer Tools
 * - Animated floating 3D geometric icons, layered glass plates & glowing borders
 */
export default function SkillsZone({
  isInside = false,
  hoveredId = null,
  onHover,
  onSelect,
}) {
  const halfD = ROOM_DIMENSIONS.depth / 2;
  const iconRefs = useRef([]);
  const scanRefs = useRef([]);

  const textures = useMemo(
    () => SKILL_CARDS.map((card) => createSkillHoloTexture(card)),
    []
  );

  useEffect(() => {
    return () => {
      textures.forEach((t) => t.dispose());
    };
  }, [textures]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    iconRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      mesh.rotation.y = t * (0.9 + i * 0.15);
      mesh.rotation.x = Math.sin(t * 1.1 + i) * 0.2;
    });
    scanRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      mesh.position.y = Math.sin(t * 1.5 + i * 0.9) * 0.21;
    });
  });

  const isHovered = hoveredId === 'keyboard';

  return (
    <group name="skills-zone" position={[0, 0, -halfD + 0.04]}>
      <InteractiveObject
        id="keyboard"
        label="Technical Skills (4 Holo Panels)"
        accent="cyan"
        enabled={isInside}
        hoveredId={hoveredId}
        onHover={onHover}
        onSelect={onSelect}
        tooltipPosition={[-2.42, 2.76, 0.2]}
      >
        {SKILL_CARDS.map((card, idx) => (
          <group key={card.key} position={card.pos}>
            {/* Brushed Silver Mounting Arm */}
            <mesh position={[0, 0, -0.05]}>
              <boxGeometry args={[0.88, 0.04, 0.09]} />
              <meshStandardMaterial color="#334155" roughness={0.28} metalness={0.88} />
            </mesh>

            {/* Translucent Glass Backing Panel */}
            <mesh>
              <boxGeometry args={[1.06, 0.57, 0.018]} />
              <meshPhysicalMaterial
                color="#091224"
                roughness={0.14}
                metalness={0.22}
                transparent
                opacity={0.74}
              />
            </mesh>

            {/* Glowing Border Trim */}
            <mesh position={[0, 0, -0.004]}>
              <boxGeometry args={[1.08, 0.59, 0.008]} />
              <meshStandardMaterial
                color={card.accent}
                emissive={card.accent}
                emissiveIntensity={isHovered ? 2.6 : 1.3}
              />
            </mesh>

            {/* Holographic Interface Screen */}
            <mesh position={[0, 0, 0.013]}>
              <planeGeometry args={[1.0, 0.52]} />
              <meshStandardMaterial
                map={textures[idx]}
                emissiveMap={textures[idx]}
                emissive="#ffffff"
                emissiveIntensity={isHovered ? 1.25 : 0.92}
                transparent
                opacity={0.95}
                roughness={0.14}
              />
            </mesh>

            {/* Animated 3D Tech Icon Floating on Top-Right Corner of Panel */}
            <mesh
              ref={(el) => {
                iconRefs.current[idx] = el;
              }}
              position={[0.42, 0.2, 0.06]}
            >
              {idx % 2 === 0 ? (
                <octahedronGeometry args={[0.042, 0]} />
              ) : (
                <torusKnotGeometry args={[0.028, 0.008, 36, 8]} />
              )}
              <meshStandardMaterial
                color={card.accent}
                emissive={card.accent}
                emissiveIntensity={1.8}
                roughness={0.2}
                metalness={0.85}
              />
            </mesh>

            {/* Animated Scanline Bar */}
            <mesh
              ref={(el) => {
                scanRefs.current[idx] = el;
              }}
              position={[0, 0, 0.017]}
            >
              <planeGeometry args={[0.96, 0.01]} />
              <meshStandardMaterial
                color={card.accent}
                emissive={card.accent}
                emissiveIntensity={2.2}
                transparent
                opacity={0.42}
              />
            </mesh>
          </group>
        ))}
      </InteractiveObject>
    </group>
  );
}
