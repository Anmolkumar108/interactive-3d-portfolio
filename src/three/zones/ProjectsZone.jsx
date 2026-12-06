import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ROOM_DIMENSIONS } from '../../data/roomConfig';
import InteractiveObject from '../InteractiveObject';
import { createProjectHoloTexture } from '../proceduralTextures';

const PORTFOLIO_PROJECTS = [
  {
    id: 'project-studymate-ai',
    index: 1,
    title: 'STUDYMATE AI',
    category: 'Android App',
    status: 'Built',
    summary: 'AI learning assistant, smart study planner & task tools.',
    stack: 'REACT NATIVE • EXPO • TS • FASTAPI • PYTHON',
    accent: '#00d4ff',
    accentName: 'cyan',
    pos: [-0.94, 2.06, 0.12],
  },
  {
    id: 'project-kisansetu',
    index: 2,
    title: 'KISANSETU',
    category: 'Hackathon Project',
    status: 'Deployed',
    summary: 'Farmer-to-market platform with pooling & AI pricing.',
    stack: 'HACKATHON • SUPPLY POOLING • FAIR PRICING',
    accent: '#10b981',
    accentName: 'cyan',
    pos: [0.0, 2.06, 0.12],
  },
  {
    id: 'project-sanskari-ai',
    index: 3,
    title: 'SANSKARI AI',
    category: 'Desktop AI',
    status: 'Built',
    summary: 'Voice conversations, desktop automation & screen AI.',
    stack: 'PYTHON • GEMINI LIVE • LIVEKIT • PYQT6 • SQLITE',
    accent: '#8b5cf6',
    accentName: 'purple',
    pos: [0.94, 2.06, 0.12],
  },
  {
    id: 'project-calculator-app',
    index: 4,
    title: 'CALCULATOR APP',
    category: 'Desktop App',
    status: 'Built',
    summary: 'Scientific, financial, health, unit, voice & AI utilities.',
    stack: 'PYTHON • CUSTOMTKINTER • SQLITE • SYMPY',
    accent: '#f59e0b',
    accentName: 'cyan',
    pos: [-0.48, 1.32, 0.12],
  },
  {
    id: 'project-futureverse',
    index: 5,
    title: 'FUTUREVERSE',
    category: '3D Web',
    status: 'In Development',
    summary: 'Interactive 3D developer workspace & smart navigation.',
    stack: 'REACT • THREE.JS • R3F • GSAP • TAILWIND',
    accent: '#38bdf8',
    accentName: 'purple',
    pos: [0.48, 1.32, 0.12],
  },
];

/**
 * 7. PROJECT SHOWCASE WALL REDESIGN (Right Wall):
 * - 5 high-end futuristic product showcase screens with layered glass & silver bezels
 * - Project thumbnails, titles, status & tech stacks with hover lift/glow
 */
export default function ProjectsZone({
  isInside = false,
  hoveredId = null,
  onHover,
  onSelect,
}) {
  const halfW = ROOM_DIMENSIONS.width / 2;
  const cardRefs = useRef([]);
  const borderRefs = useRef([]);

  const textures = useMemo(
    () => PORTFOLIO_PROJECTS.map((proj) => createProjectHoloTexture(proj)),
    []
  );

  useEffect(() => {
    return () => {
      textures.forEach((t) => t.dispose());
    };
  }, [textures]);

  const isAnyProjectHovered =
    hoveredId === 'projects' || Boolean(hoveredId?.startsWith('project-'));

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const pulse = 1.4 + Math.sin(clock.getElapsedTime() * 2.2) * 0.35;
    PORTFOLIO_PROJECTS.forEach((proj, idx) => {
      const cardActive = isAnyProjectHovered && (hoveredId === 'projects' || hoveredId === proj.id);
      const mat = borderRefs.current[idx];
      if (mat) mat.emissiveIntensity = cardActive ? 3.0 : pulse;
      const grp = cardRefs.current[idx];
      if (grp) {
        grp.position.z = THREE.MathUtils.lerp(
          grp.position.z,
          cardActive ? 0.165 : 0.12,
          1 - Math.exp(-10 * delta)
        );
      }
    });
  });

  return (
    <group
      name="projects-zone"
      position={[halfW - 0.025, 0, 0]}
      rotation={[0, -Math.PI / 2, 0]}
    >
      {/* Architectural Wall Backing Rail */}
      <mesh position={[0, 1.7, 0.008]} receiveShadow>
        <boxGeometry args={[2.86, 1.66, 0.018]} />
        <meshStandardMaterial color="#11182b" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.87, 0.016]}>
        <boxGeometry args={[2.8, 0.014, 0.012]} />
        <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={2.0} />
      </mesh>

      {PORTFOLIO_PROJECTS.map((proj, idx) => {
        const cardHighlighted = hoveredId === 'projects' || hoveredId === proj.id;
        return (
          <InteractiveObject
            key={proj.id}
            id={proj.id}
            label={`${proj.title} (${proj.category})`}
            accent={proj.accentName}
            enabled={isInside}
            hoveredId={hoveredId}
            onHover={onHover}
            onSelect={onSelect}
            tooltipPosition={[proj.pos[0], proj.pos[1] - 0.34, 0.24]}
          >
            <group
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              position={proj.pos}
            >
              {/* Cantilevered Brushed Silver Arm */}
              <mesh position={[0, 0, -0.05]}>
                <boxGeometry args={[0.22, 0.07, 0.1]} />
                <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.8} />
              </mesh>
              {/* Bevelled Titanium Frame */}
              <mesh castShadow receiveShadow>
                <boxGeometry args={[0.84, 0.54, 0.026]} />
                <meshStandardMaterial color="#0b101b" roughness={0.42} metalness={0.72} />
              </mesh>
              {/* Silver Corner Accents */}
              <mesh position={[0, 0.275, 0.004]}>
                <boxGeometry args={[0.34, 0.012, 0.028]} />
                <meshStandardMaterial color="#94a3b8" roughness={0.3} metalness={0.88} />
              </mesh>
              {/* Animated Glowing Rim */}
              <mesh position={[0, 0, 0.011]}>
                <boxGeometry args={[0.8, 0.5, 0.008]} />
                <meshStandardMaterial
                  ref={(el) => {
                    borderRefs.current[idx] = el;
                  }}
                  color={proj.accent}
                  emissive={proj.accent}
                  emissiveIntensity={1.6}
                />
              </mesh>
              {/* Anti-Glare Holographic Project Display Screen */}
              <mesh position={[0, 0, 0.018]}>
                <planeGeometry args={[0.76, 0.46]} />
                <meshStandardMaterial
                  map={textures[idx]}
                  emissiveMap={textures[idx]}
                  emissive="#ffffff"
                  emissiveIntensity={cardHighlighted ? 1.15 : 0.88}
                  transparent
                  opacity={0.98}
                  roughness={0.94}
                  metalness={0.0}
                />
              </mesh>
            </group>
          </InteractiveObject>
        );
      })}
    </group>
  );
}
