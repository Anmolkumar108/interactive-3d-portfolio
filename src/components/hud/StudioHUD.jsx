import { useRef } from 'react';
import {
  PORTFOLIO_NAV_ORDER,
  PORTFOLIO_OBJECTS,
} from '../../data/portfolioSections';
import GlassCard from '../ui/GlassCard';
import NeonButton from '../ui/NeonButton';
import SectionBadge from '../ui/SectionBadge';
import CommandBar from './CommandBar';

/**
 * Futuristic Game & Navigation HUD for FUTUREVERSE:
 * - Top-right functional Light ON/OFF switch with status indicator + Photo Avatar loader
 * - 'outside': "PRESS E TO ENTER" prompt
 * - 'inside': Command bar, Sit/Stand & Desktop OS controls, Arrival Prompt & 9-item bottom nav
 */
export default function StudioHUD({
  stage,
  lightsOn,
  musicPlaying = false,
  currentTrack,
  avatarSource,
  isSeated,
  isDesktopMode,
  arrivedDestination,
  hoveredId,
  activeObjectId,
  desktopOverlayTab,
  onToggleLights,
  onToggleMusic,
  onNextTrack,
  onUploadPhoto,
  onEnterStudio,
  onNavigateTo,
  onQuickOpenPanel,
  onSitAtDesk,
  onStandUp,
  onOpenDesktopMode,
  onExitDesktopMode,
  onResetCamera,
  onCommand,
  onMobileMove,
}) {
  const fileInputRef = useRef(null);
  const hoveredObject = hoveredId ? PORTFOLIO_OBJECTS[hoveredId] : null;
  const arrivedObject = arrivedDestination ? PORTFOLIO_OBJECTS[arrivedDestination] : null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadPhoto?.(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const bindPadButton = (x, z) => ({
    onPointerDown: (e) => {
      e.stopPropagation();
      onMobileMove?.(x, z);
    },
    onPointerUp: () => onMobileMove?.(0, 0),
    onPointerLeave: () => onMobileMove?.(0, 0),
    onPointerCancel: () => onMobileMove?.(0, 0),
  });

  const hideInsideChrome = Boolean(activeObjectId || desktopOverlayTab);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5">
      {/* Top Bar */}
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="pointer-events-auto flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/35 bg-[#080d1a]/80 shadow-[0_0_18px_-4px_rgba(0,212,255,0.55)] backdrop-blur-md">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5 text-cyan-300"
                aria-hidden="true"
              >
                <path
                  d="M12 2L20.5 7V17L12 22L3.5 17V7L12 2Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path
                  d="M12 7L16.5 9.6V14.8L12 17.4L7.5 14.8V9.6L12 7Z"
                  stroke="#a78bfa"
                  strokeWidth="1.4"
                />
              </svg>
            </span>
            <div>
              <h1 className="font-display text-base font-bold tracking-[0.18em] text-white sm:text-lg">
                FUTUREVERSE
              </h1>
              <p className="font-mono text-[10px] tracking-[0.18em] text-cyan-300/80 uppercase">
                Anmol Kumar // Interactive 3D Studio
              </p>
            </div>
          </div>

          <SectionBadge className="self-start">
            {stage === 'outside'
              ? 'STUDIO ENTRANCE'
              : stage === 'entering'
                ? 'ENTERING STUDIO...'
                : isDesktopMode
                  ? 'SEATED AT DESK // DRAG TO ORBIT'
                  : 'SMART NAVIGATION // ACTIVE'}
          </SectionBadge>
        </div>

        {/* Center/Top Command Interface when Inside */}
        {stage === 'inside' && !hideInsideChrome && (
          <div className="order-3 w-full lg:order-2 lg:w-auto">
            <CommandBar onCommand={onCommand} />
          </div>
        )}

        {/* Top-Right Studio Actions (Light Switch always accessible; Avatar/Sit inside) */}
        {!hideInsideChrome && (
          <div className="pointer-events-auto order-2 flex flex-wrap items-center justify-end gap-2 lg:order-3">
            {/* Studio Coding Motivation Music Player */}
            <div className="flex items-center overflow-hidden rounded-xl border border-violet-400/40 bg-slate-950/80 backdrop-blur-md">
              <button
                type="button"
                onClick={onToggleMusic}
                aria-label={musicPlaying ? 'Pause coding music' : 'Play coding music'}
                className={`flex items-center gap-2 px-3 py-2 font-mono text-[11px] font-semibold tracking-wider transition-all cursor-pointer ${
                  musicPlaying
                    ? 'bg-violet-500/20 text-violet-200'
                    : 'text-slate-300 hover:text-white'
                }`}
                title={
                  musicPlaying
                    ? `Playing: ${currentTrack?.title || 'Cyber Focus'} — Click to Mute`
                    : 'Play motivational coding studio music'
                }
              >
                <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                  <span
                    className={`w-[3px] rounded-full transition-all ${
                      musicPlaying ? 'h-3 animate-pulse bg-cyan-400' : 'h-1.5 bg-slate-500'
                    }`}
                  />
                  <span
                    className={`w-[3px] rounded-full transition-all ${
                      musicPlaying ? 'h-2 animate-bounce bg-violet-400' : 'h-1 bg-slate-500'
                    }`}
                  />
                  <span
                    className={`w-[3px] rounded-full transition-all ${
                      musicPlaying ? 'h-2.5 animate-pulse bg-cyan-300' : 'h-1.5 bg-slate-500'
                    }`}
                  />
                </span>
                <span>
                  {musicPlaying
                    ? currentTrack?.title || 'MUSIC ON'
                    : 'MUSIC OFF'}
                </span>
              </button>
              <button
                type="button"
                onClick={onNextTrack}
                title="Switch coding track (Cyber Focus / Midnight Grind / Deep Work)"
                aria-label="Next music track"
                className="border-l border-violet-400/25 px-2.5 py-2 font-mono text-[11px] text-violet-300 transition hover:bg-violet-500/20 hover:text-white cursor-pointer"
              >
                ⏭
              </button>
            </div>

            {/* Futuristic Functional Light ON/OFF Switch */}
            <button
              type="button"
              onClick={onToggleLights}
              role="switch"
              aria-checked={lightsOn}
              aria-label="Toggle studio lights"
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 font-mono text-[11px] font-semibold tracking-wider backdrop-blur-md transition-all cursor-pointer ${
                lightsOn
                  ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200 shadow-[0_0_20px_-6px_rgba(0,212,255,0.6)]'
                  : 'border-indigo-400/40 bg-slate-950/85 text-indigo-200'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 rounded-full transition-all ${
                  lightsOn
                    ? 'bg-cyan-400 shadow-[0_0_10px_#00d4ff]'
                    : 'bg-slate-600'
                }`}
              />
              <span>{lightsOn ? 'LIGHTS ON' : 'LIGHTS OFF'}</span>
            </button>

            {/* Upload Real Photo for 2.5D Avatar (or auto-loads /images/anmol-photo.*) */}
            {stage === 'inside' && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Load your reference photo onto the 2.5D character"
                  className="rounded-xl border border-violet-400/35 bg-violet-500/15 px-3 py-2 font-mono text-[11px] text-violet-200 backdrop-blur-md transition-colors hover:border-violet-300/60 hover:bg-violet-500/25 cursor-pointer"
                >
                  {avatarSource === 'photo-2.5d' ? 'Photo Active' : 'Load My Photo'}
                </button>
              </>
            )}

            {stage === 'inside' && (
              <>
                {isSeated ? (
                  <>
                    <NeonButton
                      variant="primary"
                      onClick={() => onOpenDesktopMode?.('projects')}
                      className="px-3.5 py-2 text-xs"
                    >
                      Open Desktop OS
                    </NeonButton>
                    <NeonButton
                      variant="secondary"
                      onClick={() => {
                        onExitDesktopMode?.();
                        onStandUp?.();
                      }}
                      className="px-3.5 py-2 text-xs"
                    >
                      Stand Up
                    </NeonButton>
                  </>
                ) : (
                  <NeonButton
                    variant="primary"
                    onClick={onSitAtDesk}
                    className="px-3.5 py-2 text-xs"
                  >
                    Sit at Desk
                  </NeonButton>
                )}

                <NeonButton
                  variant="secondary"
                  onClick={onResetCamera}
                  className="px-3.5 py-2 text-xs"
                  title="Reset camera behind character (R)"
                >
                  Reset View
                </NeonButton>
              </>
            )}
          </div>
        )}
      </header>

      {/* OUTSIDE ENTRANCE PROMPT */}
      {stage === 'outside' && (
        <div className="pointer-events-auto mb-8 flex flex-col items-center gap-4 self-center text-center">
          <GlassCard className="px-6 py-4 backdrop-blur-xl">
            <p className="font-mono text-[11px] tracking-[0.22em] text-cyan-300 uppercase">
              Welcome to Futureverse Developer Studio
            </p>
            <div className="mt-3 flex flex-col items-center gap-3 sm:flex-row">
              <NeonButton
                variant="primary"
                onClick={onEnterStudio}
                className="px-6 py-3 text-xs tracking-widest uppercase"
              >
                <span>Press</span>
                <kbd className="rounded border border-slate-900/40 bg-slate-950/30 px-2 py-0.5 font-mono text-xs font-bold">
                  E
                </kbd>
                <span>to Enter</span>
              </NeonButton>
            </div>
            <p className="mt-2.5 font-mono text-[11px] text-slate-400">
              Click the door, click Enter, or press E on your keyboard
            </p>
          </GlassCard>
        </div>
      )}

      {/* DESTINATION ARRIVAL INTERACTION PROMPT */}
      {stage === 'inside' && !hideInsideChrome && arrivedObject && (
        <div className="pointer-events-auto flex flex-col items-center gap-2 self-center">
          <GlassCard className="flex flex-wrap items-center justify-center gap-3 border-cyan-400/40 px-4 py-2.5 backdrop-blur-xl">
            <span className="font-mono text-xs text-cyan-300">
              Arrived at <strong className="text-white">{arrivedObject.sectionTitle}</strong>
            </span>
            <NeonButton
              variant="primary"
              onClick={() => onQuickOpenPanel?.(arrivedObject.id)}
              className="px-3.5 py-1.5 text-xs"
            >
              Inspect / Open (E)
            </NeonButton>
          </GlassCard>
        </div>
      )}

      {/* INSIDE BOTTOM NAVIGATION & CONTROLS */}
      {stage === 'inside' && !hideInsideChrome && (
        <footer className="flex flex-col gap-2.5">
          {/* Mobile Touch D-Pad + Desktop Controls Hint */}
          <div className="flex flex-wrap items-end justify-between gap-3">
            {/* Mobile Touch D-Pad */}
            <div className="pointer-events-auto flex items-center gap-2 sm:hidden">
              <GlassCard className="grid grid-cols-3 gap-1 p-1.5">
                <div />
                <button
                  type="button"
                  aria-label="Walk forward"
                  {...bindPadButton(0, 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/30 bg-slate-900/80 font-mono text-xs text-cyan-300 active:bg-cyan-500/25"
                >
                  &uarr;
                </button>
                <div />
                <button
                  type="button"
                  aria-label="Walk left"
                  {...bindPadButton(-1, 0)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/30 bg-slate-900/80 font-mono text-xs text-cyan-300 active:bg-cyan-500/25"
                >
                  &larr;
                </button>
                <button
                  type="button"
                  aria-label="Walk backward"
                  {...bindPadButton(0, -1)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/30 bg-slate-900/80 font-mono text-xs text-cyan-300 active:bg-cyan-500/25"
                >
                  &darr;
                </button>
                <button
                  type="button"
                  aria-label="Walk right"
                  {...bindPadButton(1, 0)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/30 bg-slate-900/80 font-mono text-xs text-cyan-300 active:bg-cyan-500/25"
                >
                  &rarr;
                </button>
              </GlassCard>
            </div>

            {/* Desktop Controls Legend */}
            <GlassCard className="pointer-events-auto hidden px-3.5 py-2 sm:block">
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 font-mono text-[11px] text-slate-300">
                <span>
                  <kbd className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-cyan-300">
                    WASD
                  </kbd>{' '}
                  Walk
                </span>
                <span>
                  <kbd className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-cyan-300">
                    Shift
                  </kbd>{' '}
                  Run
                </span>
                <span>
                  <kbd className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-cyan-300">
                    Mouse
                  </kbd>{' '}
                  Rotate / Zoom
                </span>
                <span>
                  <kbd className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-violet-300">
                    E / Click
                  </kbd>{' '}
                  {hoveredObject ? (
                    <strong className="text-cyan-300">{hoveredObject.sectionTitle}</strong>
                  ) : hoveredId?.startsWith('cert-') ? (
                    <strong className="text-violet-300">Open Certificate</strong>
                  ) : hoveredId?.startsWith('project-') ? (
                    <strong className="text-cyan-300">Open Project</strong>
                  ) : (
                    'Interact'
                  )}
                </span>
              </div>
            </GlassCard>

            {arrivedDestination && (
              <button
                type="button"
                onClick={() => onQuickOpenPanel?.(arrivedDestination)}
                className="pointer-events-auto rounded-xl border border-violet-400/35 bg-violet-500/15 px-3 py-2 font-mono text-[11px] text-violet-200 backdrop-blur-md hover:bg-violet-500/25 cursor-pointer"
              >
                Direct Info Panel &rarr;
              </button>
            )}
          </div>

          {/* 8-Item Bottom Destination Navigation */}
          <GlassCard className="pointer-events-auto flex w-full items-center justify-between gap-2 overflow-x-auto px-3 py-2">
            <div className="flex items-center gap-1.5">
              {PORTFOLIO_NAV_ORDER.map((id) => {
                const obj = PORTFOLIO_OBJECTS[id];
                const isActive =
                  activeObjectId === id || arrivedDestination === id || hoveredId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onNavigateTo?.(id)}
                    className={`shrink-0 rounded-lg px-2.5 py-1.5 font-mono text-[11px] transition-colors cursor-pointer ${
                      isActive
                        ? 'border border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                        : 'border border-transparent text-slate-300 hover:border-slate-700 hover:bg-white/5 hover:text-cyan-300'
                    }`}
                    title={`Navigate to ${obj.sectionTitle}`}
                  >
                    {obj.navLabel}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onQuickOpenPanel?.(arrivedDestination || 'welcome')}
              className="hidden shrink-0 rounded-lg border border-slate-700 bg-slate-900/75 px-2.5 py-1.5 font-mono text-[10px] text-slate-300 hover:border-cyan-400/50 hover:text-cyan-300 md:inline-flex cursor-pointer"
              title="Open information panel directly"
            >
              Quick Info
            </button>
          </GlassCard>
        </footer>
      )}
    </div>
  );
}
