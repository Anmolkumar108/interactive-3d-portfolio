import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DESK_CONFIG } from '../data/roomConfig';
import { createDeskSurfaceTexture } from './proceduralTextures';

/**
 * Premium luxury developer workstation desk with smooth Light ON/OFF LED response.
 */
export default function DeveloperDesk({ lightsOn = true }) {
  const { position, width, depth, height, topThickness } = DESK_CONFIG;
  const surfaceTex = useMemo(() => createDeskSurfaceTexture(), []);
  const ledLeftRef = useRef(null);
  const ledRightRef = useRef(null);

  const cableGeometries = useMemo(() => {
    const curveA = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.05, height - 0.02, -0.34),
      new THREE.Vector3(0.18, height - 0.18, -0.32),
      new THREE.Vector3(0.65, height - 0.2, -0.36),
      new THREE.Vector3(0.95, 0.35, -0.38),
      new THREE.Vector3(1.02, 0.04, -0.4),
    ]);
    const curveB = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.22, height - 0.02, -0.34),
      new THREE.Vector3(-0.1, height - 0.22, -0.34),
      new THREE.Vector3(0.05, height - 0.14, -0.34),
    ]);
    return {
      powerDrop: new THREE.TubeGeometry(curveA, 20, 0.009, 8, false),
      displayLoop: new THREE.TubeGeometry(curveB, 16, 0.007, 8, false),
    };
  }, [height]);

  useEffect(() => {
    return () => {
      surfaceTex.dispose();
      cableGeometries.powerDrop.dispose();
      cableGeometries.displayLoop.dispose();
    };
  }, [surfaceTex, cableGeometries]);

  useFrame((_, rawDelta) => {
    const alpha = 1 - Math.exp(-6.5 * Math.min(rawDelta, 0.05));
    const target = lightsOn ? 2.8 : 0.72;
    if (ledLeftRef.current) {
      ledLeftRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        ledLeftRef.current.emissiveIntensity,
        target,
        alpha
      );
    }
    if (ledRightRef.current) {
      ledRightRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        ledRightRef.current.emissiveIntensity,
        target,
        alpha
      );
    }
  });

  const legHeight = height - topThickness;
  const legOffsetX = width / 2 - 0.14;
  const legOffsetZ = depth / 2 - 0.11;

  return (
    <group name="developer-desk" position={position}>
      {/* Main Tabletop */}
      <mesh position={[0, height - topThickness / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, topThickness, depth]} />
        <meshStandardMaterial map={surfaceTex} roughness={0.34} metalness={0.2} />
      </mesh>

      {/* Bevelled Brushed Metal Front Accent Trim */}
      <mesh position={[0, height - topThickness / 2, depth / 2 + 0.004]}>
        <boxGeometry args={[width, 0.014, 0.008]} />
        <meshStandardMaterial color="#475569" roughness={0.3} metalness={0.8} />
      </mesh>

      {/* Recessed Cable Grommet */}
      <mesh position={[0.02, height + 0.002, -0.34]} receiveShadow>
        <cylinderGeometry args={[0.038, 0.038, 0.006, 20]} />
        <meshStandardMaterial color="#0b101b" roughness={0.4} metalness={0.7} />
      </mesh>

      {/* Steel Support Frame Legs */}
      {[
        [-legOffsetX, legHeight / 2, -legOffsetZ],
        [legOffsetX, legHeight / 2, -legOffsetZ],
        [-legOffsetX, legHeight / 2, legOffsetZ],
        [legOffsetX, legHeight / 2, legOffsetZ],
      ].map(([lx, ly, lz], idx) => (
        <mesh key={idx} position={[lx, ly, lz]} castShadow receiveShadow>
          <boxGeometry args={[0.06, legHeight, 0.06]} />
          <meshStandardMaterial color="#101624" roughness={0.38} metalness={0.78} />
        </mesh>
      ))}

      {/* Lower Side Braces */}
      <mesh position={[-legOffsetX, 0.11, 0]} castShadow>
        <boxGeometry args={[0.042, 0.042, depth - 0.2]} />
        <meshStandardMaterial color="#101624" roughness={0.38} metalness={0.78} />
      </mesh>
      <mesh position={[legOffsetX, 0.11, 0]} castShadow>
        <boxGeometry args={[0.042, 0.042, depth - 0.2]} />
        <meshStandardMaterial color="#101624" roughness={0.38} metalness={0.78} />
      </mesh>

      {/* Rear Cable Management Tray */}
      <mesh position={[0, height - 0.13, -depth / 2 + 0.12]} castShadow>
        <boxGeometry args={[width - 0.34, 0.075, 0.11]} />
        <meshStandardMaterial color="#0b101b" roughness={0.48} metalness={0.65} />
      </mesh>

      {/* Under-Desk Curved Cables */}
      <mesh geometry={cableGeometries.powerDrop} castShadow>
        <meshStandardMaterial color="#0f172a" roughness={0.6} metalness={0.2} />
      </mesh>
      <mesh geometry={cableGeometries.displayLoop}>
        <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.2} />
      </mesh>

      {/* Large Luxury Stitched Desk Mat with Subtle Cyan Edge */}
      <group position={[0.02, height + 0.003, 0.13]}>
        <mesh receiveShadow>
          <boxGeometry args={[1.38, 0.004, 0.49]} />
          <meshStandardMaterial
            color="#00d4ff"
            emissive="#00d4ff"
            emissiveIntensity={0.65}
            roughness={0.4}
          />
        </mesh>
        <mesh position={[0, 0.002, 0]} receiveShadow>
          <boxGeometry args={[1.36, 0.005, 0.47]} />
          <meshStandardMaterial color="#090d18" roughness={0.93} metalness={0.04} />
        </mesh>
      </group>

      {/* Dual-Tone Under-Desk Rear LED Strips */}
      <mesh position={[-(width - 0.32) / 4, height - topThickness - 0.012, -depth / 2 + 0.03]}>
        <boxGeometry args={[(width - 0.34) / 2, 0.012, 0.018]} />
        <meshStandardMaterial ref={ledLeftRef} color="#00d4ff" emissive="#00d4ff" emissiveIntensity={2.8} />
      </mesh>
      <mesh position={[(width - 0.32) / 4, height - topThickness - 0.012, -depth / 2 + 0.03]}>
        <boxGeometry args={[(width - 0.34) / 2, 0.012, 0.018]} />
        <meshStandardMaterial ref={ledRightRef} color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={2.8} />
      </mesh>
    </group>
  );
}
