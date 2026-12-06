import { useRef } from 'react';
import CameraDirector from './CameraDirector';
import ComputerSetup from './ComputerSetup';
import DeveloperAvatar from './DeveloperAvatar';
import DeveloperDesk from './DeveloperDesk';
import EntranceDoor from './EntranceDoor';
import GamingChair from './GamingChair';
import RoomEnvironment from './RoomEnvironment';
import RoomLighting from './RoomLighting';
import StudioDecor from './StudioDecor';
import StudioEntrance from './StudioEntrance';
import WallDecor from './WallDecor';
import AchievementsCorner from './zones/AchievementsCorner';
import ContactZone from './zones/ContactZone';
import EducationZone from './zones/EducationZone';
import ProjectsZone from './zones/ProjectsZone';
import SkillsZone from './zones/SkillsZone';
import WelcomeZone from './zones/WelcomeZone';

/**
 * Root React Three Fiber scene for FUTUREVERSE:
 * Preserves the luxury decorated studio while orchestrating real avatar movement,
 * smart waypoint navigation, third-person/inspection/desktop cameras, and interactive zones.
 */
export default function StudioScene({
  stage,
  doorOpen,
  lightsOn,
  isSeated,
  bookPickupState = 'idle',
  isDesktopMode,
  isOverlayOpen = false,
  customPhotoUrl,
  navCommand,
  hoveredId,
  activeObjectId,
  inspectObjectId,
  resetSignal,
  mobileInputRef,
  onEnterStudio,
  onEnteredStudio,
  onHoverObject,
  onSelectObject,
  onOpenDesktopTab,
  onSitClick,
  onStandUp,
  onArriveDestination,
  onAvatarSourceChange,
}) {
  const isInside = stage === 'inside';
  const avatarPosRef = useRef({ x: 0, y: 0, z: 1.55 });
  const cameraYawRef = useRef(0);

  return (
    <>
      <color attach="background" args={[lightsOn ? '#070b15' : '#03050a']} />
      <fog attach="fog" args={[lightsOn ? '#070b15' : '#03050a', 9, 22]} />

      <RoomLighting lightsOn={lightsOn} />
      <StudioEntrance isInside={isInside} />
      <RoomEnvironment lightsOn={lightsOn} />

      <EntranceDoor
        isOpen={doorOpen}
        canEnterOutside={stage === 'outside'}
        onEnterClick={onEnterStudio}
      />

      {/* 1. Home / Welcome Hologram Zone */}
      <WelcomeZone
        isInside={isInside}
        hoveredId={hoveredId}
        onHover={onHoverObject}
        onSelect={onSelectObject}
      />

      {/* 2. Main Developer Desk, 3 Interactive Monitors & Chair */}
      <DeveloperDesk lightsOn={lightsOn} />
      <ComputerSetup
        isInside={isInside}
        hoveredId={hoveredId}
        onHover={onHoverObject}
        onSelect={onSelectObject}
        onOpenDesktopTab={onOpenDesktopTab}
      />
      <GamingChair
        isInside={isInside}
        isSeated={isSeated}
        hoveredId={hoveredId}
        onHover={onHoverObject}
        onSitClick={onSitClick}
      />

      {/* Real Moving Male Developer Avatar */}
      <DeveloperAvatar
        stage={stage}
        isSeated={isSeated}
        bookPickupState={bookPickupState}
        customPhotoUrl={customPhotoUrl}
        navCommand={navCommand}
        avatarPosRef={avatarPosRef}
        cameraYawRef={cameraYawRef}
        mobileInputRef={mobileInputRef}
        onStandUp={onStandUp}
        onArriveDestination={onArriveDestination}
        onAvatarSourceChange={onAvatarSourceChange}
      />

      {/* 3. Left Wall – Education */}
      <EducationZone
        isInside={isInside}
        isBookPickedUp={bookPickupState !== 'idle'}
        hoveredId={hoveredId}
        onHover={onHoverObject}
        onSelect={onSelectObject}
      />

      {/* 4. Back Wall – Technical Skills */}
      <SkillsZone
        isInside={isInside}
        hoveredId={hoveredId}
        onHover={onHoverObject}
        onSelect={onSelectObject}
      />

      {/* 5. Right Wall – Project Showcase */}
      <ProjectsZone
        isInside={isInside}
        hoveredId={hoveredId}
        onHover={onHoverObject}
        onSelect={onSelectObject}
      />

      {/* 6. Achievements Corner */}
      <AchievementsCorner
        isInside={isInside}
        hoveredId={hoveredId}
        onHover={onHoverObject}
        onSelect={onSelectObject}
      />

      {/* 7. Certificate Wall, Photo Frame & Clock */}
      <WallDecor
        lightsOn={lightsOn}
        isInside={isInside}
        hoveredId={hoveredId}
        onHover={onHoverObject}
        onSelect={onSelectObject}
      />

      {/* 8. Contact Zone */}
      <ContactZone
        isInside={isInside}
        hoveredId={hoveredId}
        onHover={onHoverObject}
        onSelect={onSelectObject}
      />

      {/* Environmental Props */}
      <StudioDecor />

      {/* Multi-mode Camera System */}
      <CameraDirector
        stage={stage}
        isDesktopMode={isDesktopMode}
        isOverlayOpen={isOverlayOpen}
        activeObjectId={activeObjectId}
        inspectObjectId={inspectObjectId}
        resetSignal={resetSignal}
        avatarPosRef={avatarPosRef}
        cameraYawRef={cameraYawRef}
        onEnteredStudio={onEnteredStudio}
      />
    </>
  );
}
