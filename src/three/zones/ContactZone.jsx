import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import InteractiveObject from '../InteractiveObject';
import { createContactTerminalTexture } from '../proceduralTextures';

/**
 * 10. CONTACT CORNER REDESIGN:
 * - Sleek brushed-silver & midnight titanium communication terminal
 * - Levitating futuristic smartphone
 * - Animated communication pulse ring & glowing Email, GitHub, LinkedIn icons
 */
export default function ContactZone({
  isInside = false,
  hoveredId = null,
  onHover,
  onSelect,
}) {
  const phoneRef = useRef(null);
  const iconsRef = useRef(null);
  const pulseRingRef = useRef(null);
  const terminalTex = useMemo(() => createContactTerminalTexture(), []);

  useEffect(() => {
    return () => {
      terminalTex.dispose();
    };
  }, [terminalTex]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (phoneRef.current) {
      phoneRef.current.position.y = 1.03 + Math.sin(t * 2.1) * 0.025;
      phoneRef.current.rotation.y = Math.sin(t * 0.9) * 0.2;
    }
    if (iconsRef.current) {
      iconsRef.current.position.y = 1.4 + Math.cos(t * 1.8) * 0.018;
    }
    if (pulseRingRef.current) {
      const s = 1 + (Math.sin(t * 2.6) * 0.15 + 0.15);
      pulseRingRef.current.scale.set(s, s, 1);
    }
  });

  const isHovered = hoveredId === 'phone';

  return (
    <group
      name="contact-zone"
      position={[2.35, 0, 2.38]}
      rotation={[0, -Math.PI * 0.75, 0]}
    >
      <InteractiveObject
        id="phone"
        label="Contact Terminal & Smartphone"
        accent="cyan"
        enabled={isInside}
        hoveredId={hoveredId}
        onHover={onHover}
        onSelect={onSelect}
        tooltipPosition={[0, 1.66, 0]}
      >
        <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.94, 0.06, 0.5]} />
          <meshStandardMaterial color="#0b101b" roughness={0.38} metalness={0.68} />
        </mesh>
        <mesh position={[0, 0.062, 0]}>
          <boxGeometry args={[0.88, 0.01, 0.44]} />
          <meshStandardMaterial
            color="#00d4ff"
            emissive="#00d4ff"
            emissiveIntensity={isHovered ? 3.2 : 1.9}
          />
        </mesh>

        <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.84, 0.76, 0.38]} />
          <meshStandardMaterial color="#11182b" roughness={0.42} metalness={0.42} />
        </mesh>

        <mesh position={[0, 0.835, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.03, 0.46]} />
          <meshStandardMaterial color="#1e293b" roughness={0.28} metalness={0.78} />
        </mesh>

        {/* Angled Glass Communication Terminal */}
        <group position={[0.16, 1.0, -0.02]} rotation={[-0.38, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.48, 0.31, 0.024]} />
            <meshStandardMaterial color="#090d16" roughness={0.28} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0, 0.014]}>
            <planeGeometry args={[0.44, 0.27]} />
            <meshStandardMaterial
              map={terminalTex}
              emissiveMap={terminalTex}
              emissive="#ffffff"
              emissiveIntensity={isHovered ? 1.25 : 0.92}
              roughness={0.16}
            />
          </mesh>
        </group>

        {/* Magnetic Pad & Animated Pulse Ring */}
        <group position={[-0.24, 0.855, 0.05]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.085, 0.095, 0.016, 24]} />
            <meshStandardMaterial color="#0f172a" roughness={0.28} metalness={0.86} />
          </mesh>
          <mesh ref={pulseRingRef} position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.07, 0.0035, 8, 28]} />
            <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={2.6} />
          </mesh>
        </group>

        {/* Floating Smartphone */}
        <group ref={phoneRef} position={[-0.24, 1.03, 0.05]}>
          <mesh castShadow>
            <boxGeometry args={[0.088, 0.172, 0.01]} />
            <meshStandardMaterial color="#0b101b" roughness={0.2} metalness={0.88} />
          </mesh>
          <mesh position={[0, 0, 0.006]}>
            <planeGeometry args={[0.078, 0.156]} />
            <meshStandardMaterial
              color="#00d4ff"
              emissive="#0ea5e9"
              emissiveIntensity={isHovered ? 2.1 : 1.15}
            />
          </mesh>
        </group>

        {/* Floating Email, GitHub & LinkedIn 3D Emblems */}
        <group ref={iconsRef} position={[0, 1.4, -0.02]}>
          <mesh position={[-0.24, 0, 0]}>
            <boxGeometry args={[0.11, 0.075, 0.018]} />
            <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={1.7} />
          </mesh>
          <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.018, 8]} />
            <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={1.85} />
          </mesh>
          <mesh position={[0.24, 0, 0]}>
            <boxGeometry args={[0.09, 0.09, 0.018]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.7} />
          </mesh>
        </group>
      </InteractiveObject>
    </group>
  );
}
