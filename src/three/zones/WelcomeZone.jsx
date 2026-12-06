import { useEffect, useMemo, useRef } from 'react';
import { Sparkles } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import gsap from 'gsap';
import InteractiveObject from '../InteractiveObject';
import { createWelcomeHoloTexture } from '../proceduralTextures';

/**
 * 3. WELCOME DISPLAY REDESIGN:
 * - Multi-layered floating holographic interface with depth & glassmorphism
 * - Animated neon typography: ANMOL KUMAR / ASPIRING FULL-STACK DEVELOPER / FUTUREVERSE
 * - GSAP entrance animation when entering the studio + ambient particles
 */
export default function WelcomeZone({
  isInside = false,
  hoveredId = null,
  onHover,
  onSelect,
}) {
  const holoGroupRef = useRef(null);
  const ringRef = useRef(null);
  const welcomeTex = useMemo(() => createWelcomeHoloTexture(), []);

  useEffect(() => {
    return () => {
      welcomeTex.dispose();
    };
  }, [welcomeTex]);

  // Smooth GSAP entrance scale/fade-up when visitor enters the room
  useEffect(() => {
    if (!isInside || !holoGroupRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        holoGroupRef.current.scale,
        { x: 0.82, y: 0.82, z: 0.82 },
        { x: 1, y: 1, z: 1, duration: 1.05, ease: 'power3.out' }
      );
    });
    return () => ctx.revert();
  }, [isInside]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (holoGroupRef.current) {
      holoGroupRef.current.position.y = 2.26 + Math.sin(t * 1.35) * 0.024;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.35;
    }
  });

  const isHovered = hoveredId === 'welcome';

  return (
    <group name="welcome-zone">
      {/* Subtle Ambient Cyan & Violet Particles */}
      <Sparkles
        position={[0, 1.85, -0.45]}
        count={48}
        scale={[3.8, 1.6, 2.5]}
        size={1.65}
        speed={0.26}
        opacity={0.55}
        color="#00d4ff"
      />

      {/* Sleek Brushed Silver Suspension Rods */}
      {[-0.74, 0.74].map((xPos, idx) => (
        <mesh key={idx} position={[xPos, 2.88, -0.58]}>
          <cylinderGeometry args={[0.004, 0.004, 0.62, 8]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.28} metalness={0.88} />
        </mesh>
      ))}

      <InteractiveObject
        id="welcome"
        label="Anmol Kumar — Welcome Hologram"
        accent="cyan"
        enabled={isInside}
        hoveredId={hoveredId}
        onHover={onHover}
        onSelect={onSelect}
        tooltipPosition={[0, 1.8, -0.58]}
      >
        <group ref={holoGroupRef} position={[0, 2.26, -0.58]}>
          {/* Layer 1 (Back): Etched Translucent Glass Backing Plate */}
          <mesh position={[0, 0, -0.025]}>
            <boxGeometry args={[1.76, 0.7, 0.014]} />
            <meshPhysicalMaterial
              color="#0b1529"
              roughness={0.14}
              metalness={0.18}
              transparent
              opacity={0.52}
            />
          </mesh>

          {/* Layer 2 (Mid): Rotating Holographic Telemetry Halo behind Typography */}
          <mesh ref={ringRef} position={[0, 0, -0.01]}>
            <torusGeometry args={[0.29, 0.004, 8, 40]} />
            <meshStandardMaterial
              color="#8b5cf6"
              emissive="#8b5cf6"
              emissiveIntensity={isHovered ? 3.2 : 1.9}
            />
          </mesh>

          {/* Layer 3 (Front): Main Holographic Interface Plane */}
          <mesh position={[0, 0, 0.012]}>
            <planeGeometry args={[1.64, 0.64]} />
            <meshStandardMaterial
              map={welcomeTex}
              emissiveMap={welcomeTex}
              emissive="#ffffff"
              emissiveIntensity={isHovered ? 1.25 : 0.92}
              transparent
              opacity={0.94}
              roughness={0.14}
              side={2}
            />
          </mesh>

          {/* Top & Bottom Titanium Emitter Bars */}
          <mesh position={[0, 0.35, 0]} castShadow>
            <boxGeometry args={[1.8, 0.028, 0.048]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.85} />
          </mesh>
          <mesh position={[0, -0.35, 0]} castShadow>
            <boxGeometry args={[1.8, 0.028, 0.048]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.85} />
          </mesh>

          {/* Glowing Cyan/Purple Edge Strips */}
          <mesh position={[0, 0.333, 0]}>
            <boxGeometry args={[1.74, 0.008, 0.052]} />
            <meshStandardMaterial
              color="#00d4ff"
              emissive="#00d4ff"
              emissiveIntensity={isHovered ? 3.2 : 2.2}
            />
          </mesh>
          <mesh position={[0, -0.333, 0]}>
            <boxGeometry args={[1.74, 0.008, 0.052]} />
            <meshStandardMaterial
              color="#8b5cf6"
              emissive="#8b5cf6"
              emissiveIntensity={isHovered ? 3.2 : 2.2}
            />
          </mesh>

          {/* Brushed Silver Corner Brackets */}
          {[
            [-0.86, 0.33],
            [0.86, 0.33],
            [-0.86, -0.33],
            [0.86, -0.33],
          ].map(([bx, by], idx) => (
            <mesh key={idx} position={[bx, by, 0.008]}>
              <boxGeometry args={[0.06, 0.06, 0.036]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.9} />
            </mesh>
          ))}
        </group>
      </InteractiveObject>
    </group>
  );
}
