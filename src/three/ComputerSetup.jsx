import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DESK_CONFIG } from '../data/roomConfig';
import InteractiveObject from './InteractiveObject';
import {
  createIdCardTexture,
  createLeftMonitorTexture,
  createMainMonitorTexture,
  createSideMonitorTexture,
} from './proceduralTextures';

/**
 * Generates an authentic curved screen or chassis geometry with undistorted UVs.
 */
function createCurvedBoxGeometry(width, height, depth, curveDepth) {
  const geo = new THREE.BoxGeometry(width, height, depth, 20, 1, 1);
  const pos = geo.attributes.position;
  const halfW = width / 2;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const t = x / halfW;
    pos.setZ(i, pos.getZ(i) + curveDepth * t * t);
  }
  geo.computeVertexNormals();
  return geo;
}

function createCurvedScreenGeometry(width, height, curveDepth) {
  const geo = new THREE.PlaneGeometry(width, height, 20, 1);
  const pos = geo.attributes.position;
  const halfW = width / 2;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const t = x / halfW;
    pos.setZ(i, pos.getZ(i) + curveDepth * t * t);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * 4. AAA DEVELOPER WORKSTATION:
 * - Three genuine curved monitors with realistic articulated arms
 * - Animated subtle screen scanlines & RGB cooling fans in detailed PC cabinet
 * - Mechanical RGB keyboard, silver-trimmed mouse, studio headphones & stand
 * - Developer ID card & floating holographic avatar/code orb
 */
export default function ComputerSetup({
  isInside = false,
  hoveredId = null,
  onHover,
  onSelect,
  onOpenDesktopTab,
}) {
  const deskTopY = DESK_CONFIG.height;
  const deskZ = DESK_CONFIG.position[2];

  const mainScreenTex = useMemo(() => createMainMonitorTexture(), []);
  const leftScreenTex = useMemo(() => createLeftMonitorTexture(), []);
  const rightScreenTex = useMemo(() => createSideMonitorTexture(), []);
  const idCardTex = useMemo(() => createIdCardTexture(), []);

  const curvedGeos = useMemo(
    () => ({
      centerChassis: createCurvedBoxGeometry(0.94, 0.44, 0.028, 0.065),
      centerScreen: createCurvedScreenGeometry(0.9, 0.4, 0.065),
      leftChassis: createCurvedBoxGeometry(0.54, 0.34, 0.024, 0.032),
      leftScreen: createCurvedScreenGeometry(0.5, 0.31, 0.032),
      rightChassis: createCurvedBoxGeometry(0.42, 0.48, 0.024, 0.026),
      rightScreen: createCurvedScreenGeometry(0.39, 0.44, 0.026),
    }),
    []
  );

  const rearCableGeometries = useMemo(() => {
    const c1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.02, 0.24, -0.25),
      new THREE.Vector3(-0.01, 0.1, -0.32),
      new THREE.Vector3(0.02, 0.0, -0.34),
    ]);
    const c2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.72, 0.22, -0.18),
      new THREE.Vector3(-0.35, 0.04, -0.3),
      new THREE.Vector3(0.02, 0.0, -0.34),
    ]);
    const c3 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.66, 0.22, -0.18),
      new THREE.Vector3(0.35, 0.04, -0.3),
      new THREE.Vector3(0.02, 0.0, -0.34),
    ]);
    return [
      new THREE.TubeGeometry(c1, 14, 0.0055, 6, false),
      new THREE.TubeGeometry(c2, 14, 0.005, 6, false),
      new THREE.TubeGeometry(c3, 14, 0.005, 6, false),
    ];
  }, []);

  const keycapMeshRef = useRef(null);
  const miniAvatarRef = useRef(null);
  const miniRingRef = useRef(null);
  const fanRefs = useRef([]);
  const screenMatRefs = useRef([]);

  useEffect(() => {
    return () => {
      mainScreenTex.dispose();
      leftScreenTex.dispose();
      rightScreenTex.dispose();
      idCardTex.dispose();
      Object.values(curvedGeos).forEach((g) => g.dispose());
      rearCableGeometries.forEach((g) => g.dispose());
    };
  }, [mainScreenTex, leftScreenTex, rightScreenTex, idCardTex, curvedGeos, rearCableGeometries]);

  useEffect(() => {
    const mesh = keycapMeshRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    const rows = 5;
    const cols = 12;
    let index = 0;

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x = (c - (cols - 1) / 2) * 0.025;
        const z = (r - (rows - 1) / 2) * 0.024;
        dummy.position.set(x, 0.016, z);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
        index += 1;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (miniAvatarRef.current) {
      miniAvatarRef.current.rotation.y = t * 0.9;
      miniAvatarRef.current.position.y = 0.14 + Math.sin(t * 2.2) * 0.012;
    }
    if (miniRingRef.current) {
      miniRingRef.current.rotation.z = -t * 1.1;
    }
    fanRefs.current.forEach((fan, idx) => {
      if (fan) fan.rotation.x = t * (3.6 + idx * 0.4);
    });
    // Subtle alive screen luminance pulse
    screenMatRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      const base = mat.userData.baseIntensity ?? 0.9;
      mat.emissiveIntensity = base + Math.sin(t * 2.0 + idx) * 0.06;
    });
  });

  return (
    <group name="computer-setup" position={[0, deskTopY, deskZ]}>
      {/* 1. MONITOR 2 (CENTER CURVED) -> PROJECTS SHOWCASE */}
      <InteractiveObject
        id="monitor-projects"
        label="Monitor 2: Featured Projects"
        accent="cyan"
        enabled={isInside}
        hoveredId={hoveredId}
        onHover={onHover}
        onSelect={() => onOpenDesktopTab?.('projects')}
        tooltipPosition={[-0.02, 0.72, -0.24]}
      >
        <group position={[-0.02, 0, -0.26]}>
          <mesh position={[0, 0.01, -0.02]} castShadow receiveShadow>
            <boxGeometry args={[0.26, 0.016, 0.18]} />
            <meshStandardMaterial color="#1e293b" roughness={0.28} metalness={0.86} />
          </mesh>
          <mesh position={[0, 0.21, -0.07]} rotation={[-0.08, 0, 0]} castShadow>
            <cylinderGeometry args={[0.026, 0.032, 0.4, 14]} />
            <meshStandardMaterial color="#334155" roughness={0.28} metalness={0.86} />
          </mesh>

          <group position={[0, 0.38, 0]}>
            <mesh geometry={curvedGeos.centerChassis} castShadow receiveShadow>
              <meshStandardMaterial color="#0b101b" roughness={0.35} metalness={0.65} />
            </mesh>
            <mesh position={[0, 0, 0.016]} geometry={curvedGeos.centerScreen}>
              <meshStandardMaterial
                ref={(el) => {
                  if (el) {
                    el.userData.baseIntensity = hoveredId === 'monitor-projects' ? 1.3 : 0.92;
                    screenMatRefs.current[0] = el;
                  }
                }}
                map={mainScreenTex}
                emissiveMap={mainScreenTex}
                emissive="#ffffff"
                emissiveIntensity={hoveredId === 'monitor-projects' ? 1.3 : 0.92}
                roughness={0.16}
                metalness={0.08}
              />
            </mesh>

            <mesh position={[0, 0.235, 0.038]} castShadow>
              <boxGeometry args={[0.52, 0.018, 0.024]} />
              <meshStandardMaterial color="#1e293b" roughness={0.28} metalness={0.85} />
            </mesh>
            <mesh position={[0, 0.224, 0.041]}>
              <boxGeometry args={[0.46, 0.006, 0.014]} />
              <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={2.6} />
            </mesh>
          </group>
        </group>
      </InteractiveObject>

      {/* 2. MONITOR 1 (LEFT CURVED) -> ABOUT ME */}
      <InteractiveObject
        id="monitor-about"
        label="Monitor 1: About Me"
        accent="cyan"
        enabled={isInside}
        hoveredId={hoveredId}
        onHover={onHover}
        onSelect={() => onOpenDesktopTab?.('about')}
        tooltipPosition={[-0.74, 0.65, -0.14]}
      >
        <group position={[-0.74, 0, -0.15]} rotation={[0, 0.38, 0]}>
          <mesh position={[0, 0.01, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.2, 0.014, 0.15]} />
            <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0.19, -0.04]} castShadow>
            <cylinderGeometry args={[0.02, 0.024, 0.36, 12]} />
            <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.85} />
          </mesh>
          <group position={[0, 0.35, 0]}>
            <mesh geometry={curvedGeos.leftChassis} castShadow receiveShadow>
              <meshStandardMaterial color="#0b101b" roughness={0.35} metalness={0.65} />
            </mesh>
            <mesh position={[0, 0, 0.014]} geometry={curvedGeos.leftScreen}>
              <meshStandardMaterial
                ref={(el) => {
                  if (el) {
                    el.userData.baseIntensity = hoveredId === 'monitor-about' ? 1.25 : 0.9;
                    screenMatRefs.current[1] = el;
                  }
                }}
                map={leftScreenTex}
                emissiveMap={leftScreenTex}
                emissive="#ffffff"
                emissiveIntensity={hoveredId === 'monitor-about' ? 1.25 : 0.9}
                roughness={0.16}
              />
            </mesh>
          </group>
        </group>
      </InteractiveObject>

      {/* 3. MONITOR 3 (RIGHT CURVED) -> DEVELOPER DASHBOARD */}
      <InteractiveObject
        id="monitor-dashboard"
        label="Monitor 3: Developer Dashboard"
        accent="purple"
        enabled={isInside}
        hoveredId={hoveredId}
        onHover={onHover}
        onSelect={() => onOpenDesktopTab?.('dashboard')}
        tooltipPosition={[0.68, 0.68, -0.14]}
      >
        <group position={[0.68, 0, -0.15]} rotation={[0, -0.38, 0]}>
          <mesh position={[0, 0.01, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.2, 0.014, 0.15]} />
            <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0.2, -0.04]} castShadow>
            <cylinderGeometry args={[0.02, 0.024, 0.38, 12]} />
            <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.85} />
          </mesh>
          <group position={[0, 0.37, 0]}>
            <mesh geometry={curvedGeos.rightChassis} castShadow receiveShadow>
              <meshStandardMaterial color="#0b101b" roughness={0.35} metalness={0.65} />
            </mesh>
            <mesh position={[0, 0, 0.014]} geometry={curvedGeos.rightScreen}>
              <meshStandardMaterial
                ref={(el) => {
                  if (el) {
                    el.userData.baseIntensity = hoveredId === 'monitor-dashboard' ? 1.25 : 0.9;
                    screenMatRefs.current[2] = el;
                  }
                }}
                map={rightScreenTex}
                emissiveMap={rightScreenTex}
                emissive="#ffffff"
                emissiveIntensity={hoveredId === 'monitor-dashboard' ? 1.25 : 0.9}
                roughness={0.16}
              />
            </mesh>
          </group>
        </group>
      </InteractiveObject>

      {/* MONITOR & POWER CABLES */}
      {rearCableGeometries.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshStandardMaterial color="#0f172a" roughness={0.55} />
        </mesh>
      ))}

      {/* MECHANICAL RGB KEYBOARD + WRIST REST -> TECHNICAL SKILLS */}
      <InteractiveObject
        id="keyboard"
        label="Technical Skills (Keyboard)"
        accent="cyan"
        enabled={isInside}
        hoveredId={hoveredId}
        onHover={onHover}
        onSelect={onSelect}
        tooltipPosition={[-0.06, 0.17, 0.12]}
      >
        <group position={[-0.06, 0.009, 0.12]} rotation={[0.07, 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.34, 0.018, 0.145]} />
            <meshStandardMaterial color="#182032" roughness={0.32} metalness={0.78} />
          </mesh>
          <mesh position={[-0.085, -0.007, 0]}>
            <boxGeometry args={[0.172, 0.004, 0.149]} />
            <meshStandardMaterial
              color="#00d4ff"
              emissive="#00d4ff"
              emissiveIntensity={hoveredId === 'keyboard' ? 3.2 : 2.1}
            />
          </mesh>
          <mesh position={[0.085, -0.007, 0]}>
            <boxGeometry args={[0.172, 0.004, 0.149]} />
            <meshStandardMaterial
              color="#8b5cf6"
              emissive="#8b5cf6"
              emissiveIntensity={hoveredId === 'keyboard' ? 3.2 : 2.1}
            />
          </mesh>
          <instancedMesh ref={keycapMeshRef} args={[null, null, 60]} castShadow>
            <boxGeometry args={[0.019, 0.012, 0.019]} />
            <meshStandardMaterial color="#0f172a" roughness={0.48} metalness={0.2} />
          </instancedMesh>
          <mesh position={[0, -0.003, 0.105]} castShadow receiveShadow>
            <boxGeometry args={[0.34, 0.012, 0.058]} />
            <meshStandardMaterial color="#111827" roughness={0.85} />
          </mesh>
        </group>
      </InteractiveObject>

      {/* GAMING MOUSE */}
      <group position={[0.28, 0.019, 0.13]}>
        <mesh castShadow receiveShadow scale={[0.82, 0.55, 1.35]}>
          <sphereGeometry args={[0.036, 18, 14]} />
          <meshStandardMaterial color="#141b2d" roughness={0.3} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.018, -0.018]}>
          <boxGeometry args={[0.006, 0.006, 0.016]} />
          <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={2.4} />
        </mesh>
        <mesh position={[0, -0.012, 0]}>
          <cylinderGeometry args={[0.025, 0.028, 0.003, 18]} />
          <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={1.6} />
        </mesh>
      </group>

      {/* HEADPHONE STAND & STUDIO HEADPHONES */}
      <group position={[-0.6, 0, 0.2]}>
        <mesh position={[0, 0.007, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.065, 0.072, 0.014, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.32} metalness={0.82} />
        </mesh>
        <mesh position={[0, 0.003, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.068, 0.003, 8, 28]} />
          <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={2.2} />
        </mesh>
        <mesh position={[0, 0.145, 0]} castShadow>
          <cylinderGeometry args={[0.008, 0.008, 0.27, 14]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.88} />
        </mesh>
        <mesh position={[0, 0.28, 0]} castShadow>
          <boxGeometry args={[0.03, 0.012, 0.075]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.65} />
        </mesh>
        <group position={[0, 0.18, 0]}>
          <mesh position={[0, 0.04, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
            <torusGeometry args={[0.072, 0.01, 10, 24, Math.PI]} />
            <meshStandardMaterial color="#111827" roughness={0.48} metalness={0.35} />
          </mesh>
          {[-0.072, 0.072].map((xOffset, idx) => (
            <group key={idx} position={[xOffset, 0.01, 0]}>
              <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.042, 0.042, 0.028, 20]} />
                <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.4} />
              </mesh>
              <mesh
                position={[xOffset > 0 ? 0.015 : -0.015, 0, 0]}
                rotation={[0, Math.PI / 2, 0]}
              >
                <torusGeometry args={[0.026, 0.003, 8, 20]} />
                <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={2.0} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* ARCHITECT DESK LAMP */}
      <group position={[-1.12, 0, -0.22]} rotation={[0, 0.42, 0]}>
        <mesh position={[0, 0.01, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.085, 0.09, 0.02, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.32} metalness={0.82} />
        </mesh>
        <mesh position={[0, 0.22, -0.04]} rotation={[-0.22, 0, 0]} castShadow>
          <boxGeometry args={[0.018, 0.44, 0.018]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.86} />
        </mesh>
        <mesh position={[0, 0.45, 0.1]} rotation={[0.95, 0, 0]} castShadow>
          <boxGeometry args={[0.016, 0.34, 0.016]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.86} />
        </mesh>
        <group position={[0, 0.51, 0.24]}>
          <mesh castShadow>
            <boxGeometry args={[0.26, 0.016, 0.04]} />
            <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.8} />
          </mesh>
          <mesh position={[0, -0.009, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.23, 0.028]} />
            <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={2.8} />
          </mesh>
        </group>
      </group>

      {/* DESK SMARTPHONE DOCK -> CONTACT */}
      <InteractiveObject
        id="phone"
        label="Contact Details"
        accent="cyan"
        enabled={isInside}
        hoveredId={hoveredId}
        onHover={onHover}
        onSelect={onSelect}
        tooltipPosition={[-0.36, 0.25, 0.24]}
      >
        <group position={[-0.36, 0, 0.24]} rotation={[0, 0.22, 0]}>
          <mesh position={[0, 0.008, 0]} castShadow>
            <boxGeometry args={[0.068, 0.014, 0.068]} />
            <meshStandardMaterial color="#1e293b" roughness={0.32} metalness={0.82} />
          </mesh>
          <group position={[0, 0.072, -0.005]} rotation={[-0.35, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.068, 0.135, 0.008]} />
              <meshStandardMaterial color="#090d16" roughness={0.22} metalness={0.8} />
            </mesh>
            <mesh position={[0, 0, 0.005]}>
              <planeGeometry args={[0.06, 0.122]} />
              <meshStandardMaterial
                color="#00d4ff"
                emissive="#0ea5e9"
                emissiveIntensity={hoveredId === 'phone' ? 1.8 : 0.95}
              />
            </mesh>
          </group>
        </group>
      </InteractiveObject>

      {/* COFFEE MUG & PEN ORGANIZER */}
      <group position={[0.47, 0, 0.23]}>
        <mesh position={[0, 0.052, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.038, 0.035, 0.104, 20]} />
          <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.35} />
        </mesh>
        <mesh position={[0.04, 0.052, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <torusGeometry args={[0.024, 0.005, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.101, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.034, 18]} />
          <meshStandardMaterial color="#2c1810" roughness={0.3} />
        </mesh>
      </group>

      <group position={[0.62, 0, 0.22]}>
        <mesh position={[0, 0.048, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.034, 0.034, 0.096, 16]} />
          <meshStandardMaterial color="#1e293b" roughness={0.32} metalness={0.8} />
        </mesh>
        <mesh position={[-0.008, 0.09, 0.005]} rotation={[0.12, 0, 0.14]} castShadow>
          <cylinderGeometry args={[0.004, 0.004, 0.13, 10]} />
          <meshStandardMaterial color="#00d4ff" roughness={0.3} metalness={0.8} />
        </mesh>
        <mesh position={[0.01, 0.088, -0.006]} rotation={[-0.1, 0, -0.16]} castShadow>
          <cylinderGeometry args={[0.004, 0.004, 0.125, 10]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.85} />
        </mesh>
      </group>

      {/* DEVELOPER ID CARD (ANMOL KUMAR) -> ABOUT ME */}
      <InteractiveObject
        id="id-card"
        label="Anmol Kumar — Developer ID Card"
        accent="cyan"
        enabled={isInside}
        hoveredId={hoveredId}
        onHover={onHover}
        onSelect={() => onSelect?.('photo')}
        tooltipPosition={[0.48, 0.18, -0.01]}
      >
        <group position={[0.48, 0, -0.01]} rotation={[0, -0.26, 0]}>
          <mesh position={[0, 0.005, 0]} castShadow>
            <boxGeometry args={[0.09, 0.01, 0.055]} />
            <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.85} />
          </mesh>
          <group position={[0, 0.044, 0]} rotation={[-0.32, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.105, 0.068, 0.005]} />
              <meshStandardMaterial color="#0b101b" roughness={0.35} metalness={0.7} />
            </mesh>
            <mesh position={[0, 0, 0.003]}>
              <planeGeometry args={[0.098, 0.062]} />
              <meshStandardMaterial
                map={idCardTex}
                emissiveMap={idCardTex}
                emissive="#ffffff"
                emissiveIntensity={hoveredId === 'id-card' ? 1.0 : 0.48}
                roughness={0.2}
              />
            </mesh>
          </group>
        </group>
      </InteractiveObject>

      {/* FLOATING MINI HOLOGRAPHIC AVATAR / CORE ORB */}
      <group position={[0.8, 0, 0.22]}>
        <mesh position={[0, 0.008, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.085, 0.016, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.28} metalness={0.85} />
        </mesh>
        <mesh position={[0, 0.017, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.062, 0.004, 8, 28]} />
          <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={2.8} />
        </mesh>
        <mesh ref={miniRingRef} position={[0, 0.14, 0]} rotation={[Math.PI / 2.6, 0, 0]}>
          <torusGeometry args={[0.068, 0.003, 8, 28]} />
          <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={2.4} />
        </mesh>
        <group ref={miniAvatarRef} position={[0, 0.14, 0]}>
          <mesh position={[0, 0.025, 0]}>
            <icosahedronGeometry args={[0.028, 1]} />
            <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={1.6} wireframe />
          </mesh>
          <mesh position={[0, -0.025, 0]}>
            <cylinderGeometry args={[0.024, 0.036, 0.042, 8]} />
            <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={1.2} wireframe />
          </mesh>
        </group>
      </group>

      {/* DETAILED TEMPERED-GLASS PC CABINET WITH SPINNING RGB FANS */}
      <group position={[1.08, 0.23, -0.04]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.23, 0.46, 0.45]} />
          <meshStandardMaterial color="#0b101b" roughness={0.38} metalness={0.68} />
        </mesh>
        {/* Brushed Silver Top Trim */}
        <mesh position={[0, 0.232, 0]}>
          <boxGeometry args={[0.21, 0.008, 0.42]} />
          <meshStandardMaterial color="#64748b" roughness={0.25} metalness={0.9} />
        </mesh>
        {/* Tempered Glass Side Panel */}
        <mesh position={[-0.116, 0, 0]}>
          <boxGeometry args={[0.006, 0.41, 0.4]} />
          <meshPhysicalMaterial
            color="#0f172a"
            roughness={0.08}
            metalness={0.2}
            transparent
            opacity={0.52}
          />
        </mesh>
        {/* Spinning Cooling Fans */}
        {[0.1, -0.08].map((fy, idx) => (
          <group key={idx} position={[-0.08, fy, 0.09]}>
            <mesh rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.056, 0.007, 10, 28]} />
              <meshStandardMaterial
                color={idx === 0 ? '#00d4ff' : '#8b5cf6'}
                emissive={idx === 0 ? '#00d4ff' : '#8b5cf6'}
                emissiveIntensity={2.8}
              />
            </mesh>
            <mesh
              ref={(el) => {
                fanRefs.current[idx] = el;
              }}
            >
              <boxGeometry args={[0.006, 0.09, 0.015]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
            </mesh>
          </group>
        ))}
        {/* Internal GPU Heatsink & Accent Bar */}
        <mesh position={[-0.03, -0.01, -0.04]}>
          <boxGeometry args={[0.1, 0.032, 0.25]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.8} />
        </mesh>
        <mesh position={[-0.05, -0.01, -0.04]}>
          <boxGeometry args={[0.06, 0.01, 0.23]} />
          <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={2.2} />
        </mesh>
        {/* Front Vertical Accent Light */}
        <mesh position={[0, 0, 0.228]}>
          <boxGeometry args={[0.014, 0.39, 0.008]} />
          <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={2.5} />
        </mesh>
      </group>
    </group>
  );
}
