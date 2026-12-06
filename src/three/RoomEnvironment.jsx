import { useEffect, useMemo, useRef } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ROOM_DIMENSIONS, ROOM_PALETTE } from '../data/roomConfig';
import {
  createFloorTextures,
  createNeonPlaqueTexture,
  createRugTexture,
  createWallTexture,
} from './proceduralTextures';

/**
 * Luxury futuristic 3D developer studio architecture:
 * - Reflective slate floor with large woven workstation area rug
 * - Detailed charcoal-navy textured walls & baseboards
 * - Recessed ceiling coffer with 3 luminous LED panels & cyan/purple coves
 * - Back acoustic slat feature wall with neon FUTUREVERSE header plaque
 * - Attractive entrance pilasters, smart access keypad & vertical light bars
 */
export default function RoomEnvironment({ lightsOn = true }) {
  const { width, depth, height, wallThickness } = ROOM_DIMENSIONS;
  const halfW = width / 2;
  const halfD = depth / 2;

  const floorTextures = useMemo(() => createFloorTextures(), []);
  const wallTexture = useMemo(() => createWallTexture(), []);
  const rugTexture = useMemo(() => createRugTexture(), []);
  const studioPlaqueTex = useMemo(
    () => createNeonPlaqueTexture('FUTUREVERSE', 'ARCHITECTURAL DEV STUDIO'),
    []
  );
  const coveMatRefs = useRef([]);
  const ceilingPanelMatRefs = useRef([]);

  useEffect(() => {
    return () => {
      floorTextures.map.dispose();
      floorTextures.bumpMap.dispose();
      wallTexture.dispose();
      rugTexture.dispose();
      studioPlaqueTex.dispose();
    };
  }, [floorTextures, wallTexture, rugTexture, studioPlaqueTex]);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const alpha = 1 - Math.exp(-6.5 * delta);
    const targetCove = lightsOn ? 2.15 + Math.sin(clock.getElapsedTime() * 1.4) * 0.4 : 0.42;
    const targetCeiling = lightsOn ? 1.6 : 0.06;

    coveMatRefs.current.forEach((mat) => {
      if (mat) mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, targetCove, alpha);
    });
    ceilingPanelMatRefs.current.forEach((mat) => {
      if (mat) mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, targetCeiling, alpha);
    });
  });

  const slats = useMemo(() => {
    const count = 23;
    const spacing = 0.135;
    const startX = -((count - 1) * spacing) / 2;
    return Array.from({ length: count }, (_, i) => startX + i * spacing);
  }, []);

  return (
    <group name="room-architecture">
      {/* Subtle Reflective Slate Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[width, depth]} />
        <MeshReflectorMaterial
          resolution={256}
          blur={[240, 90]}
          mixBlur={1}
          mixStrength={14}
          roughness={0.52}
          depthScale={0.22}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#171f33"
          metalness={0.28}
          map={floorTextures.map}
          bumpMap={floorTextures.bumpMap}
          bumpScale={0.012}
        />
      </mesh>

      {/* Large Premium Dark Area Rug under Desk & Gaming Chair */}
      <group position={[0, 0, -1.58]}>
        {/* Outer Charcoal Trim Border */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} receiveShadow>
          <planeGeometry args={[3.56, 2.62]} />
          <meshStandardMaterial color="#182136" roughness={0.94} metalness={0.04} />
        </mesh>
        {/* Main Woven Dark Rug Surface */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.007, 0]} receiveShadow>
          <planeGeometry args={[3.42, 2.48]} />
          <meshStandardMaterial map={rugTexture} roughness={0.95} metalness={0.02} />
        </mesh>
      </group>

      {/* Ceiling Base */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, height, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial
          color={ROOM_PALETTE.ceilingDark}
          roughness={0.82}
          metalness={0.06}
        />
      </mesh>

      {/* Architectural Ceiling Coffer & Recessed Luminous LED Panels */}
      <group position={[0, height - 0.06, 0]}>
        {/* Perimeter Drop Beams */}
        <mesh position={[0, 0, -2.65]}>
          <boxGeometry args={[width - 0.4, 0.12, 0.48]} />
          <meshStandardMaterial color="#131a2c" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0, 2.65]}>
          <boxGeometry args={[width - 0.4, 0.12, 0.48]} />
          <meshStandardMaterial color="#131a2c" roughness={0.65} />
        </mesh>
        <mesh position={[-2.65, 0, 0]}>
          <boxGeometry args={[0.48, 0.12, depth - 1.3]} />
          <meshStandardMaterial color="#131a2c" roughness={0.65} />
        </mesh>
        <mesh position={[2.65, 0, 0]}>
          <boxGeometry args={[0.48, 0.12, depth - 1.3]} />
          <meshStandardMaterial color="#131a2c" roughness={0.65} />
        </mesh>

        {/* Cross Architectural Ceiling Ribs */}
        <mesh position={[0, 0.015, -0.8]}>
          <boxGeometry args={[4.8, 0.07, 0.18]} />
          <meshStandardMaterial color="#161f33" roughness={0.6} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.015, 0.8]}>
          <boxGeometry args={[4.8, 0.07, 0.18]} />
          <meshStandardMaterial color="#161f33" roughness={0.6} metalness={0.2} />
        </mesh>

        {/* 3 Recessed Ceiling Ambient LED Light Panels */}
        {[-1.65, 0, 1.65].map((zPos, i) => (
          <group key={i} position={[0, 0.045, zPos]}>
            <mesh>
              <boxGeometry args={[2.3, 0.02, 0.56]} />
              <meshStandardMaterial color="#0d1322" roughness={0.5} metalness={0.5} />
            </mesh>
            <mesh position={[0, -0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[2.16, 0.46]} />
              <meshStandardMaterial
                ref={(el) => {
                  ceilingPanelMatRefs.current[i] = el;
                }}
                color="#e0f2fe"
                emissive="#bae6fd"
                emissiveIntensity={1.6}
                roughness={0.2}
              />
            </mesh>
          </group>
        ))}

        {/* Cyan & Purple Perimeter LED Cove Strips (subtle animated pulse) */}
        <mesh position={[0, -0.055, -2.4]}>
          <boxGeometry args={[4.9, 0.016, 0.022]} />
          <meshStandardMaterial
            ref={(el) => {
              coveMatRefs.current[0] = el;
            }}
            color="#00d4ff"
            emissive="#00d4ff"
            emissiveIntensity={2.5}
          />
        </mesh>
        <mesh position={[0, -0.055, 2.4]}>
          <boxGeometry args={[4.9, 0.016, 0.022]} />
          <meshStandardMaterial
            ref={(el) => {
              coveMatRefs.current[1] = el;
            }}
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={2.3}
          />
        </mesh>
        <mesh position={[-2.4, -0.055, 0]}>
          <boxGeometry args={[0.022, 0.016, 4.8]} />
          <meshStandardMaterial
            ref={(el) => {
              coveMatRefs.current[2] = el;
            }}
            color="#00d4ff"
            emissive="#00d4ff"
            emissiveIntensity={2.1}
          />
        </mesh>
        <mesh position={[2.4, -0.055, 0]}>
          <boxGeometry args={[0.022, 0.016, 4.8]} />
          <meshStandardMaterial
            ref={(el) => {
              coveMatRefs.current[3] = el;
            }}
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={2.1}
          />
        </mesh>
      </group>

      {/* 4 Textured Architectural Walls */}
      <mesh position={[0, height / 2, -halfD - wallThickness / 2]} receiveShadow>
        <boxGeometry args={[width + wallThickness * 2, height, wallThickness]} />
        <meshStandardMaterial map={wallTexture} roughness={0.82} metalness={0.08} />
      </mesh>
      {/* Entrance Wall (+Z) carved with 1.08m x 2.26m doorway opening */}
      <mesh position={[-1.95, height / 2, halfD + wallThickness / 2]} receiveShadow>
        <boxGeometry args={[2.82, height, wallThickness]} />
        <meshStandardMaterial map={wallTexture} roughness={0.82} metalness={0.08} />
      </mesh>
      <mesh position={[1.95, height / 2, halfD + wallThickness / 2]} receiveShadow>
        <boxGeometry args={[2.82, height, wallThickness]} />
        <meshStandardMaterial map={wallTexture} roughness={0.82} metalness={0.08} />
      </mesh>
      <mesh position={[0, 2.73, halfD + wallThickness / 2]} receiveShadow>
        <boxGeometry args={[1.08, 0.94, wallThickness]} />
        <meshStandardMaterial map={wallTexture} roughness={0.82} metalness={0.08} />
      </mesh>
      <mesh position={[-halfW - wallThickness / 2, height / 2, 0]} receiveShadow>
        <boxGeometry args={[wallThickness, height, depth]} />
        <meshStandardMaterial map={wallTexture} roughness={0.82} metalness={0.08} />
      </mesh>
      <mesh position={[halfW + wallThickness / 2, height / 2, 0]} receiveShadow>
        <boxGeometry args={[wallThickness, height, depth]} />
        <meshStandardMaterial map={wallTexture} roughness={0.82} metalness={0.08} />
      </mesh>

      {/* Baseboard Perimeter Trims */}
      <mesh position={[0, 0.055, -halfD + 0.015]} receiveShadow>
        <boxGeometry args={[width, 0.11, 0.03]} />
        <meshStandardMaterial color={ROOM_PALETTE.trimDark} roughness={0.5} metalness={0.25} />
      </mesh>
      <mesh position={[-halfW + 0.015, 0.055, 0]} receiveShadow>
        <boxGeometry args={[0.03, 0.11, depth]} />
        <meshStandardMaterial color={ROOM_PALETTE.trimDark} roughness={0.5} metalness={0.25} />
      </mesh>
      <mesh position={[halfW - 0.015, 0.055, 0]} receiveShadow>
        <boxGeometry args={[0.03, 0.11, depth]} />
        <meshStandardMaterial color={ROOM_PALETTE.trimDark} roughness={0.5} metalness={0.25} />
      </mesh>

      {/* Back Wall Acoustic Slat Feature & Glowing FUTUREVERSE Plaque */}
      <group position={[0, 1.56, -halfD + 0.03]}>
        <mesh receiveShadow>
          <boxGeometry args={[3.3, 2.55, 0.03]} />
          <meshStandardMaterial color="#090d16" roughness={0.88} />
        </mesh>

        {slats.map((xPos) => (
          <mesh key={xPos} position={[xPos, 0, 0.025]} castShadow receiveShadow>
            <boxGeometry args={[0.055, 2.5, 0.035]} />
            <meshStandardMaterial color="#1d263b" roughness={0.46} metalness={0.24} />
          </mesh>
        ))}

        {/* Flanking Vertical Cyan & Purple Backlight Channels */}
        <mesh position={[-1.68, 0, 0.015]}>
          <boxGeometry args={[0.024, 2.52, 0.02]} />
          <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={2.8} />
        </mesh>
        <mesh position={[1.68, 0, 0.015]}>
          <boxGeometry args={[0.024, 2.52, 0.02]} />
          <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={2.8} />
        </mesh>

        {/* Illuminated Studio Nameplate high above monitors */}
        <group position={[0, 0.96, 0.06]}>
          <mesh castShadow>
            <boxGeometry args={[1.36, 0.3, 0.03]} />
            <meshStandardMaterial color="#0d1322" roughness={0.35} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.017]}>
            <planeGeometry args={[1.3, 0.26]} />
            <meshStandardMaterial
              map={studioPlaqueTex}
              emissiveMap={studioPlaqueTex}
              emissive="#ffffff"
              emissiveIntensity={1.15}
              roughness={0.2}
            />
          </mesh>
        </group>
      </group>

      {/* Entrance Wall Architectural Pilasters & Smart Access Keypad */}
      <group position={[0, 0, halfD - 0.04]}>
        {/* Left & Right Framing Pilasters */}
        <mesh position={[-0.95, height / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.22, height, 0.08]} />
          <meshStandardMaterial color="#1b2439" roughness={0.55} metalness={0.25} />
        </mesh>
        <mesh position={[0.95, height / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.22, height, 0.08]} />
          <meshStandardMaterial color="#1b2439" roughness={0.55} metalness={0.25} />
        </mesh>

        {/* Vertical Entrance Accent LED Strips */}
        <mesh position={[-0.83, 1.45, -0.02]}>
          <boxGeometry args={[0.015, 2.35, 0.015]} />
          <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={2.4} />
        </mesh>
        <mesh position={[0.83, 1.45, -0.02]}>
          <boxGeometry args={[0.015, 2.35, 0.015]} />
          <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={2.4} />
        </mesh>

        {/* Smart Access Security Pad next to Door */}
        <group position={[-0.95, 1.32, -0.048]}>
          <mesh>
            <boxGeometry args={[0.11, 0.18, 0.018]} />
            <meshStandardMaterial color="#0b101b" roughness={0.3} metalness={0.8} />
          </mesh>
          <mesh position={[0, 0.02, -0.01]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.075, 0.08]} />
            <meshStandardMaterial
              color="#00d4ff"
              emissive="#00d4ff"
              emissiveIntensity={1.5}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
