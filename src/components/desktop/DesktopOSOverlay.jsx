import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { PORTFOLIO_OBJECTS } from '../../data/portfolioSections';
import GoogleDriveImage from '../ui/GoogleDriveImage';
import NeonButton from '../ui/NeonButton';

/**
 * Interactive Developer Desktop OS Overlay (Monitor 1: About Me, Monitor 2: Projects, Monitor 3: Dashboard).
 * Synced with Anmol Kumar's real personal portfolio content.
 */
export default function DesktopOSOverlay({
  activeTab,
  onChangeTab,
  onCloseToRoom,
  onStandUp,
}) {
  const windowRef = useRef(null);
  const [dashboardSubTab, setDashboardSubTab] = useState('keyboard');
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (!activeTab || !windowRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        windowRef.current,
        { opacity: 0, scale: 0.96, y: 18 },
        { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: 'power3.out' }
      );
    });
    return () => ctx.revert();
  }, [activeTab]);

  if (!activeTab) return null;

  const aboutData = PORTFOLIO_OBJECTS.photo;
  const projectsData = PORTFOLIO_OBJECTS.projects;
  const skillsData = PORTFOLIO_OBJECTS.keyboard;
  const eduData = PORTFOLIO_OBJECTS.bookshelf;
  const trophyData = PORTFOLIO_OBJECTS.trophy;
  const certData = PORTFOLIO_OBJECTS.certificates;
  const contactData = PORTFOLIO_OBJECTS.phone;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="FUTUREVERSE Developer Desktop"
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-md sm:p-6"
    >
      <div
        ref={windowRef}
        className="glass-panel flex h-[88dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-cyan-400/30 shadow-[0_30px_90px_-15px_rgba(0,0,0,0.9)]"
      >
        {/* Top OS Taskbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#050914]/90 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#00d4ff]" />
            <span className="font-mono text-xs font-semibold tracking-widest text-cyan-300 uppercase">
              FUTUREVERSE OS // ANMOL KUMAR WORKSTATION
            </span>
          </div>

          <div className="flex items-center gap-2">
            <NeonButton variant="secondary" onClick={onStandUp} className="px-3 py-1.5 text-xs">
              Stand Up &amp; Walk
            </NeonButton>
            <NeonButton variant="primary" onClick={onCloseToRoom} className="px-3.5 py-1.5 text-xs">
              Return to 3D View (ESC)
            </NeonButton>
          </div>
        </div>

        {/* Desktop Body: Left Monitor Dock + Main Screen */}
        <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
          <aside className="flex shrink-0 gap-2 overflow-x-auto border-b border-slate-800 bg-[#060b18]/80 p-3 md:w-60 md:flex-col md:border-r md:border-b-0">
            {[
              { id: 'about', monitor: 'MONITOR 01', title: 'About Me' },
              { id: 'projects', monitor: 'MONITOR 02', title: 'Projects' },
              { id: 'dashboard', monitor: 'MONITOR 03', title: 'Dev Dashboard' },
            ].map((item) => {
              const selected = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  className={`flex flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                    selected
                      ? 'border-cyan-400/50 bg-cyan-500/15 shadow-[0_0_20px_-8px_rgba(0,212,255,0.45)]'
                      : 'border-slate-800/80 bg-slate-900/40 hover:border-slate-700'
                  }`}
                >
                  <span className="font-mono text-[10px] tracking-widest text-cyan-300">
                    {item.monitor}
                  </span>
                  <span className="mt-0.5 font-display text-sm font-semibold text-white">
                    {item.title}
                  </span>
                </button>
              );
            })}
          </aside>

          <main className="flex-1 overflow-y-auto p-5 sm:p-7">
            {/* MONITOR 1: ABOUT ME */}
            {activeTab === 'about' && (
              <div className="space-y-6">
                <div>
                  <p className="font-mono text-xs tracking-widest text-cyan-400 uppercase">
                    Monitor 01 // Personal Introduction
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                    Anmol Kumar — Aspiring Full-Stack Developer
                  </h2>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3 text-sm leading-relaxed text-slate-200">
                  {aboutData.introParagraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                  {aboutData.technicalJourney.map((p, idx) => (
                    <p key={`tj-${idx}`} className="text-slate-300">
                      {p}
                    </p>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {aboutData.aboutCards.map((card) => (
                    <div
                      key={card.title}
                      className="rounded-xl border border-slate-800 bg-slate-900/65 p-4"
                    >
                      <p className="font-mono text-[11px] text-cyan-300 uppercase">{card.title}</p>
                      <p className="mt-1 font-display text-base font-bold text-white">
                        {card.value}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">{card.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MONITOR 2: PROJECTS */}
            {activeTab === 'projects' && (
              <div className="space-y-5">
                <div>
                  <p className="font-mono text-xs tracking-widest text-violet-300 uppercase">
                    Monitor 02 // Portfolio Projects (5 Builds)
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                    My Projects
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {projectsData.items.map((proj) => (
                    <div
                      key={proj.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/65 p-5 transition-colors hover:border-cyan-400/40"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-cyan-300">
                            {proj.category}
                          </span>
                          <span className="rounded-full border border-slate-700 bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] text-slate-200">
                            {proj.status}
                          </span>
                        </div>
                        <h3 className="mt-1.5 font-display text-lg font-bold text-white">
                          {proj.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-300">
                          {proj.description}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {proj.tech.map((t) => (
                            <span
                              key={t}
                              className="rounded-md border border-slate-700 bg-slate-950/70 px-2 py-0.5 font-mono text-[11px] text-violet-200"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>

                      {(proj.github || proj.demo) && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {proj.github && (
                            <a
                              href={proj.github}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2 font-mono text-xs text-cyan-300 hover:border-cyan-400/60"
                            >
                              GitHub ↗
                            </a>
                          )}
                          {proj.demo && (
                            <a
                              href={proj.demo}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-xl border border-violet-400/40 bg-violet-500/15 px-3.5 py-2 font-mono text-xs text-violet-200"
                            >
                              {proj.demoLabel || 'Live Demo'} ↗
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MONITOR 3: DEVELOPER DASHBOARD */}
            {activeTab === 'dashboard' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs tracking-widest text-cyan-300 uppercase">
                      Monitor 03 // Developer Dashboard
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-white">
                      Skills, Education, Achievements, Certificates &amp; Contact
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-800 bg-slate-950/70 p-1">
                    {[
                      { id: 'keyboard', label: 'Skills' },
                      { id: 'bookshelf', label: 'Education' },
                      { id: 'trophy', label: 'Achievements' },
                      { id: 'certificates', label: 'Certificates' },
                      { id: 'phone', label: 'Contact' },
                    ].map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setDashboardSubTab(sub.id)}
                        className={`rounded-lg px-3 py-1.5 font-mono text-xs cursor-pointer ${
                          dashboardSubTab === sub.id
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>
                </div>

                {dashboardSubTab === 'keyboard' && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {skillsData.categories.map((cat) => (
                      <div
                        key={cat.id}
                        className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
                      >
                        <h3 className="mb-3 font-mono text-xs tracking-widest text-cyan-300 uppercase">
                          {cat.name}
                        </h3>
                        <div className="space-y-2.5">
                          {cat.skills.map((s) => (
                            <div
                              key={s.name}
                              className="flex items-start justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950/55 px-3 py-2"
                            >
                              <div>
                                <p className="text-xs font-semibold text-white">{s.name}</p>
                                <p className="text-[11px] text-slate-400">{s.description}</p>
                              </div>
                              <span className="shrink-0 rounded-full border border-cyan-400/40 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
                                {s.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {dashboardSubTab === 'bookshelf' && (
                  <div className="space-y-3">
                    {eduData.timeline.map((step) => (
                      <div
                        key={step.id}
                        className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-xs text-violet-300">
                            {step.statusBadge}
                          </span>
                          <span className="font-mono text-xs text-cyan-300">
                            {step.statusDetail}
                          </span>
                        </div>
                        <h3 className="mt-1 font-display text-base font-semibold text-white">
                          {step.title}
                        </h3>
                        <p className="text-xs text-slate-400">{step.institution}</p>
                        <p className="mt-1 text-sm text-slate-300">{step.detail}</p>
                      </div>
                    ))}
                  </div>
                )}

                {dashboardSubTab === 'trophy' && (
                  <div className="space-y-3">
                    {trophyData.awards.map((a) => (
                      <div
                        key={a.id}
                        className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
                      >
                        <span className="font-mono text-xs text-cyan-300">
                          {a.recognition} • {a.date} ({a.duration})
                        </span>
                        <h3 className="mt-1 font-display text-base font-semibold text-white">
                          {a.title}
                        </h3>
                        <p className="mt-1 text-sm text-slate-300">{a.detail}</p>
                      </div>
                    ))}
                  </div>
                )}

                {dashboardSubTab === 'certificates' && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {certData.credentials.map((c) => (
                      <div
                        key={c.id}
                        className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-3"
                      >
                        <div>
                          <GoogleDriveImage
                            localUrl={c.localUrl}
                            thumbnailUrl={c.thumbnailUrl}
                            directUrl={c.directUrl}
                            originalUrl={c.originalUrl}
                            alt={c.title}
                            className="h-28 w-full rounded-lg bg-slate-950"
                            imgClassName="h-full w-full object-contain"
                            fallbackTitle={c.title}
                            compact
                          />
                          <h3 className="mt-2 font-display text-sm font-semibold text-white">
                            {c.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-400">{c.description}</p>
                        </div>
                        <a
                          href={c.originalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-block font-mono text-[11px] text-cyan-300 hover:underline"
                        >
                          Open Google Drive ↗
                        </a>
                      </div>
                    ))}
                  </div>
                )}

                {dashboardSubTab === 'phone' && (
                  <div className="space-y-3">
                    {contactData.email && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-400/35 bg-cyan-500/10 p-4">
                        <div>
                          <p className="font-mono text-xs text-cyan-300">DIRECT EMAIL</p>
                          <a
                            href={`mailto:${contactData.email}`}
                            className="mt-0.5 block font-mono text-sm font-semibold text-white hover:text-cyan-200"
                          >
                            {contactData.email}
                          </a>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(contactData.email).then(() => {
                              setCopiedEmail(true);
                              setTimeout(() => setCopiedEmail(false), 2000);
                            });
                          }}
                          className="rounded-lg border border-cyan-400/45 bg-slate-950/75 px-3 py-1.5 font-mono text-xs text-cyan-200 hover:bg-slate-900 cursor-pointer"
                        >
                          {copiedEmail ? 'Copied!' : 'Copy Email'}
                        </button>
                      </div>
                    )}
                    {contactData.links.map((l) => (
                      <a
                        key={l.label}
                        href={l.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm hover:border-cyan-400/50"
                      >
                        <span className="font-medium text-white">{l.label}</span>
                        <span className="font-mono text-xs text-cyan-300">{l.handle} ↗</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
