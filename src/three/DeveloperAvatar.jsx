import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useAnimations, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SkeletonUtils } from 'three-stdlib';
import {
  computeNavigationPath,
  DESTINATION_CONFIG,
  resolveStudioCollision,
} from '../data/navigationMap';
import { CHAIR_CONFIG } from '../data/roomConfig';
import { createAvatarFaceTexture, createBookPageTexture } from './proceduralTextures';

const GLB_CANDIDATES = [
  '/models/anmol-kumar.glb',
  '/models/developer-avatar.glb',
];

const PHOTO_CANDIDATES = [
  '/images/anmol-photo.jpg',
  '/images/anmol-photo.jpeg',
  '/images/anmol-photo.png',
  '/images/anmol-photo.webp',
];

class AvatarErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function GlbAvatar({ url, animState }) {
  const groupRef = useRef(null);
  const { scene, animations } = useGLTF(url);
  const cloned = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const { actions } = useAnimations(animations, groupRef);

  useEffect(() => {
    cloned.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
  }, [cloned]);

  useEffect(() => {
    if (!actions) return undefined;
    const map = {
      sit: actions.Sit || actions.Sitting || actions.Typing || actions.Idle,
      walk: actions.Walk || actions.Walking || actions.Idle,
      run: actions.Run || actions.Running || actions.Walk || actions.Idle,
      interact: actions.Interact || actions.Wave || actions.Idle,
      idle: actions.Idle || Object.values(actions)[0],
    };
    const clip = map[animState] || map.idle;
    if (!clip) return undefined;
    clip.reset().fadeIn(0.22).play();
    return () => clip.fadeOut(0.22);
  }, [actions, animState]);

  return (
    <group ref={groupRef} rotation={[0, Math.PI, 0]}>
      <primitive object={cloned} />
    </group>
  );
}

/**
 * Full-body Developer Avatar (Anmol Kumar):
 * - Supports rigged GLB (/models/anmol-kumar.glb) OR un-distorted 2.5D Photo Portrait Head
 *   (from /images/anmol-photo.* or browser upload) mounted on proportional black-outfit rig
 * - Multi-stage realistic Sit / Stand-Up sequence aligned cleanly to the gaming chair & desk
 * - Smooth Idle breathing, Walk, Run, Turn, Typing, Mouse Use, and Interact animations
 */
export default function DeveloperAvatar({
  stage,
  isSeated,
  bookPickupState = 'idle',
  customPhotoUrl,
  navCommand,
  avatarPosRef,
  cameraYawRef,
  mobileInputRef,
  onStandUp,
  onArriveDestination,
  onAvatarSourceChange,
}) {
  const rootRef = useRef(null);
  const pelvisRef = useRef(null);
  const torsoRef = useRef(null);
  const headRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);
  const leftForearmRef = useRef(null);
  const rightForearmRef = useRef(null);
  const leftLegRef = useRef(null);
  const rightLegRef = useRef(null);
  const leftShinRef = useRef(null);
  const rightShinRef = useRef(null);

  const [glbUrl, setGlbUrl] = useState(null);
  const [glbAnimState, setGlbAnimState] = useState('idle');
  const [photoTexData, setPhotoTexData] = useState(null); // { texture, aspect }

  const fallbackFaceTex = useMemo(() => createAvatarFaceTexture(), []);
  const bookLeftPageTex = useMemo(() => createBookPageTexture('left'), []);
  const bookRightPageTex = useMemo(() => createBookPageTexture('right'), []);

  const torsoGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.142, 0.02),
      new THREE.Vector2(0.138, 0.14),
      new THREE.Vector2(0.165, 0.3),
      new THREE.Vector2(0.18, 0.41),
      new THREE.Vector2(0.148, 0.47),
      new THREE.Vector2(0.064, 0.49),
      new THREE.Vector2(0.01, 0.49),
    ];
    return new THREE.LatheGeometry(pts, 24);
  }, []);

  const pelvisGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.01, -0.07),
      new THREE.Vector2(0.132, -0.05),
      new THREE.Vector2(0.148, 0.02),
      new THREE.Vector2(0.14, 0.08),
      new THREE.Vector2(0.01, 0.09),
    ];
    return new THREE.LatheGeometry(pts, 20);
  }, []);

  useEffect(() => {
    return () => {
      fallbackFaceTex.dispose();
      bookLeftPageTex.dispose();
      bookRightPageTex.dispose();
      torsoGeo.dispose();
      pelvisGeo.dispose();
    };
  }, [fallbackFaceTex, bookLeftPageTex, bookRightPageTex, torsoGeo, pelvisGeo]);

  // Detect rigged GLB or local reference photo in /public/
  useEffect(() => {
    let active = true;
    (async () => {
      for (const candidate of GLB_CANDIDATES) {
        try {
          const res = await fetch(candidate, { method: 'HEAD' });
          const ct = res.headers.get('content-type') || '';
          if (res.ok && !ct.includes('text/html')) {
            if (active) {
              setGlbUrl(candidate);
              onAvatarSourceChange?.('glb');
            }
            return;
          }
        } catch {
          // continue
        }
      }

      if (customPhotoUrl) return;

      for (const photoPath of PHOTO_CANDIDATES) {
        try {
          const res = await fetch(photoPath, { method: 'HEAD' });
          const ct = res.headers.get('content-type') || '';
          if (res.ok && ct.startsWith('image/')) {
            const loader = new THREE.TextureLoader();
            loader.load(photoPath, (tex) => {
              if (!active) {
                tex.dispose();
                return;
              }
              tex.colorSpace = THREE.SRGBColorSpace;
              const aspect = tex.image ? tex.image.width / tex.image.height : 1;
              setPhotoTexData({ texture: tex, aspect });
              onAvatarSourceChange?.('photo-2.5d');
            });
            return;
          }
        } catch {
          // continue
        }
      }

      if (active) {
        onAvatarSourceChange?.('temporary-sculpted');
      }
    })();

    return () => {
      active = false;
    };
  }, [customPhotoUrl, onAvatarSourceChange]);

  // Load user-uploaded photo immediately without distortion
  useEffect(() => {
    if (!customPhotoUrl) return undefined;
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(customPhotoUrl, (tex) => {
      if (!active) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      const aspect = tex.image ? tex.image.width / tex.image.height : 1;
      setPhotoTexData((prev) => {
        prev?.texture?.dispose();
        return { texture: tex, aspect };
      });
      onAvatarSourceChange?.('photo-2.5d');
    });
    return () => {
      active = false;
    };
  }, [customPhotoUrl, onAvatarSourceChange]);

  // Locomotion, Navigation & Sit/Stand State Machine Refs
  const keysRef = useRef(new Set());
  const velocityRef = useRef({ x: 0, z: 0 });
  const navQueueRef = useRef([]);
  const activeNavMetaRef = useRef(null);
  const desiredFacingYawRef = useRef(0);
  const hasFacingTargetRef = useRef(false);
  const walkCycleRef = useRef(0);
  const interactTimerRef = useRef(0);

  // Sit/Stand sub-states: 'standing' | 'approach-side' | 'step-seat' | 'sitting-down' | 'seated' | 'standing-up' | 'step-exit'
  const seatPhaseRef = useRef('standing');
  const sitProgressRef = useRef(0); // 0 = standing, 1 = fully seated
  const pendingPostStandNavRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      keysRef.current.add(e.code);
    };
    const onKeyUp = (e) => keysRef.current.delete(e.code);
    const onBlur = () => keysRef.current.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  // Trigger realistic stand-up animation when isSeated changes to false from UI
  useEffect(() => {
    if (!isSeated && (seatPhaseRef.current === 'seated' || seatPhaseRef.current === 'sitting-down')) {
      seatPhaseRef.current = 'standing-up';
    }
  }, [isSeated]);

  // Queue collision-free waypoint path whenever navCommand changes
  useEffect(() => {
    if (!navCommand || !rootRef.current) return;
    const { destinationId } = navCommand;
    const dest = DESTINATION_CONFIG[destinationId];
    if (!dest) return;

    // If seated and going somewhere else, trigger stand-up sequence first, then walk!
    if (
      (seatPhaseRef.current === 'seated' || seatPhaseRef.current === 'sitting-down') &&
      destinationId !== 'computer'
    ) {
      pendingPostStandNavRef.current = navCommand;
      seatPhaseRef.current = 'standing-up';
      onStandUp?.();
      return;
    }

    if (destinationId === 'computer' && seatPhaseRef.current === 'seated') {
      onArriveDestination?.(navCommand);
      return;
    }

    const currX = rootRef.current.position.x;
    const currZ = rootRef.current.position.z;
    const path = computeNavigationPath(currX, currZ, destinationId);
    navQueueRef.current = path;
    activeNavMetaRef.current = navCommand;
    hasFacingTargetRef.current = false;
    seatPhaseRef.current = 'standing';
  }, [navCommand, onStandUp, onArriveDestination]);

  useFrame(({ clock }, rawDelta) => {
    const root = rootRef.current;
    if (!root) return;

    const delta = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();
    const blend = 1 - Math.exp(-10 * delta);

    if (interactTimerRef.current > 0) {
      interactTimerRef.current = Math.max(0, interactTimerRef.current - delta);
    }

    const keys = keysRef.current;
    const mobile = mobileInputRef?.current ?? { x: 0, z: 0 };
    const allowManual = stage === 'inside';

    const inputZ = allowManual
      ? (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
      (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) +
      mobile.z
      : 0;
    const inputX = allowManual
      ? (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
      (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) +
      mobile.x
      : 0;

    const hasManualInput = Math.abs(inputX) > 0.05 || Math.abs(inputZ) > 0.05;
    const isRunningInput = keys.has('ShiftLeft') || keys.has('ShiftRight');

    // Manual WASD input stands up smoothly if seated, or interrupts auto-walk
    if (hasManualInput) {
      if (seatPhaseRef.current === 'seated' || seatPhaseRef.current === 'sitting-down') {
        seatPhaseRef.current = 'standing-up';
        pendingPostStandNavRef.current = null;
        onStandUp?.();
      } else if (seatPhaseRef.current !== 'standing-up' && seatPhaseRef.current !== 'step-exit') {
        seatPhaseRef.current = 'standing';
        navQueueRef.current = [];
        activeNavMetaRef.current = null;
        hasFacingTargetRef.current = false;
      }
    }

    let targetVx = 0;
    let targetVz = 0;
    let movingMode = 'idle';
    let ignoreCollisions = false;

    const seatX = CHAIR_CONFIG.position[0]; // 0.0
    const seatZ = CHAIR_CONFIG.position[2]; // -1.48

    // --- MULTI-PHASE REALISTIC SIT & STAND SEQUENCE ---
    if (seatPhaseRef.current === 'approach-side') {
      ignoreCollisions = true;
      const wpX = 0.48;
      const wpZ = -1.48;
      const dx = wpX - root.position.x;
      const dz = wpZ - root.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.07) {
        seatPhaseRef.current = 'step-seat';
      } else {
        targetVx = (dx / dist) * 1.65;
        targetVz = (dz / dist) * 1.65;
        movingMode = 'walk';
      }
    } else if (seatPhaseRef.current === 'step-seat') {
      ignoreCollisions = true;
      const wpX = seatX;
      const wpZ = seatZ - 0.02; // -1.50, centered squarely in front of cushion
      const dx = wpX - root.position.x;
      const dz = wpZ - root.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.05) {
        seatPhaseRef.current = 'sitting-down';
        desiredFacingYawRef.current = CHAIR_CONFIG.rotationY; // 0 = facing -Z monitors
        hasFacingTargetRef.current = true;
      } else {
        targetVx = (dx / dist) * 1.35;
        targetVz = (dz / dist) * 1.35;
        movingMode = 'walk';
      }
    } else if (seatPhaseRef.current === 'sitting-down') {
      ignoreCollisions = true;
      sitProgressRef.current = Math.min(1, sitProgressRef.current + delta * 1.9);
      // Slide hips gently back onto cushion (-1.42) so back touches backrest without clipping
      root.position.x = THREE.MathUtils.lerp(root.position.x, seatX, blend);
      root.position.z = THREE.MathUtils.lerp(root.position.z, seatZ + 0.06, blend);
      desiredFacingYawRef.current = CHAIR_CONFIG.rotationY;
      hasFacingTargetRef.current = true;

      if (sitProgressRef.current >= 0.99) {
        sitProgressRef.current = 1;
        seatPhaseRef.current = 'seated';
        if (activeNavMetaRef.current) {
          const meta = activeNavMetaRef.current;
          activeNavMetaRef.current = null;
          onArriveDestination?.(meta);
        }
      }
    } else if (seatPhaseRef.current === 'seated') {
      ignoreCollisions = true;
      sitProgressRef.current = 1;
      root.position.x = THREE.MathUtils.lerp(root.position.x, seatX, blend);
      root.position.z = THREE.MathUtils.lerp(root.position.z, seatZ + 0.06, blend);
      desiredFacingYawRef.current = CHAIR_CONFIG.rotationY;
      hasFacingTargetRef.current = true;
      velocityRef.current = { x: 0, z: 0 };
    } else if (seatPhaseRef.current === 'standing-up') {
      ignoreCollisions = true;
      sitProgressRef.current = Math.max(0, sitProgressRef.current - delta * 2.0);
      root.position.z = THREE.MathUtils.lerp(root.position.z, seatZ - 0.02, blend);
      if (sitProgressRef.current <= 0.02) {
        sitProgressRef.current = 0;
        seatPhaseRef.current = 'step-exit';
      }
    } else if (seatPhaseRef.current === 'step-exit') {
      ignoreCollisions = true;
      const wpX = 0.54;
      const wpZ = -1.12;
      const dx = wpX - root.position.x;
      const dz = wpZ - root.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.08) {
        seatPhaseRef.current = 'standing';
        if (pendingPostStandNavRef.current) {
          const nextCmd = pendingPostStandNavRef.current;
          pendingPostStandNavRef.current = null;
          navQueueRef.current = computeNavigationPath(
            root.position.x,
            root.position.z,
            nextCmd.destinationId
          );
          activeNavMetaRef.current = nextCmd;
        }
      } else {
        targetVx = (dx / dist) * 1.55;
        targetVz = (dz / dist) * 1.55;
        movingMode = 'walk';
      }
    } else if (hasManualInput) {
      sitProgressRef.current = 0;
      const camYaw = cameraYawRef?.current ?? 0;
      const fwdX = -Math.sin(camYaw);
      const fwdZ = -Math.cos(camYaw);
      const rightX = Math.cos(camYaw);
      const rightZ = -Math.sin(camYaw);

      let dirX = fwdX * inputZ + rightX * inputX;
      let dirZ = fwdZ * inputZ + rightZ * inputX;
      const len = Math.hypot(dirX, dirZ) || 1;
      dirX /= len;
      dirZ /= len;

      const speed = isRunningInput ? 3.65 : 2.05;
      targetVx = dirX * speed;
      targetVz = dirZ * speed;
      movingMode = isRunningInput ? 'run' : 'walk';
    } else if (navQueueRef.current.length > 0) {
      sitProgressRef.current = 0;
      const [wx, wz] = navQueueRef.current[0];
      const dx = wx - root.position.x;
      const dz = wz - root.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.11) {
        navQueueRef.current.shift();
        if (navQueueRef.current.length === 0 && activeNavMetaRef.current) {
          const meta = activeNavMetaRef.current;
          if (meta.sitOnArrive || meta.destinationId === 'computer') {
            // Walk smoothly into the chair from the side before sitting down!
            seatPhaseRef.current = 'approach-side';
          } else {
            activeNavMetaRef.current = null;
            const dest = DESTINATION_CONFIG[meta.destinationId];
            if (dest) {
              const lookDx = dest.lookAt[0] - root.position.x;
              const lookDz = dest.lookAt[2] - root.position.z;
              desiredFacingYawRef.current = Math.atan2(-lookDx, -lookDz);
              hasFacingTargetRef.current = true;
            }
            interactTimerRef.current = 2.2;
            onArriveDestination?.(meta);
          }
        }
      } else {
        const autoSpeed = 2.35;
        targetVx = (dx / dist) * autoSpeed;
        targetVz = (dz / dist) * autoSpeed;
        movingMode = 'walk';
      }
    }

    // Natural acceleration & deceleration
    const accelRate = movingMode === 'idle' ? 12 : 9.5;
    const vAlpha = 1 - Math.exp(-accelRate * delta);
    velocityRef.current.x = THREE.MathUtils.lerp(velocityRef.current.x, targetVx, vAlpha);
    velocityRef.current.z = THREE.MathUtils.lerp(velocityRef.current.z, targetVz, vAlpha);

    const speedNow = Math.hypot(velocityRef.current.x, velocityRef.current.z);

    if (
      seatPhaseRef.current !== 'seated' &&
      seatPhaseRef.current !== 'sitting-down' &&
      seatPhaseRef.current !== 'standing-up' &&
      speedNow > 0.03
    ) {
      const nextX = root.position.x + velocityRef.current.x * delta;
      const nextZ = root.position.z + velocityRef.current.z * delta;
      if (ignoreCollisions) {
        root.position.x = nextX;
        root.position.z = nextZ;
      } else {
        const resolved = resolveStudioCollision(nextX, nextZ, {
          ignoreChair: navQueueRef.current.length > 0,
        });
        root.position.x = resolved.x;
        root.position.z = resolved.z;
      }

      const moveYaw = Math.atan2(-velocityRef.current.x, -velocityRef.current.z);
      let diff = moveYaw - root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      root.rotation.y += diff * (1 - Math.exp(-10 * delta));
    } else if (hasFacingTargetRef.current) {
      let diff = desiredFacingYawRef.current - root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      root.rotation.y += diff * (1 - Math.exp(-9 * delta));
    }

    root.position.y = 0;

    if (avatarPosRef) {
      avatarPosRef.current.x = root.position.x;
      avatarPosRef.current.y = 0;
      avatarPosRef.current.z = root.position.z;
    }

    // Smooth animation state calculation
    const sitMix = sitProgressRef.current; // 0..1
    const isActivelyWalking = sitMix < 0.15 && speedNow > 0.18;
    const isActivelyRunning = sitMix < 0.15 && speedNow > 2.65;
    const isInteracting = sitMix < 0.15 && !isActivelyWalking && interactTimerRef.current > 0;

    const nextGlbState =
      sitMix > 0.5
        ? 'sit'
        : isActivelyRunning
          ? 'run'
          : isActivelyWalking
            ? 'walk'
            : isInteracting
              ? 'interact'
              : 'idle';
    if (glbUrl && glbAnimState !== nextGlbState) {
      setGlbAnimState(nextGlbState);
    }

    if (isActivelyWalking) {
      walkCycleRef.current += delta * (isActivelyRunning ? 11.8 : 7.4);
    }
    const wc = walkCycleRef.current;

    // Pelvis height blends smoothly between standing (0.86m) and seated (0.555m)
    const walkPelvisY = isActivelyWalking
      ? 0.85 + Math.abs(Math.sin(wc)) * (isActivelyRunning ? 0.045 : 0.024)
      : 0.86 + Math.sin(t * 1.6) * 0.005;
    const seatedPelvisY = 0.555 + Math.sin(t * 1.8) * 0.003;
    const targetPelvisY = THREE.MathUtils.lerp(walkPelvisY, seatedPelvisY, sitMix);

    if (pelvisRef.current) {
      pelvisRef.current.position.y = THREE.MathUtils.lerp(
        pelvisRef.current.position.y,
        targetPelvisY,
        blend
      );
    }

    // Leg & Knee blending (Standing/Walking <-> 90-deg Seated with feet flat on rug)
    let walkLHip = 0;
    let walkRHip = 0;
    let walkLKnee = 0.04;
    let walkRKnee = 0.04;

    if (isActivelyWalking) {
      const strideAmp = isActivelyRunning ? 0.72 : 0.44;
      const kneeAmp = isActivelyRunning ? 0.85 : 0.52;
      walkLHip = Math.sin(wc) * strideAmp;
      walkRHip = -Math.sin(wc) * strideAmp;
      walkLKnee = -Math.max(0, -Math.cos(wc) * kneeAmp);
      walkRKnee = -Math.max(0, Math.cos(wc) * kneeAmp);
    }

    const lHip = THREE.MathUtils.lerp(walkLHip, Math.PI * 0.47, sitMix);
    const rHip = THREE.MathUtils.lerp(walkRHip, Math.PI * 0.47, sitMix);
    const lKnee = THREE.MathUtils.lerp(walkLKnee, -Math.PI * 0.47, sitMix);
    const rKnee = THREE.MathUtils.lerp(walkRKnee, -Math.PI * 0.47, sitMix);

    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, lHip, blend);
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, rHip, blend);
    }
    if (leftShinRef.current && rightShinRef.current) {
      leftShinRef.current.rotation.x = THREE.MathUtils.lerp(leftShinRef.current.rotation.x, lKnee, blend);
      rightShinRef.current.rotation.x = THREE.MathUtils.lerp(rightShinRef.current.rotation.x, rKnee, blend);
    }

    // Arms: Standing / Walking / Book Pickup / Holding Open Book / Seated
    let standLArmX = 0.04;
    let standRArmX = 0.04;
    let standLForeX = 0.18;
    let standRForeX = 0.18;
    let standLArmZ = 0.1;
    let standRArmZ = -0.1;

    if (isActivelyWalking) {
      const armAmp = isActivelyRunning ? 0.68 : 0.38;
      standLArmX = -Math.sin(wc) * armAmp;
      standRArmX = Math.sin(wc) * armAmp;
      standLForeX = isActivelyRunning ? 0.92 : 0.3;
      standRForeX = isActivelyRunning ? 0.92 : 0.3;
    } else if (bookPickupState === 'reaching' && sitMix < 0.15) {
      standLArmX = 0.12;
      standRArmX = 1.08 + Math.sin(t * 4.5) * 0.04;
      standLForeX = 0.28;
      standRForeX = 0.32;
      standRArmZ = -0.06;
    } else if (bookPickupState === 'holding' && sitMix < 0.15) {
      standLArmX = 0.5;
      standRArmX = 0.5;
      standLForeX = 0.96;
      standRForeX = 0.96;
      standLArmZ = -0.14;
      standRArmZ = 0.14;
    } else {
      standLArmX = Math.sin(t * 1.4) * 0.03;
      standRArmX = -Math.sin(t * 1.4) * 0.03;
      if (isInteracting) {
        standRArmX = 0.74 + Math.sin(t * 3.0) * 0.06;
        standRForeX = 0.74;
        standRArmZ = -0.26;
      }
    }

    // Seated typing & mouse hand target angles
    const sitLArmX = 0.68 + Math.sin(t * 8.2) * 0.035;
    const sitLForeX = 0.86 + Math.cos(t * 9.6) * 0.04;
    const sitRArmX = 0.64;
    const sitRForeX = 0.84;

    const lArmX = THREE.MathUtils.lerp(standLArmX, sitLArmX, sitMix);
    const rArmX = THREE.MathUtils.lerp(standRArmX, sitRArmX, sitMix);
    const lArmZ = THREE.MathUtils.lerp(standLArmZ, 0.08, sitMix);
    const rArmZ = THREE.MathUtils.lerp(
      standRArmZ,
      -0.16 + Math.sin(t * 1.6) * 0.035,
      sitMix
    );
    const lForeX = THREE.MathUtils.lerp(standLForeX, sitLForeX, sitMix);
    const rForeX = THREE.MathUtils.lerp(standRForeX, sitRForeX, sitMix);

    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, lArmX, blend);
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rArmX, blend);
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, lArmZ, blend);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, rArmZ, blend);
    }
    if (leftForearmRef.current && rightForearmRef.current) {
      leftForearmRef.current.rotation.x = THREE.MathUtils.lerp(leftForearmRef.current.rotation.x, lForeX, blend);
      rightForearmRef.current.rotation.x = THREE.MathUtils.lerp(rightForearmRef.current.rotation.x, rForeX, blend);
    }

    if (torsoRef.current) {
      const standPitch = isActivelyRunning ? -0.14 : isActivelyWalking ? -0.05 : 0;
      const sitPitch = 0.05; // Slight natural lean back against lumbar support
      const targetPitch = THREE.MathUtils.lerp(standPitch, sitPitch, sitMix);
      torsoRef.current.rotation.x = THREE.MathUtils.lerp(torsoRef.current.rotation.x, targetPitch, blend);
      torsoRef.current.scale.setScalar(1 + Math.sin(t * 1.8) * 0.008);
    }

    if (headRef.current) {
      const headYaw =
        sitMix > 0.5
          ? Math.sin(t * 0.55) * 0.24
          : bookPickupState !== 'idle'
            ? Math.sin(t * 0.9) * 0.04
            : isInteracting
              ? Math.sin(t * 1.5) * 0.1
              : Math.sin(t * 0.7) * 0.1;
      const headPitch =
        sitMix > 0.5
          ? -0.04
          : bookPickupState === 'holding'
            ? -0.24
            : bookPickupState === 'reaching'
              ? -0.06
              : isInteracting
                ? -0.05
                : 0;
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, headYaw, blend);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, headPitch, blend);
    }
  });

  // Natural aspect ratio dimensions for un-distorted 2.5D photo portrait head
  const photoPlaneHeight = 0.27;
  const photoPlaneWidth = photoTexData
    ? THREE.MathUtils.clamp(photoPlaneHeight * photoTexData.aspect, 0.18, 0.32)
    : 0.22;

  const sculptedRig = (
    <group ref={pelvisRef} position={[0, 0.86, 0]}>
      <mesh geometry={pelvisGeo} scale={[1.15, 1, 0.8]} castShadow>
        <meshStandardMaterial color="#0b0f18" roughness={0.78} metalness={0.08} />
      </mesh>

      <group ref={torsoRef} position={[0, 0.06, 0]}>
        <mesh geometry={torsoGeo} scale={[1.18, 1, 0.78]} castShadow receiveShadow>
          <meshStandardMaterial color="#0d111a" roughness={0.68} metalness={0.14} />
        </mesh>

        <mesh position={[0, 0.37, -0.105]} rotation={[0.14, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.032, 0.18, 16]} />
          <meshStandardMaterial color="#1e293b" roughness={0.75} />
        </mesh>

        {[-0.055, 0.055].map((lx, idx) => (
          <mesh
            key={idx}
            position={[lx, 0.34, -0.118]}
            rotation={[0.08, 0, idx === 0 ? -0.22 : 0.22]}
            castShadow
          >
            <capsuleGeometry args={[0.018, 0.18, 6, 10]} />
            <meshStandardMaterial color="#151b28" roughness={0.55} metalness={0.18} />
          </mesh>
        ))}

        {/* HEAD: Either Un-distorted 2.5D Real Photo Portrait OR Temporary Sculpted Head */}
        <group ref={headRef} position={[0, 0.52, 0]}>
          <mesh position={[0, -0.02, 0]} castShadow>
            <cylinderGeometry args={[0.048, 0.058, 0.1, 16]} />
            <meshStandardMaterial color="#cc9570" roughness={0.62} />
          </mesh>

          {photoTexData ? (
            /* 2.5D Photo-Based Portrait Card (zero stretching/distortion) */
            <group position={[0, 0.125, 0]}>
              {/* Slim Titanium Backing Frame */}
              <mesh castShadow>
                <boxGeometry args={[photoPlaneWidth + 0.018, photoPlaneHeight + 0.018, 0.018]} />
                <meshStandardMaterial color="#0f172a" roughness={0.32} metalness={0.8} />
              </mesh>
              {/* Front Photo (-Z forward) */}
              <mesh position={[0, 0, -0.011]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[photoPlaneWidth, photoPlaneHeight]} />
                <meshStandardMaterial
                  map={photoTexData.texture}
                  roughness={0.45}
                  metalness={0.05}
                />
              </mesh>
              {/* Back Photo (+Z visible when orbiting behind) */}
              <mesh position={[0, 0, 0.011]}>
                <planeGeometry args={[photoPlaneWidth, photoPlaneHeight]} />
                <meshStandardMaterial
                  map={photoTexData.texture}
                  roughness={0.45}
                  metalness={0.05}
                />
              </mesh>
            </group>
          ) : (
            /* Temporary Sculpted Head until Reference Photo / GLB is Provided */
            <>
              <mesh
                position={[0, 0.105, 0]}
                rotation={[0, Math.PI / 2, 0]}
                scale={[0.92, 1.08, 0.86]}
                castShadow
              >
                <sphereGeometry args={[0.108, 28, 24]} />
                <meshStandardMaterial map={fallbackFaceTex} roughness={0.58} metalness={0.04} />
              </mesh>
              {[-0.095, 0.095].map((ex, idx) => (
                <mesh key={idx} position={[ex, 0.1, 0.008]} scale={[0.45, 1, 0.7]}>
                  <sphereGeometry args={[0.024, 10, 10]} />
                  <meshStandardMaterial color="#c48c68" roughness={0.65} />
                </mesh>
              ))}
              <group position={[0, 0.14, 0.012]}>
                <mesh scale={[0.94, 0.86, 0.96]} castShadow>
                  <sphereGeometry args={[0.114, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
                  <meshStandardMaterial color="#0b0e17" roughness={0.78} metalness={0.1} />
                </mesh>
                <mesh position={[-0.02, 0.045, -0.068]} rotation={[0.35, 0.2, -0.18]} castShadow>
                  <capsuleGeometry args={[0.036, 0.075, 8, 12]} />
                  <meshStandardMaterial color="#0d111c" roughness={0.75} />
                </mesh>
                <mesh position={[0.032, 0.05, -0.062]} rotation={[0.28, -0.15, 0.2]} castShadow>
                  <capsuleGeometry args={[0.032, 0.065, 8, 12]} />
                  <meshStandardMaterial color="#0d111c" roughness={0.75} />
                </mesh>
              </group>
            </>
          )}
        </group>

        {/* LEFT ARM */}
        <group ref={leftArmRef} position={[-0.22, 0.41, 0]}>
          <mesh position={[0, -0.12, 0]} castShadow>
            <capsuleGeometry args={[0.048, 0.18, 8, 14]} />
            <meshStandardMaterial color="#0d111a" roughness={0.68} metalness={0.14} />
          </mesh>
          <group ref={leftForearmRef} position={[0, -0.24, 0]}>
            <mesh position={[0, -0.11, 0]} castShadow>
              <capsuleGeometry args={[0.04, 0.17, 8, 14]} />
              <meshStandardMaterial color="#0f1420" roughness={0.65} metalness={0.14} />
            </mesh>
            <mesh position={[0, -0.19, 0]}>
              <cylinderGeometry args={[0.042, 0.042, 0.018, 16]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.9} />
            </mesh>
            <mesh position={[0, -0.24, -0.01]} scale={[0.75, 1.1, 0.9]} castShadow>
              <sphereGeometry args={[0.036, 12, 12]} />
              <meshStandardMaterial color="#cc9570" roughness={0.62} />
            </mesh>
          </group>
        </group>

        {/* RIGHT ARM */}
        <group ref={rightArmRef} position={[0.22, 0.41, 0]}>
          <mesh position={[0, -0.12, 0]} castShadow>
            <capsuleGeometry args={[0.048, 0.18, 8, 14]} />
            <meshStandardMaterial color="#0d111a" roughness={0.68} metalness={0.14} />
          </mesh>
          <group ref={rightForearmRef} position={[0, -0.24, 0]}>
            <mesh position={[0, -0.11, 0]} castShadow>
              <capsuleGeometry args={[0.04, 0.17, 8, 14]} />
              <meshStandardMaterial color="#0f1420" roughness={0.65} metalness={0.14} />
            </mesh>
            <mesh position={[0, -0.24, -0.01]} scale={[0.75, 1.1, 0.9]} castShadow>
              <sphereGeometry args={[0.036, 12, 12]} />
              <meshStandardMaterial color="#cc9570" roughness={0.62} />
            </mesh>
            {/* Closed Book in Right Hand during Pickup Reach */}
            {bookPickupState === 'reaching' && (
              <group position={[0, -0.26, -0.06]} rotation={[0.35, 0, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[0.16, 0.028, 0.21]} />
                  <meshStandardMaterial
                    color="#0c4a6e"
                    emissive="#00d4ff"
                    emissiveIntensity={0.6}
                    roughness={0.35}
                    metalness={0.5}
                  />
                </mesh>
                <mesh position={[0, 0.016, 0]}>
                  <boxGeometry args={[0.145, 0.008, 0.195]} />
                  <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={0.55} />
                </mesh>
              </group>
            )}
          </group>
        </group>

        {/* OPEN 3D EDUCATION BOOK CRADLED IN HANDS */}
        {bookPickupState === 'holding' && (
          <group position={[0, 0.16, -0.34]} rotation={[0.58, 0, 0]}>
            {/* Glowing Spine Hinge */}
            <mesh position={[0, -0.008, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.22, 12]} />
              <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={1.6} />
            </mesh>
            {/* Left Half Cover & Printed Folio Page */}
            <group position={[-0.085, 0.012, 0]} rotation={[0, 0, -0.24]}>
              <mesh castShadow>
                <boxGeometry args={[0.17, 0.014, 0.22]} />
                <meshStandardMaterial color="#0c4a6e" roughness={0.35} metalness={0.55} />
              </mesh>
              <mesh position={[0, 0.01, 0]}>
                <boxGeometry args={[0.155, 0.008, 0.205]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.15, 0.196]} />
                <meshStandardMaterial
                  map={bookLeftPageTex}
                  emissiveMap={bookLeftPageTex}
                  emissive="#ffffff"
                  emissiveIntensity={0.4}
                  roughness={0.9}
                />
              </mesh>
            </group>
            {/* Right Half Cover & Printed Folio Page */}
            <group position={[0.085, 0.012, 0]} rotation={[0, 0, 0.24]}>
              <mesh castShadow>
                <boxGeometry args={[0.17, 0.014, 0.22]} />
                <meshStandardMaterial color="#312e81" roughness={0.35} metalness={0.55} />
              </mesh>
              <mesh position={[0, 0.01, 0]}>
                <boxGeometry args={[0.155, 0.008, 0.205]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.15, 0.196]} />
                <meshStandardMaterial
                  map={bookRightPageTex}
                  emissiveMap={bookRightPageTex}
                  emissive="#ffffff"
                  emissiveIntensity={0.4}
                  roughness={0.9}
                />
              </mesh>
            </group>
          </group>
        )}
      </group>

      {/* LEFT LEG */}
      <group ref={leftLegRef} position={[-0.095, -0.02, 0]}>
        <mesh position={[0, -0.19, 0]} castShadow>
          <capsuleGeometry args={[0.068, 0.26, 8, 16]} />
          <meshStandardMaterial color="#0b0f18" roughness={0.78} metalness={0.08} />
        </mesh>
        <group ref={leftShinRef} position={[0, -0.38, 0]}>
          <mesh position={[0, -0.19, 0]} castShadow>
            <capsuleGeometry args={[0.056, 0.27, 8, 16]} />
            <meshStandardMaterial color="#090d16" roughness={0.78} metalness={0.08} />
          </mesh>
          <group position={[0, -0.37, -0.035]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 1.35, 0.72]} castShadow>
              <capsuleGeometry args={[0.052, 0.095, 8, 12]} />
              <meshStandardMaterial color="#111827" roughness={0.48} metalness={0.22} />
            </mesh>
            <mesh position={[0, -0.028, 0]}>
              <boxGeometry args={[0.104, 0.018, 0.22]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.45} metalness={0.35} />
            </mesh>
          </group>
        </group>
      </group>

      {/* RIGHT LEG */}
      <group ref={rightLegRef} position={[0.095, -0.02, 0]}>
        <mesh position={[0, -0.19, 0]} castShadow>
          <capsuleGeometry args={[0.068, 0.26, 8, 16]} />
          <meshStandardMaterial color="#0b0f18" roughness={0.78} metalness={0.08} />
        </mesh>
        <group ref={rightShinRef} position={[0, -0.38, 0]}>
          <mesh position={[0, -0.19, 0]} castShadow>
            <capsuleGeometry args={[0.056, 0.27, 8, 16]} />
            <meshStandardMaterial color="#090d16" roughness={0.78} metalness={0.08} />
          </mesh>
          <group position={[0, -0.37, -0.035]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 1.35, 0.72]} castShadow>
              <capsuleGeometry args={[0.052, 0.095, 8, 12]} />
              <meshStandardMaterial color="#111827" roughness={0.48} metalness={0.22} />
            </mesh>
            <mesh position={[0, -0.028, 0]}>
              <boxGeometry args={[0.104, 0.018, 0.22]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.45} metalness={0.35} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );

  return (
    <group ref={rootRef} name="developer-avatar" position={[0, 0, 1.55]} rotation={[0, 0, 0]}>
      {glbUrl ? (
        <AvatarErrorBoundary fallback={sculptedRig}>
          <Suspense fallback={sculptedRig}>
            <GlbAvatar url={glbUrl} animState={glbAnimState} />
          </Suspense>
        </AvatarErrorBoundary>
      ) : (
        sculptedRig
      )}
    </group>
  );
}
