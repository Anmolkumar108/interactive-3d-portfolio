import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ROOM_DIMENSIONS } from '../data/roomConfig';

/**
 * Realistic futuristic main entrance door mounted in the carved +Z doorway:
 * - Stationary anodized metal frame & floor threshold
 * - Hinged door slab with frosted LED glass slit, brushed steel handle & kickplate
 * - Smooth GSAP swing-open animation when entering the studio
 */
export default function EntranceDoor({ isOpen = false, onEnterClick, canEnterOutside = false }) {
  const hingeRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const doorWidth = 1.08;
  const doorHeight = 2.26;
  const frameDepth = 0.18;
  const wallZ = ROOM_DIMENSIONS.depth / 2 + ROOM_DIMENSIONS.wallThickness / 2;

  useEffect(() => {
    if (!hingeRef.current) return;
    gsap.to(hingeRef.current.rotation, {
      y: isOpen ? -Math.PI * 0.54 : 0,
      duration: 1.05,
      ease: 'power3.inOut',
    });
  }, [isOpen]);

  useEffect(() => {
    if (!canEnterOutside) {
      document.body.style.cursor = 'auto';
      return undefined;
    }
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered, canEnterOutside]);

  return (
    <group
      name="entrance-door"
      position={[0, 0, wallZ]}
      rotation={[0, Math.PI, 0]}
    >
      {/* Stationary Door Frame: Left, Right, Top */}
      <mesh position={[-doorWidth / 2 - 0.04, doorHeight / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.08, doorHeight, frameDepth]} />
        <meshStandardMaterial color="#0b101b" roughness={0.38} metalness={0.72} />
      </mesh>
      <mesh position={[doorWidth / 2 + 0.04, doorHeight / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.08, doorHeight, frameDepth]} />
        <meshStandardMaterial color="#0b101b" roughness={0.38} metalness={0.72} />
      </mesh>
      <mesh position={[0, doorHeight + 0.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[doorWidth + 0.16, 0.08, frameDepth]} />
        <meshStandardMaterial color="#0b101b" roughness={0.38} metalness={0.72} />
      </mesh>

      {/* Floor Threshold Plate */}
      <mesh position={[0, 0.008, 0]} receiveShadow>
        <boxGeometry args={[doorWidth + 0.12, 0.016, frameDepth + 0.04]} />
        <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.8} />
      </mesh>

      {/* Hinged Door Leaf Pivot (hinged at -doorWidth/2) */}
      <group
        ref={hingeRef}
        position={[-doorWidth / 2, 0, 0]}
        onPointerOver={(e) => {
          if (!canEnterOutside) return;
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          if (!canEnterOutside) return;
          e.stopPropagation();
          onEnterClick?.();
        }}
      >
        <group position={[doorWidth / 2, 0, 0]}>
          {/* Main Door Slab */}
          <mesh position={[0, doorHeight / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[doorWidth, doorHeight - 0.01, 0.058]} />
            <meshStandardMaterial
              color={hovered && canEnterOutside ? '#1c263e' : '#151c2e'}
              roughness={0.46}
              metalness={0.3}
            />
          </mesh>

          {/* Recessed Inner Panel (both sides visible) */}
          <mesh position={[-0.08, doorHeight / 2, 0]} receiveShadow>
            <boxGeometry args={[0.68, 1.92, 0.068]} />
            <meshStandardMaterial color="#101626" roughness={0.55} metalness={0.22} />
          </mesh>

          {/* Vertical Frosted Glass Slit */}
          <mesh position={[0.34, doorHeight / 2 + 0.04, 0]}>
            <boxGeometry args={[0.1, 1.72, 0.066]} />
            <meshPhysicalMaterial
              color="#bae6fd"
              roughness={0.2}
              metalness={0.05}
              transparent
              opacity={0.68}
            />
          </mesh>

          {/* Glowing Cyan Edge Trim along Glass Slit (visible inside & outside) */}
          <mesh position={[0.275, doorHeight / 2 + 0.04, 0]}>
            <boxGeometry args={[0.014, 1.72, 0.072]} />
            <meshStandardMaterial
              color="#00d4ff"
              emissive="#00d4ff"
              emissiveIntensity={hovered && canEnterOutside ? 3.4 : 2.4}
            />
          </mesh>

          {/* Interior & Exterior Brushed Stainless Handles */}
          {[-0.044, 0.044].map((zOff, idx) => (
            <group key={idx} position={[-0.41, 1.04, zOff]}>
              <mesh castShadow>
                <boxGeometry args={[0.045, 0.16, 0.012]} />
                <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.85} />
              </mesh>
              <mesh
                position={[0.06, 0.03, zOff > 0 ? 0.025 : -0.025]}
                castShadow
              >
                <boxGeometry args={[0.13, 0.018, 0.022]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.22} metalness={0.9} />
              </mesh>
              <mesh position={[0, -0.04, zOff > 0 ? 0.008 : -0.008]}>
                <boxGeometry args={[0.014, 0.014, 0.008]} />
                <meshStandardMaterial
                  color="#00d4ff"
                  emissive="#00d4ff"
                  emissiveIntensity={2.5}
                />
              </mesh>
            </group>
          ))}

          {/* Stainless Bottom Kickplate */}
          <mesh position={[0, 0.1, 0]}>
            <boxGeometry args={[doorWidth - 0.04, 0.18, 0.064]} />
            <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.75} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
