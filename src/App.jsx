import { Component, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import DesktopOSOverlay from './components/desktop/DesktopOSOverlay';
import StudioHUD from './components/hud/StudioHUD';
import PortfolioPanel from './components/panels/PortfolioPanel';
import { STUDIO_CAMERA_PRESETS } from './data/portfolioSections';
import StudioScene from './three/StudioScene';
import { STUDIO_TRACKS, studioAudio } from './utils/studioAudio';

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#04060e] px-6 text-center text-slate-200">
          <p className="font-mono text-xs tracking-widest text-cyan-400 uppercase">
            WebGL Context Unavailable
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-white">
            Unable to initialize FUTUREVERSE Studio
          </h2>
          <p className="mt-2 max-w-md text-sm text-slate-400">
            Please ensure hardware acceleration / WebGL is enabled in your browser and reload.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

function StudioLoader() {
  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center bg-[#04060e]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-cyan-400/25 border-t-cyan-400" />
        <p className="font-mono text-xs tracking-[0.2em] text-cyan-300 uppercase">
          Loading FUTUREVERSE Studio...
        </p>
      </div>
    </div>
  );
}

/**
 * Root FUTUREVERSE Interactive 3D Developer Portfolio:
 * Orchestrates entrance transition, real avatar movement, smart destination navigation,
 * visitor command/voice interface, 3-monitor desktop mode, and object info panels.
 */
export default function App() {
  const [stage, setStage] = useState('outside'); // 'outside' | 'entering' | 'inside'
  const [doorOpen, setDoorOpen] = useState(false);
  const [lightsOn, setLightsOn] = useState(true);
  const [customPhotoUrl, setCustomPhotoUrl] = useState(() => {
    try {
      return localStorage.getItem('futureverse_avatar_photo') || null;
    } catch {
      return null;
    }
  });
  const [avatarSource, setAvatarSource] = useState('temporary-sculpted');
  const [isSeated, setIsSeated] = useState(false);
  const [bookPickupState, setBookPickupState] = useState('idle'); // 'idle' | 'reaching' | 'holding'
  const [isDesktopMode, setIsDesktopMode] = useState(false);
  const [desktopOverlayTab, setDesktopOverlayTab] = useState(null); // null | 'about' | 'projects' | 'dashboard'
  const [navCommand, setNavCommand] = useState(null);
  const [arrivedDestination, setArrivedDestination] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [activeObjectId, setActiveObjectId] = useState(null);
  const [focusedCertId, setFocusedCertId] = useState(null);
  const [focusedProjectId, setFocusedProjectId] = useState(null);
  const [inspectObjectId, setInspectObjectId] = useState(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(STUDIO_TRACKS[0]);
  const userPausedMusicRef = useRef(false);

  const mobileInputRef = useRef({ x: 0, z: 0 });
  const bookTimersRef = useRef([]);

  const clearBookTimers = useCallback(() => {
    bookTimersRef.current.forEach((id) => clearTimeout(id));
    bookTimersRef.current = [];
  }, []);

  useEffect(
    () => () => {
      clearBookTimers();
      studioAudio.pause();
    },
    [clearBookTimers]
  );

  const handleToggleMusic = useCallback(async () => {
    if (musicPlaying) {
      userPausedMusicRef.current = true;
      studioAudio.pause();
      setMusicPlaying(false);
    } else {
      userPausedMusicRef.current = false;
      const ok = await studioAudio.play();
      setMusicPlaying(Boolean(ok));
    }
  }, [musicPlaying]);

  const handleNextTrack = useCallback(async () => {
    userPausedMusicRef.current = false;
    const next = await studioAudio.nextTrack();
    setCurrentTrack(next);
    setMusicPlaying(true);
  }, []);

  const startEducationBookSequence = useCallback(() => {
    clearBookTimers();
    setInspectObjectId('bookshelf');
    setBookPickupState('reaching');

    const t1 = setTimeout(() => {
      setBookPickupState('holding');
    }, 520);

    const t2 = setTimeout(() => {
      setActiveObjectId('bookshelf');
    }, 1150);

    bookTimersRef.current = [t1, t2];
  }, [clearBookTimers]);

  const handleEnterStudio = useCallback(() => {
    if (stage !== 'outside') return;
    setDoorOpen(true);
    setStage('entering');
    if (!userPausedMusicRef.current) {
      studioAudio.play().then((ok) => {
        if (ok) setMusicPlaying(true);
      });
    }
  }, [stage]);

  const handleEnteredStudio = useCallback(() => {
    setStage('inside');
  }, []);

  // Smart Destination Navigation: walks character along collision-free path to zone
  const handleNavigateTo = useCallback(
    (destinationId, options = {}) => {
      if (stage !== 'inside') return;
      clearBookTimers();
      setBookPickupState('idle');
      setActiveObjectId(null);
      setFocusedCertId(null);
      setFocusedProjectId(null);
      setDesktopOverlayTab(null);
      setIsDesktopMode(false);
      setArrivedDestination(null);
      setInspectObjectId(null);

      setNavCommand({
        destinationId,
        sitOnArrive: destinationId === 'computer' || Boolean(options.sitOnArrive),
        openOnArrive: options.openOnArrive ?? destinationId !== 'computer',
        nonce: Date.now(),
      });
      setHoveredId(destinationId);
    },
    [stage, clearBookTimers]
  );

  // Called by DeveloperAvatar upon reaching the destination waypoint
  const handleArriveDestination = useCallback(
    (meta) => {
      const destId = meta?.destinationId;
      if (!destId) return;

      if (meta.sitOnArrive || destId === 'computer') {
        setIsSeated(true);
        setIsDesktopMode(true);
        setArrivedDestination('computer');
        setInspectObjectId(null);
        setHoveredId(null);
      } else if (destId === 'bookshelf' && meta.openOnArrive !== false) {
        setArrivedDestination('bookshelf');
        setHoveredId('bookshelf');
        startEducationBookSequence();
      } else {
        setArrivedDestination(destId);
        setInspectObjectId(destId);
        setHoveredId(destId);
        if (meta.openOnArrive !== false) {
          setActiveObjectId(destId);
        }
      }
    },
    [startEducationBookSequence]
  );

  const handleSitAtDesk = useCallback(() => {
    if (isSeated) {
      setIsDesktopMode(true);
      return;
    }
    handleNavigateTo('computer', { sitOnArrive: true });
  }, [isSeated, handleNavigateTo]);

  const handleStandUp = useCallback(() => {
    setIsSeated(false);
    setIsDesktopMode(false);
    setDesktopOverlayTab(null);
    setArrivedDestination(null);
  }, []);

  const handleOpenDesktopTab = useCallback(
    (tab) => {
      if (stage !== 'inside') return;
      setActiveObjectId(null);
      setIsSeated(true);
      setIsDesktopMode(true);
      setDesktopOverlayTab(tab || 'projects');
    },
    [stage]
  );

  const handleSelectObject = useCallback(
    (id) => {
      if (stage !== 'inside' || !id) return;
      setDesktopOverlayTab(null);

      if (id === 'bookshelf') {
        handleNavigateTo('bookshelf', { openOnArrive: true });
        return;
      }

      clearBookTimers();
      setBookPickupState('idle');

      if (id.startsWith('cert-')) {
        setFocusedCertId(id);
        setFocusedProjectId(null);
        setInspectObjectId('certificates');
        setActiveObjectId('certificates');
        return;
      }

      if (id.startsWith('project-')) {
        setFocusedProjectId(id.replace('project-', ''));
        setFocusedCertId(null);
        setInspectObjectId('projects');
        setActiveObjectId('projects');
        return;
      }

      setFocusedCertId(null);
      setFocusedProjectId(null);
      setInspectObjectId(id);
      setActiveObjectId(id);
    },
    [stage, handleNavigateTo, clearBookTimers]
  );

  const handleClosePanel = useCallback(() => {
    clearBookTimers();
    setBookPickupState('idle');
    setActiveObjectId(null);
    setFocusedCertId(null);
    setFocusedProjectId(null);
    setInspectObjectId(null);
    setArrivedDestination(null);
    setHoveredId(null);
  }, [clearBookTimers]);

  const handleResetCamera = useCallback(() => {
    clearBookTimers();
    setBookPickupState('idle');
    setActiveObjectId(null);
    setFocusedCertId(null);
    setFocusedProjectId(null);
    setDesktopOverlayTab(null);
    setInspectObjectId(null);
    setIsDesktopMode(false);
    setArrivedDestination(null);
    setResetSignal((prev) => prev + 1);
  }, [clearBookTimers]);

  const handleCommand = useCallback(
    (intent) => {
      if (!intent) return;
      if (intent.type === 'navigate') {
        handleNavigateTo(intent.destinationId);
      } else if (intent.type === 'stand') {
        handleStandUp();
      } else if (intent.type === 'reset') {
        handleResetCamera();
      }
    },
    [handleNavigateTo, handleStandUp, handleResetCamera]
  );

  const handleMobileMove = useCallback((x, z) => {
    mobileInputRef.current = { x, z };
  }, []);

  const handleToggleLights = useCallback(() => {
    setLightsOn((prev) => !prev);
  }, []);

  const handleUploadPhoto = useCallback((dataUrl) => {
    setCustomPhotoUrl(dataUrl);
    try {
      localStorage.setItem('futureverse_avatar_photo', dataUrl);
    } catch {
      // Ignore storage quota if large photo
    }
  }, []);

  // Hover cursor feedback
  useEffect(() => {
    if (stage !== 'inside') return undefined;
    const activeOverlay = Boolean(activeObjectId || desktopOverlayTab);
    document.body.style.cursor = hoveredId && !activeOverlay ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [stage, hoveredId, activeObjectId, desktopOverlayTab]);

  // Global keys: E = Enter / Interact, R = Reset Camera, ESC = Close overlays
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.code === 'Escape') {
          document.activeElement.blur();
        }
        return;
      }

      if (e.code === 'KeyE') {
        if (stage === 'outside') {
          handleEnterStudio();
        } else if (stage === 'inside' && !activeObjectId && !desktopOverlayTab) {
          if (hoveredId === 'monitor-about') {
            handleOpenDesktopTab('about');
          } else if (hoveredId === 'monitor-projects') {
            handleOpenDesktopTab('projects');
          } else if (hoveredId === 'monitor-dashboard') {
            handleOpenDesktopTab('dashboard');
          } else if (hoveredId === 'chair-sit') {
            handleSitAtDesk();
          } else if (hoveredId === 'id-card') {
            handleSelectObject('photo');
          } else if (hoveredId) {
            handleSelectObject(hoveredId);
          } else if (arrivedDestination) {
            if (arrivedDestination === 'computer') {
              handleOpenDesktopTab('projects');
            } else {
              handleSelectObject(arrivedDestination);
            }
          }
        }
      } else if (e.code === 'KeyR' && stage === 'inside' && !activeObjectId && !desktopOverlayTab) {
        handleResetCamera();
      } else if (e.code === 'Escape') {
        if (desktopOverlayTab) {
          setDesktopOverlayTab(null);
        } else if (activeObjectId) {
          handleClosePanel();
        } else if (inspectObjectId || isDesktopMode) {
          setInspectObjectId(null);
          setIsDesktopMode(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    stage,
    hoveredId,
    activeObjectId,
    desktopOverlayTab,
    arrivedDestination,
    inspectObjectId,
    isDesktopMode,
    handleEnterStudio,
    handleSelectObject,
    handleOpenDesktopTab,
    handleSitAtDesk,
    handleClosePanel,
    handleResetCamera,
  ]);

  return (
    <SceneErrorBoundary>
      <div className="relative h-dvh w-screen overflow-hidden bg-[#04060e] select-none">
        <Suspense fallback={<StudioLoader />}>
          <Canvas
            shadows
            dpr={[1, 1.5]}
            camera={{
              fov: 58,
              near: 0.1,
              far: 45,
              position: STUDIO_CAMERA_PRESETS.outside.position,
            }}
            gl={{
              antialias: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.26,
            }}
          >
            <StudioScene
              stage={stage}
              doorOpen={doorOpen}
              lightsOn={lightsOn}
              isSeated={isSeated}
              bookPickupState={bookPickupState}
              isDesktopMode={isDesktopMode}
              isOverlayOpen={Boolean(activeObjectId || desktopOverlayTab)}
              customPhotoUrl={customPhotoUrl}
              navCommand={navCommand}
              hoveredId={hoveredId}
              activeObjectId={activeObjectId}
              inspectObjectId={inspectObjectId}
              resetSignal={resetSignal}
              mobileInputRef={mobileInputRef}
              onEnterStudio={handleEnterStudio}
              onEnteredStudio={handleEnteredStudio}
              onHoverObject={setHoveredId}
              onSelectObject={handleSelectObject}
              onOpenDesktopTab={handleOpenDesktopTab}
              onSitClick={handleSitAtDesk}
              onStandUp={handleStandUp}
              onArriveDestination={handleArriveDestination}
              onAvatarSourceChange={setAvatarSource}
            />
          </Canvas>
        </Suspense>

        <StudioHUD
          stage={stage}
          lightsOn={lightsOn}
          musicPlaying={musicPlaying}
          currentTrack={currentTrack}
          avatarSource={avatarSource}
          isSeated={isSeated}
          isDesktopMode={isDesktopMode}
          arrivedDestination={arrivedDestination}
          hoveredId={hoveredId}
          activeObjectId={activeObjectId}
          desktopOverlayTab={desktopOverlayTab}
          onToggleLights={handleToggleLights}
          onToggleMusic={handleToggleMusic}
          onNextTrack={handleNextTrack}
          onUploadPhoto={handleUploadPhoto}
          onEnterStudio={handleEnterStudio}
          onNavigateTo={handleNavigateTo}
          onQuickOpenPanel={handleSelectObject}
          onSitAtDesk={handleSitAtDesk}
          onStandUp={handleStandUp}
          onOpenDesktopMode={handleOpenDesktopTab}
          onExitDesktopMode={() => setIsDesktopMode(false)}
          onResetCamera={handleResetCamera}
          onCommand={handleCommand}
          onMobileMove={handleMobileMove}
        />

        <PortfolioPanel
          activeId={activeObjectId}
          focusedCertId={focusedCertId}
          focusedProjectId={focusedProjectId}
          onClearCertFocus={() => setFocusedCertId(null)}
          onFocusCert={(certId) => setFocusedCertId(certId)}
          onClearProjectFocus={() => setFocusedProjectId(null)}
          onFocusProject={(projectId) => setFocusedProjectId(projectId)}
          onSelect={(id) => {
            setInspectObjectId(id);
            setActiveObjectId(id);
          }}
          onNavigateSection={(id) => handleNavigateTo(id)}
          onClose={handleClosePanel}
        />

        <DesktopOSOverlay
          activeTab={desktopOverlayTab}
          onChangeTab={setDesktopOverlayTab}
          onCloseToRoom={() => setDesktopOverlayTab(null)}
          onStandUp={handleStandUp}
        />
      </div>
    </SceneErrorBoundary>
  );
}
