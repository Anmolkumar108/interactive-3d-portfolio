import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import {
  PORTFOLIO_OBJECTS,
  STUDIO_CAMERA_PRESETS,
} from '../data/portfolioSections';

/**
 * Cinematic Multi-Mode Camera Controller:
 * - 'outside' / 'entering': GSAP door entry sequence
 * - 'follow': Smooth third-person follow camera orbiting the moving avatar + wall-clamp safety
 * - 'inspect': GSAP focus transition on clicked/selected studio zone
 * - 'desktop': Comfortable first-person view of all 3 curved workstation monitors
 */
export default function CameraDirector({
  stage,
  isDesktopMode,
  isOverlayOpen = false,
  activeObjectId,
  inspectObjectId,
  resetSignal,
  avatarPosRef,
  cameraYawRef,
  onEnteredStudio,
}) {
  const { camera } = useThree();
  const controlsRef = useRef(null);
  const timelineRef = useRef(null);
  const lookTargetRef = useRef(
    new THREE.Vector3(...STUDIO_CAMERA_PRESETS.outside.target)
  );
  const isAnimatingRef = useRef(false);
  const prevStageRef = useRef(stage);
  const prevPosRef = useRef({ x: 0, z: 1.55 });

  // Initial outside camera
  useEffect(() => {
    const { position, target } = STUDIO_CAMERA_PRESETS.outside;
    camera.position.set(...position);
    lookTargetRef.current.set(...target);
    camera.lookAt(lookTargetRef.current);
  }, [camera]);

  // Outside idle float
  useFrame(({ clock }) => {
    if (stage !== 'outside' || isAnimatingRef.current) return;
    const t = clock.getElapsedTime();
    const base = STUDIO_CAMERA_PRESETS.outside.position;
    camera.position.x = base[0] + Math.sin(t * 0.45) * 0.14;
    camera.position.y = base[1] + Math.cos(t * 0.35) * 0.04;
    camera.lookAt(lookTargetRef.current);
  });

  // Cinematic GSAP entry through open door
  useEffect(() => {
    if (stage !== 'entering') return undefined;

    if (timelineRef.current) timelineRef.current.kill();
    isAnimatingRef.current = true;

    const overview = STUDIO_CAMERA_PRESETS.interiorOverview;
    const state = {
      px: camera.position.x,
      py: camera.position.y,
      pz: camera.position.z,
      tx: lookTargetRef.current.x,
      ty: lookTargetRef.current.y,
      tz: lookTargetRef.current.z,
    };

    const tl = gsap.timeline({
      onUpdate: () => {
        camera.position.set(state.px, state.py, state.pz);
        lookTargetRef.current.set(state.tx, state.ty, state.tz);
        camera.lookAt(lookTargetRef.current);
      },
      onComplete: () => {
        isAnimatingRef.current = false;
        onEnteredStudio?.();
      },
    });

    tl.to(state, {
      px: 0,
      py: 1.58,
      pz: 3.35,
      tx: 0,
      ty: 1.35,
      tz: 0.4,
      duration: 1.15,
      ease: 'power2.in',
      delay: 0.35,
    }).to(state, {
      px: overview.position[0],
      py: overview.position[1],
      pz: overview.position[2],
      tx: overview.target[0],
      ty: overview.target[1],
      tz: overview.target[2],
      duration: 1.25,
      ease: 'power3.out',
    });

    timelineRef.current = tl;
    return () => {
      tl.kill();
    };
  }, [stage, camera, onEnteredStudio]);

  // Smooth GSAP transitions for Desktop mode, Object inspection, or Reset View
  useEffect(() => {
    const justEntered = prevStageRef.current === 'entering' && stage === 'inside';
    prevStageRef.current = stage;

    if (stage !== 'inside') return;

    const controls = controlsRef.current;
    if (justEntered && !inspectObjectId && !isDesktopMode && controls) {
      const av = avatarPosRef?.current ?? { x: 0, z: 1.55 };
      controls.target.set(av.x, 1.32, av.z);
      camera.position.set(av.x, 1.85, av.z + 1.55);
      prevPosRef.current = { x: av.x, z: av.z };
      controls.update();
      return;
    }

    let preset = null;
    if (isDesktopMode && !activeObjectId) {
      preset = STUDIO_CAMERA_PRESETS.desktopFirstPerson;
    } else if (inspectObjectId && PORTFOLIO_OBJECTS[inspectObjectId]) {
      preset = {
        position: PORTFOLIO_OBJECTS[inspectObjectId].cameraPosition,
        target: PORTFOLIO_OBJECTS[inspectObjectId].cameraTarget,
      };
    } else if (resetSignal > 0 || (!inspectObjectId && !isDesktopMode)) {
      const av = avatarPosRef?.current ?? { x: 0, z: 1.55 };
      preset = {
        position: [
          THREE.MathUtils.clamp(av.x, -2.6, 2.6),
          1.82,
          THREE.MathUtils.clamp(av.z + 1.8, -2.5, 2.85),
        ],
        target: [av.x, 1.34, av.z],
      };
    }

    if (!preset) return;

    if (timelineRef.current) timelineRef.current.kill();
    isAnimatingRef.current = true;

    const currentTarget = controls
      ? controls.target.clone()
      : lookTargetRef.current.clone();

    const state = {
      px: camera.position.x,
      py: camera.position.y,
      pz: camera.position.z,
      tx: currentTarget.x,
      ty: currentTarget.y,
      tz: currentTarget.z,
    };

    timelineRef.current = gsap.to(state, {
      px: preset.position[0],
      py: preset.position[1],
      pz: preset.position[2],
      tx: preset.target[0],
      ty: preset.target[1],
      tz: preset.target[2],
      duration: 0.95,
      ease: 'power3.out',
      onUpdate: () => {
        camera.position.set(state.px, state.py, state.pz);
        if (controls) {
          controls.target.set(state.tx, state.ty, state.tz);
          controls.update();
        } else {
          camera.lookAt(state.tx, state.ty, state.tz);
        }
      },
      onComplete: () => {
        isAnimatingRef.current = false;
      },
    });
  }, [stage, isDesktopMode, inspectObjectId, activeObjectId, resetSignal, camera, avatarPosRef]);

  // Third-person smooth follow & wall-clip clamping inside the studio
  useFrame(() => {
    if (stage !== 'inside') return;
    const controls = controlsRef.current;
    if (!controls) return;

    // Broadcast horizontal camera yaw so WASD moves relative to camera view
    if (cameraYawRef) {
      const dx = camera.position.x - controls.target.x;
      const dz = camera.position.z - controls.target.z;
      cameraYawRef.current = Math.atan2(dx, dz);
    }

    if (isAnimatingRef.current || inspectObjectId || activeObjectId || isOverlayOpen) {
      return;
    }

    // While seated at the desk, allow free mouse orbit & zoom inside room wall bounds
    if (isDesktopMode) {
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, -2.92, 2.92);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, -2.92, 2.92);
      camera.position.y = THREE.MathUtils.clamp(camera.position.y, 0.68, 2.85);
      controls.update();
      return;
    }

    // Shift both camera & OrbitControls target cleanly by avatar's frame delta
    const av = avatarPosRef?.current;
    if (av) {
      const moveDx = av.x - prevPosRef.current.x;
      const moveDz = av.z - prevPosRef.current.z;
      prevPosRef.current = { x: av.x, z: av.z };

      if (Math.abs(moveDx) > 0.0001 || Math.abs(moveDz) > 0.0001) {
        controls.target.x += moveDx;
        controls.target.z += moveDz;
        camera.position.x += moveDx;
        camera.position.z += moveDz;
      }
    }

    // Prevent camera from ever passing outside the 6.4m x 6.4m room walls or below floor
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -2.92, 2.92);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -2.92, 2.92);
    camera.position.y = THREE.MathUtils.clamp(camera.position.y, 0.72, 2.85);
    controls.update();
  });

  if (stage !== 'inside') {
    return null;
  }

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.72}
      zoomSpeed={0.8}
      minDistance={isDesktopMode ? 0.5 : 1.15}
      maxDistance={isDesktopMode ? 4.4 : 3.2}
      minPolarAngle={Math.PI * 0.14}
      maxPolarAngle={Math.PI * 0.72}
      target={STUDIO_CAMERA_PRESETS.interiorOverview.target}
      enabled={!activeObjectId && !isOverlayOpen}
    />
  );
}
