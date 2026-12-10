import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ROOM_DIMENSIONS } from '../data/roomConfig';
import InteractiveObject from './InteractiveObject';
import {
  createDigitalClockTexture,
  createWallFrameTexture,
} from './proceduralTextures';

/**
 * Reusable 3D anti-glare glass wall frame with metallic standoffs & optional real portrait.
 */
function GlassWallFrame({
  position,
  rotation = [0, 0, 0],
  width = 0.62,
  height = 0.46,
  texture,
  photoTexture = null,
  accent = '#00d4ff',
  highlighted = false,
}) {
  const standoffX = width / 2 - 0.035;
  const standoffY = height / 2 - 0.035;

  return (
    <group position={position} rotation={rotation}>
      {/* Backing Frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[width, height, 0.024]} />
        <meshStandardMaterial color="#0b101b" roughness={0.45} metalness={0.7} />
      </mesh>
      {/* Subtle Emissive Border */}
      <mesh position={[0, 0, 0.01]}>
        <boxGeometry args={[width - 0.016, height - 0.016, 0.008]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={highlighted ? 2.4 : 0.72}
        />
      </mesh>
      {/* Anti-Glare Crisp Matte Display Artwork */}
      <mesh position={[0, 0, 0.016]}>
        <planeGeometry args={[width - 0.04, height - 0.04]} />
        <meshStandardMaterial
          map={texture}
          emissiveMap={texture}
          emissive="#ffffff"
          emissiveIntensity={highlighted ? 1.05 : 0.78}
          roughness={0.94}
          metalness={0.0}
        />
      </mesh>
      {/* Real Developer Portrait Inset inside About Me Wall Frame */}
      {photoTexture && (
        <mesh position={[0, height * 0.09, 0.019]}>
          <planeGeometry args={[width * 0.34, height * 0.44]} />
          <meshStandardMaterial
            map={photoTexture}
            emissiveMap={photoTexture}
            emissive="#ffffff"
            emissiveIntensity={highlighted ? 0.52 : 0.36}
            roughness={0.9}
            metalness={0.0}
          />
        </mesh>
      )}
      {/* Anti-Reflective Thin Protective Glass Layer & Corner Standoffs */}
      <mesh position={[0, 0, 0.026]}>
        <boxGeometry args={[width - 0.01, height - 0.01, 0.005]} />
        <meshPhysicalMaterial
          color="#bae6fd"
          roughness={0.72}
          metalness={0.0}
          transparent
          opacity={0.05}
        />
      </mesh>
      {[
        [-standoffX, standoffY],
        [standoffX, standoffY],
        [-standoffX, -standoffY],
        [standoffX, -standoffY],
      ].map(([sx, sy], idx) => (
        <mesh key={idx} position={[sx, sy, 0.026]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.009, 0.009, 0.024, 10]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Wall decorations across the studio:
 * - 7. CERTIFICATE WALL (Left Wall front-half: 3 three-dimensional glass frames + gallery light)
 * - Photo Frame (Entrance Wall Left: About Me demo profile)
 * - Entrance Wall Right Art Frame & Right Wall Digital LED Clock
 */
export default function WallDecor({
  lightsOn = true,
  isInside = false,
  hoveredId = null,
  onHover,
  onSelect,
}) {
  const halfW = ROOM_DIMENSIONS.width / 2;
  const halfD = ROOM_DIMENSIONS.depth / 2;
  const trackLightMatRef = useRef(null);
  const [wallPhotoTex, setWallPhotoTex] = useState(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      '/images/anmol-profile.jpg',
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        setWallPhotoTex(tex);
      },
      undefined,
      () => {
        // Fallback smoothly to vector frame if local image missing
      }
    );
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => () => wallPhotoTex?.dispose(), [wallPhotoTex]);

  useFrame((_, rawDelta) => {
    if (!trackLightMatRef.current) return;
    const alpha = 1 - Math.exp(-6.5 * Math.min(rawDelta, 0.05));
    trackLightMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
      trackLightMatRef.current.emissiveIntensity,
      lightsOn ? 2.4 : 0.2,
      alpha
    );
  });

  const textures = useMemo(
    () => ({
      photoFrame: createWallFrameTexture({
        badge: 'ABOUT ME // DEVELOPER PROFILE',
        title: 'ANMOL KUMAR',
        subtitle: 'Aspiring Full-Stack Developer',
        accent: '#00d4ff',
        variant: 'profile',
        hasPhoto: Boolean(wallPhotoTex),
      }),
      cert1: createWallFrameTexture({
        badge: 'CERTIFICATE 01 // HACKATHON',
        title: 'HACKSPHERE 2.0',
        subtitle: '24-Hour Hackathon Participation',
        accent: '#00d4ff',
      }),
      cert2: createWallFrameTexture({
        badge: 'CERTIFICATE 02 // HACKATHON',
        title: 'HACKSPHERE 2K25',
        subtitle: '24-Hour Hackathon Participation',
        accent: '#8b5cf6',
      }),
      cert3: createWallFrameTexture({
        badge: 'CERTIFICATE 03 // FINANCE',
        title: 'CYBERSECURITY FINANCE',
        subtitle: 'Google Drive Verified Preview',
        accent: '#38bdf8',
      }),
      cert4: createWallFrameTexture({
        badge: 'CERTIFICATE 04 // WEB DEV',
        title: 'FULL STACK DEVELOPMENT',
        subtitle: 'Full Stack Learning Certificate',
        accent: '#00d4ff',
      }),
      cert5: createWallFrameTexture({
        badge: 'CERTIFICATE 05 // DIPLOMA',
        title: 'ADCA',
        subtitle: 'Adv. Diploma in Computer Apps',
        accent: '#8b5cf6',
      }),
      cert6: createWallFrameTexture({
        badge: 'CERTIFICATE 06 // GEN AI',
        title: 'GENERATIVE AI LITERACY',
        subtitle: 'Generative AI Learning',
        accent: '#38bdf8',
      }),
      cert7: createWallFrameTexture({
        badge: 'CERTIFICATE 07 // FREECODECAMP',
        title: 'PYTHON DEVELOPER',
        subtitle: '300 Hours • freeCodeCamp',
        accent: '#00d4ff',
      }),
      cert8: createWallFrameTexture({
        badge: 'CERTIFICATE 08 // DELOITTE',
        title: 'TECH JOB SIMULATION',
        subtitle: 'Coding & Development • Forage',
        accent: '#10b981',
      }),
      art1: createWallFrameTexture({
        title: 'NEURAL HORIZON 01',
        accent: '#8b5cf6',
        variant: 'art',
      }),
      clock: createDigitalClockTexture(),
    }),
    [wallPhotoTex]
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      textures.clock?.userData?.updateClock?.();
    }, 1000);
    return () => {
      clearInterval(timer);
      Object.values(textures).forEach((t) => t.dispose());
    };
  }, [textures]);

  const hexPositions = useMemo(
    () => [
      [-0.35, 0.22],
      [0, 0.22],
      [0.35, 0.22],
      [-0.175, -0.09],
      [0.175, -0.09],
    ],
    []
  );

  return (
    <group name="wall-decoration">
      {/* 7. CERTIFICATE WALL (Left Wall front-half: world z = +0.55 to +2.35) */}
      <group position={[-halfW + 0.025, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        {/* Backing Gallery Panel */}
        <mesh position={[-1.4, 1.66, 0]} receiveShadow>
          <boxGeometry args={[2.18, 1.28, 0.018]} />
          <meshStandardMaterial color="#131b2d" roughness={0.76} />
        </mesh>
        <mesh position={[-1.4, 1.01, 0.012]}>
          <boxGeometry args={[2.14, 0.014, 0.012]} />
          <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={1.8} />
        </mesh>

        {/* Overhead Gallery Track Light Bar */}
        <group position={[-1.4, 2.38, 0.14]}>
          <mesh castShadow>
            <boxGeometry args={[1.95, 0.028, 0.04]} />
            <meshStandardMaterial color="#0b101b" roughness={0.35} metalness={0.8} />
          </mesh>
          <mesh position={[0, -0.016, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.82, 0.026]} />
            <meshStandardMaterial
              ref={trackLightMatRef}
              color="#e0f2fe"
              emissive="#bae6fd"
              emissiveIntensity={2.4}
            />
          </mesh>
        </group>

        {/* Individual Clickable Certificate Frames (4x2 gallery: clicking one opens ONLY that certificate) */}
        {[
          { id: 'cert-01', label: 'HackSphere 2.0 Certificate', pos: [-2.14, 1.92, 0.024], w: 0.45, h: 0.34, tex: textures.cert1, accent: '#00d4ff', accentName: 'cyan' },
          { id: 'cert-02', label: 'HackSphere 2K25 Certificate', pos: [-1.65, 1.92, 0.024], w: 0.45, h: 0.34, tex: textures.cert2, accent: '#8b5cf6', accentName: 'purple' },
          { id: 'cert-03', label: 'Cybersecurity Finance Certificate', pos: [-1.16, 1.92, 0.024], w: 0.45, h: 0.34, tex: textures.cert3, accent: '#38bdf8', accentName: 'cyan' },
          { id: 'cert-04', label: 'Full Stack Development Certificate', pos: [-0.67, 1.92, 0.024], w: 0.45, h: 0.34, tex: textures.cert4, accent: '#00d4ff', accentName: 'cyan' },
          { id: 'cert-05', label: 'ADCA Certificate', pos: [-2.14, 1.4, 0.024], w: 0.45, h: 0.34, tex: textures.cert5, accent: '#8b5cf6', accentName: 'purple' },
          { id: 'cert-06', label: 'Generative AI Literacy Certificate', pos: [-1.65, 1.4, 0.024], w: 0.45, h: 0.34, tex: textures.cert6, accent: '#38bdf8', accentName: 'cyan' },
          { id: 'cert-07', label: 'Python Developer Certification (freeCodeCamp)', pos: [-1.16, 1.4, 0.024], w: 0.45, h: 0.34, tex: textures.cert7, accent: '#00d4ff', accentName: 'cyan' },
          { id: 'cert-08', label: 'Deloitte Technology Job Simulation', pos: [-0.67, 1.4, 0.024], w: 0.45, h: 0.34, tex: textures.cert8, accent: '#10b981', accentName: 'cyan' },
        ].map((cert) => (
          <InteractiveObject
            key={cert.id}
            id={cert.id}
            label={cert.label}
            accent={cert.accentName}
            enabled={isInside}
            hoveredId={hoveredId}
            onHover={onHover}
            onSelect={onSelect}
            tooltipPosition={[cert.pos[0], cert.pos[1] - 0.25, 0.14]}
          >
            <GlassWallFrame
              position={cert.pos}
              width={cert.w}
              height={cert.h}
              texture={cert.tex}
              accent={cert.accent}
              highlighted={hoveredId === cert.id || hoveredId === 'certificates'}
            />
          </InteractiveObject>
        ))}
      </group>

      {/* ENTRANCE WALL INTERIOR: Photo Frame (Left) & Wall Art (Right) */}
      <group position={[0, 0, halfD - 0.025]} rotation={[0, Math.PI, 0]}>
        {/* Left of Door -> PHOTO FRAME (ABOUT ME) with Real Portrait */}
        <InteractiveObject
          id="photo"
          label="About Me — Anmol Kumar"
          accent="cyan"
          enabled={isInside}
          hoveredId={hoveredId}
          onHover={onHover}
          onSelect={onSelect}
          tooltipPosition={[2.05, 1.25, 0.16]}
        >
          <GlassWallFrame
            position={[2.05, 1.66, 0.024]}
            width={0.78}
            height={0.58}
            texture={textures.photoFrame}
            photoTexture={wallPhotoTex}
            accent="#00d4ff"
            highlighted={hoveredId === 'photo'}
          />
        </InteractiveObject>

        {/* Right of Door -> Futuristic Wall Art */}
        <GlassWallFrame
          position={[-2.05, 1.66, 0.024]}
          width={0.78}
          height={0.54}
          texture={textures.art1}
          accent="#8b5cf6"
        />
      </group>

      {/* RIGHT WALL (+X): Digital LED Wall Clock & Geometric Hex Cluster */}
      <group position={[halfW - 0.025, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <group position={[1.82, 2.38, 0.018]}>
          {hexPositions.slice(0, 3).map(([hx, hy], idx) => (
            <mesh key={idx} position={[hx, hy, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.16, 0.16, 0.026, 6]} />
              <meshStandardMaterial color="#1b243b" roughness={0.62} metalness={0.2} />
            </mesh>
          ))}
        </group>

        {/* Futuristic Digital LED Wall Clock */}
        <group position={[1.82, 1.88, 0.028]}>
          <mesh castShadow>
            <boxGeometry args={[0.58, 0.22, 0.036]} />
            <meshStandardMaterial color="#0b101b" roughness={0.32} metalness={0.8} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[0.54, 0.18]} />
            <meshStandardMaterial
              map={textures.clock}
              emissiveMap={textures.clock}
              emissive="#ffffff"
              emissiveIntensity={1.08}
              roughness={0.18}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
