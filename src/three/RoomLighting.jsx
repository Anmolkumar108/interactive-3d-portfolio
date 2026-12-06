import { useRef } from 'react';
import { Environment, Lightformer } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DESK_CONFIG, ROOM_DIMENSIONS, ROOM_PALETTE } from '../data/roomConfig';

/**
 * AAA Studio PBR Lighting Rig with smooth functional LIGHTS ON / LIGHTS OFF transition:
 * - ON: Full studio illumination, ceiling lights, neon strips, and crisp shadows
 * - OFF: Moody dark night studio with enough ambient & monitor glow to navigate comfortably
 */
export default function RoomLighting({ lightsOn = true }) {
  const { height, depth } = ROOM_DIMENSIONS;
  const deskZ = DESK_CONFIG.position[2];

  const hemiRef = useRef(null);
  const keyDirRef = useRef(null);
  const centralFillRef = useRef(null);
  const movingAccentRef = useRef(null);
  const deskTaskRef = useRef(null);
  const cyanBackRef = useRef(null);
  const purpleAccentRef = useRef(null);
  const leftWallRef = useRef(null);
  const rightWallRef = useRef(null);
  const entranceLightRef = useRef(null);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const alpha = 1 - Math.exp(-6.5 * delta);
    const t = clock.getElapsedTime();

    if (movingAccentRef.current) {
      movingAccentRef.current.position.x = Math.sin(t * 0.45) * 1.65;
      movingAccentRef.current.position.z = -0.3 + Math.cos(t * 0.35) * 1.1;
      movingAccentRef.current.intensity = THREE.MathUtils.lerp(
        movingAccentRef.current.intensity,
        lightsOn ? 1.55 : 0.35,
        alpha
      );
    }

    const targets = [
      [hemiRef.current, lightsOn ? 1.15 : 0.38],
      [keyDirRef.current, lightsOn ? 2.05 : 0.32],
      [centralFillRef.current, lightsOn ? 4.1 : 0.72],
      [deskTaskRef.current, lightsOn ? 2.0 : 0.88],
      [cyanBackRef.current, lightsOn ? 2.9 : 1.05],
      [purpleAccentRef.current, lightsOn ? 2.7 : 0.95],
      [leftWallRef.current, lightsOn ? 2.15 : 0.42],
      [rightWallRef.current, lightsOn ? 2.15 : 0.42],
      [entranceLightRef.current, lightsOn ? 2.1 : 0.45],
    ];

    targets.forEach(([light, targetIntensity]) => {
      if (light) {
        light.intensity = THREE.MathUtils.lerp(light.intensity, targetIntensity, alpha);
      }
    });
  });

  return (
    <group name="room-lighting">
      <hemisphereLight ref={hemiRef} args={['#94a3b8', '#0e1526', 1.15]} />

      <Environment resolution={256}>
        <group rotation={[-Math.PI / 4, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={lightsOn ? 2.5 : 0.7}
            color="#f0f9ff"
            scale={[6, 2.8, 1]}
            position={[0, 4, 0]}
          />
          <Lightformer
            form="rect"
            intensity={lightsOn ? 2.5 : 1.1}
            color={ROOM_PALETTE.cyanAccent}
            scale={[4, 1.2, 1]}
            position={[-3.2, 1.6, -1]}
          />
          <Lightformer
            form="rect"
            intensity={lightsOn ? 2.3 : 1.0}
            color={ROOM_PALETTE.purpleAccent}
            scale={[4, 1.2, 1]}
            position={[3.2, 1.6, -1]}
          />
          <Lightformer
            form="rect"
            intensity={lightsOn ? 1.6 : 0.5}
            color="#cbd5e1"
            scale={[4, 1.5, 1]}
            position={[0, 2.2, 3.2]}
          />
        </group>
      </Environment>

      <directionalLight
        ref={keyDirRef}
        position={[1.5, height - 0.16, 1.15]}
        intensity={2.05}
        color="#e0f2fe"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={10}
        shadow-camera-left={-3.9}
        shadow-camera-right={3.9}
        shadow-camera-top={3.9}
        shadow-camera-bottom={-3.9}
        shadow-bias={-0.0005}
      />

      <pointLight
        ref={centralFillRef}
        position={[0, 2.88, 0.25]}
        intensity={4.1}
        distance={9.5}
        decay={1.25}
        color="#dbeafe"
      />

      <pointLight
        ref={movingAccentRef}
        position={[0, 2.45, -0.3]}
        intensity={1.55}
        distance={6.2}
        decay={1.4}
        color="#38bdf8"
      />

      <pointLight
        ref={deskTaskRef}
        position={[-0.08, 1.32, deskZ + 0.14]}
        intensity={2.0}
        distance={3.6}
        decay={1.5}
        color={ROOM_PALETTE.warmTaskLight}
      />

      <pointLight
        ref={cyanBackRef}
        position={[-1.4, 1.6, deskZ - 0.5]}
        intensity={2.9}
        distance={5.5}
        decay={1.4}
        color={ROOM_PALETTE.cyanAccent}
      />

      <pointLight
        ref={purpleAccentRef}
        position={[1.55, 1.65, -1.2]}
        intensity={2.7}
        distance={5.5}
        decay={1.4}
        color={ROOM_PALETTE.purpleAccent}
      />

      <pointLight
        ref={leftWallRef}
        position={[-2.1, 2.2, 0.2]}
        intensity={2.15}
        distance={5.4}
        decay={1.4}
        color="#bae6fd"
      />

      <pointLight
        ref={rightWallRef}
        position={[2.0, 2.2, 0.4]}
        intensity={2.15}
        distance={5.4}
        decay={1.4}
        color="#e0e7ff"
      />

      <pointLight
        ref={entranceLightRef}
        position={[0, 2.1, depth / 2 - 0.7]}
        intensity={2.1}
        distance={4.6}
        decay={1.4}
        color={ROOM_PALETTE.cyanAccent}
      />
    </group>
  );
}
