import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  PORTFOLIO_NAV_ORDER,
  PORTFOLIO_OBJECTS,
  PROFILE_PHOTO,
} from '../../data/portfolioSections';
import GoogleDriveImage from '../ui/GoogleDriveImage';
import NeonButton from '../ui/NeonButton';
import SectionBadge from '../ui/SectionBadge';

function EducationIcon({ type }) {
  const badges = {
    graduation: 'BCA',
    diploma: 'ADCA',
    intermediate: 'XII',
    matriculation: 'X',
  };
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/40 bg-violet-500/15 font-mono text-xs font-bold text-violet-200">
      {badges[type] || 'EDU'}
    </div>
  );
}

function StatusPill({ status }) {
  const styles = {
    Learning: 'border-violet-400/45 bg-violet-500/15 text-violet-200',
    'Currently Learning': 'border-violet-400/45 bg-violet-500/15 text-violet-200',
    Familiar: 'border-sky-400/45 bg-sky-500/15 text-sky-200',
    Practicing: 'border-cyan-400/45 bg-cyan-500/15 text-cyan-200',
  };
  return (
    <span
      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
        styles[status] || styles.Practicing
      }`}
    >
      {status}
    </span>
  );
}

/**
 * Interactive Portfolio Information Modal for all 8 studio zones:
 * Home | About | Education | Skills | Projects | Achievements | Certificates | Contact
 */
export default function PortfolioPanel({
  activeId,
  focusedCertId = null,
  focusedProjectId = null,
  onClearCertFocus,
  onFocusCert,
  onClearProjectFocus,
  onFocusProject,
  onSelect,
  onNavigateSection,
  onClose,
}) {
  const cardRef = useRef(null);
  const bookSpreadRef = useRef(null);

  // Interactive sub-modals inside sections
  const [enlargedPhotoOpen, setEnlargedPhotoOpen] = useState(false);
  const [selectedAboutCard, setSelectedAboutCard] = useState(null);
  const [bookPageIndex, setBookPageIndex] = useState(0); // 0..3 chapters, or 'all' overview
  const [selectedSkillDetail, setSelectedSkillDetail] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [certZoom, setCertZoom] = useState(1);

  // Contact form state
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [formError, setFormError] = useState('');
  const [formSending, setFormSending] = useState(false);
  const [formSubmittedDraft, setFormSubmittedDraft] = useState(null);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const section = activeId ? PORTFOLIO_OBJECTS[activeId] : null;

  // Reset sub-modals when switching sections
  useEffect(() => {
    setEnlargedPhotoOpen(false);
    setSelectedAboutCard(null);
    setBookPageIndex(0);
    setSelectedSkillDetail(null);
    setSelectedProject(null);
    setSelectedCertificate(null);
    setCertZoom(1);
  }, [activeId]);

  useEffect(() => {
    setCertZoom(1);
  }, [focusedCertId]);

  // Subtle book page-turn fade animation when flipping Education Book chapters
  useEffect(() => {
    if (activeId !== 'bookshelf' || !bookSpreadRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        bookSpreadRef.current,
        { opacity: 0.35, y: 8 },
        { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out' }
      );
    });
    return () => ctx.revert();
  }, [activeId, bookPageIndex]);

  useEffect(() => {
    if (!section || !cardRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 24, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'power3.out' }
      );
    });
    return () => ctx.revert();
  }, [activeId, section]);

  if (!section) return null;

  const isPurple = section.accent === 'purple';
  const navHandler = (id) => {
    if (onNavigateSection) {
      onNavigateSection(id);
    } else {
      onSelect?.(id);
    }
  };

  const handleCopyEmail = (email) => {
    if (!email) return;
    navigator.clipboard?.writeText(email).then(() => {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    });
  };

  const handleOpenCertModal = (cert) => {
    setCertZoom(1);
    setSelectedCertificate(cert);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const name = formState.name.trim();
    const email = formState.email.trim();
    const subject = formState.subject.trim();
    const message = formState.message.trim();

    if (!name || !email || !subject || !message) {
      setFormError('Please fill in all fields (Your Name, Your Email, Subject, and Your Message).');
      setFormSubmittedDraft(null);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError('Please enter a valid email address.');
      setFormSubmittedDraft(null);
      return;
    }

    setFormError('');
    setFormSending(true);
    setFormSubmittedDraft(null);

    const targetEmail = section?.email || 'akanmolbhumihar09@gmail.com';
    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 25000);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
        }),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setFormSubmittedDraft({
          name,
          email,
          subject,
          message,
          delivered: true,
          createdAt: timeLabel,
        });
        setFormState({ name: '', email: '', subject: '', message: '' });
      } else {
        setFormSubmittedDraft({
          name,
          email,
          subject,
          message,
          delivered: false,
          serverNote:
            data?.code === 'SMTP_NOT_CONFIGURED'
              ? 'Server SMTP is ready—add GMAIL_APP_PASSWORD in Vercel Environment Variables to enable 1-click inbox delivery.'
              : data?.error ||
                `Direct server relay unavailable (${res.status}). Use "Open Email App" below to send straight to ${targetEmail}.`,
          createdAt: timeLabel,
        });
      }
    } catch (err) {
      setFormSubmittedDraft({
        name,
        email,
        subject,
        message,
        delivered: false,
        serverNote:
          err?.name === 'AbortError'
            ? 'Request timed out after 25 seconds. Use "Open Email App" below.'
            : 'Unable to reach /api/contact endpoint. Use "Open Email App" below.',
        createdAt: timeLabel,
      });
    } finally {
      clearTimeout(timeoutId);
      setFormSending(false);
    }
  };

  const handleCopyComposedMessage = () => {
    if (!formSubmittedDraft) return;
    const formatted = `From: ${formSubmittedDraft.name} <${formSubmittedDraft.email}>\nSubject: ${formSubmittedDraft.subject}\n\n${formSubmittedDraft.message}`;
    navigator.clipboard?.writeText(formatted).then(() => {
      setCopiedDraft(true);
      setTimeout(() => setCopiedDraft(false), 2000);
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={section.sectionTitle}
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-md sm:p-6"
      onClick={onClose}
    >
      <div
        ref={cardRef}
        onClick={(e) => e.stopPropagation()}
        className={`glass-panel relative flex max-h-[88dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border ${
          isPurple ? 'border-violet-400/35' : 'border-cyan-400/35'
        } shadow-[0_28px_80px_-15px_rgba(0,0,0,0.88)]`}
      >
        {/* Header Bar */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800/80 px-5 py-4 sm:px-7">
          <div>
            <SectionBadge pulse={false} className="mb-1.5">
              {section.tagline}
            </SectionBadge>
            <h2 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
              {section.sectionTitle}
            </h2>
            <p className="mt-0.5 font-mono text-[11px] text-slate-400">
              {section.subtitle || section.objectName}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/80 text-slate-300 transition hover:border-cyan-400/50 hover:text-white cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto px-5 py-5 space-y-6 sm:px-7">
          {/* 01. HOME SECTION */}
          {section.id === 'welcome' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_220px] md:items-center">
                <div className="space-y-3">
                  <p className="font-mono text-xs font-semibold tracking-[0.22em] text-cyan-300">
                    {section.greeting}
                  </p>
                  <h3 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                    {section.fullName}
                  </h3>
                  <p className="font-mono text-xs font-semibold tracking-widest text-violet-300 uppercase">
                    {section.headline}
                  </p>
                  <p className="font-mono text-[11px] tracking-wider text-slate-400">
                    {section.subtitleLine}
                  </p>
                  <div className="space-y-2.5 pt-1 text-sm leading-relaxed text-slate-200">
                    {section.bioParagraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <NeonButton variant="primary" onClick={() => navHandler('projects')}>
                      Explore My Projects
                    </NeonButton>
                    <NeonButton variant="secondary" onClick={() => navHandler('phone')}>
                      Contact Me
                    </NeonButton>
                  </div>
                </div>

                {/* Clickable Profile Photo Frame with Subtle Animated Neon Border */}
                <button
                  type="button"
                  onClick={() => setEnlargedPhotoOpen(true)}
                  className="group relative mx-auto w-48 cursor-pointer rounded-2xl bg-gradient-to-br from-cyan-400/70 via-slate-800 to-violet-500/70 p-[2px] shadow-[0_0_28px_-8px_rgba(0,212,255,0.45)] transition hover:scale-[1.02] md:w-full"
                >
                  <div className="overflow-hidden rounded-[14px] bg-[#060b18] p-2">
                    <GoogleDriveImage
                      localUrl={PROFILE_PHOTO.localUrl}
                      thumbnailUrl={PROFILE_PHOTO.thumbnailUrl}
                      directUrl={PROFILE_PHOTO.directUrl}
                      originalUrl={PROFILE_PHOTO.originalUrl}
                      alt={PROFILE_PHOTO.alt}
                      className="h-52 w-full rounded-xl bg-slate-900"
                      imgClassName="h-full w-full object-cover object-top"
                      fallbackTitle="Anmol Kumar"
                      fallbackSubtitle="Open profile photo in Google Drive"
                      compact
                    />
                    <div className="mt-2 flex items-center justify-between px-1">
                      <span className="font-mono text-[10px] text-cyan-300">ANMOL KUMAR</span>
                      <span className="font-mono text-[10px] text-slate-400 group-hover:text-white">
                        Enlarge ↗
                      </span>
                    </div>
                  </div>
                </button>
              </div>

              {/* Quick Profile Stats */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {section.quickStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5"
                  >
                    <p className="font-mono text-[10px] tracking-wider text-cyan-300 uppercase">
                      {stat.label}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-white">{stat.value}</p>
                  </div>
                ))}
              </div>

              {/* Journey Card + Currently Working On */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-cyan-400/30 bg-slate-900/70 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold text-cyan-300 uppercase">
                      {section.journeyCard.title}
                    </span>
                    <span className="rounded-full border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-0.5 font-mono text-[10px] text-cyan-200">
                      {section.journeyCard.period}
                    </span>
                  </div>
                  <p className="mt-3 text-xs text-slate-400">
                    Status:{' '}
                    <span className="font-semibold text-white">{section.journeyCard.status}</span>
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-slate-100">
                    Goal: {section.journeyCard.goal}
                  </p>
                </div>

                <div className="rounded-2xl border border-violet-400/25 bg-slate-900/70 p-4">
                  <p className="font-mono text-[11px] font-semibold text-violet-300 uppercase">
                    Currently Working On
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-slate-200">
                    {section.currentlyWorkingOn.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Focus Technologies & Tools */}
              <div>
                <p className="mb-2.5 font-mono text-[11px] tracking-wider text-slate-400 uppercase">
                  Focus Technologies &amp; Tools
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {section.focusTechnologies.map((tech) => (
                    <div
                      key={tech.name}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/65 px-3.5 py-2.5"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">{tech.name}</p>
                        <p className="text-[11px] text-slate-400">{tech.role}</p>
                      </div>
                      {tech.learning && <StatusPill status="Currently Learning" />}
                    </div>
                  ))}
                </div>
              </div>

              {/* Social Links Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/55 px-4 py-3">
                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={section.socialLinks.github}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-slate-700 bg-slate-950/75 px-3 py-1.5 font-mono text-xs text-cyan-300 hover:border-cyan-400/50"
                  >
                    GitHub ↗
                  </a>
                  <a
                    href={section.socialLinks.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-slate-700 bg-slate-950/75 px-3 py-1.5 font-mono text-xs text-violet-300 hover:border-violet-400/50"
                  >
                    LinkedIn ↗
                  </a>
                  <a
                    href={section.socialLinks.leetcode}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-slate-700 bg-slate-950/75 px-3 py-1.5 font-mono text-xs text-amber-300 hover:border-amber-400/50"
                  >
                    LeetCode ↗
                  </a>
                  {section.socialLinks.email && (
                    <a
                      href={`mailto:${section.socialLinks.email}`}
                      className="rounded-lg border border-slate-700 bg-slate-950/75 px-3 py-1.5 font-mono text-xs text-emerald-300 hover:border-emerald-400/50"
                    >
                      Email ↗
                    </a>
                  )}
                </div>
                {section.socialLinks.email && (
                  <span className="font-mono text-[11px] text-cyan-200">
                    {section.socialLinks.email}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* 02. ABOUT ME SECTION */}
          {section.id === 'photo' && (
            <div className="space-y-6">
              {/* 3D Developer Identity Card + Profile Photo */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.4fr_1fr]">
                <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/65 p-5">
                  {section.introParagraphs.map((p, idx) => (
                    <p key={idx} className="text-sm leading-relaxed text-slate-200">
                      {p}
                    </p>
                  ))}
                </div>

                {/* Developer Identity Card */}
                <div className="flex flex-col justify-between rounded-2xl border border-cyan-400/35 bg-gradient-to-br from-[#081229] via-[#0d1633] to-[#170e33] p-4 shadow-[0_0_24px_-10px_rgba(0,212,255,0.4)]">
                  <div className="flex items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() => setEnlargedPhotoOpen(true)}
                      className="h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-cyan-400/45 bg-slate-900"
                      title="Enlarge Profile Photo"
                    >
                      <GoogleDriveImage
                        localUrl={PROFILE_PHOTO.localUrl}
                        thumbnailUrl={PROFILE_PHOTO.thumbnailUrl}
                        directUrl={PROFILE_PHOTO.directUrl}
                        originalUrl={PROFILE_PHOTO.originalUrl}
                        alt={PROFILE_PHOTO.alt}
                        className="h-full w-full"
                        imgClassName="h-full w-full object-cover object-top"
                        fallbackTitle="Anmol Kumar"
                        compact
                      />
                    </button>
                    <div>
                      <p className="font-mono text-[10px] tracking-widest text-cyan-300 uppercase">
                        Developer Identity Card
                      </p>
                      <h3 className="mt-0.5 font-display text-lg font-bold text-white">
                        {section.identityCard.name}
                      </h3>
                      <p className="text-xs font-medium text-violet-300">
                        {section.identityCard.role}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-slate-400">
                        {section.identityCard.degree} • {section.identityCard.location}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-800 pt-3">
                    <a
                      href={section.identityCard.github}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] text-cyan-200 hover:bg-cyan-500/20"
                    >
                      GitHub ↗
                    </a>
                    <a
                      href={section.identityCard.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-violet-400/35 bg-violet-500/10 px-3 py-1 font-mono text-[11px] text-violet-200 hover:bg-violet-500/20"
                    >
                      LinkedIn ↗
                    </a>
                  </div>
                </div>
              </div>

              {/* Four Interactive About Cards */}
              <div>
                <p className="mb-2.5 font-mono text-[11px] tracking-wider text-cyan-300 uppercase">
                  Interactive Overview Cards (Click to Inspect)
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {section.aboutCards.map((card) => {
                    const isSelected = selectedAboutCard?.title === card.title;
                    return (
                      <button
                        key={card.title}
                        type="button"
                        onClick={() =>
                          setSelectedAboutCard(isSelected ? null : card)
                        }
                        className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                          isSelected
                            ? 'border-cyan-400/60 bg-cyan-500/15'
                            : 'border-slate-800 bg-slate-900/65 hover:border-cyan-400/40'
                        }`}
                      >
                        <p className="font-mono text-[10px] tracking-wider text-cyan-300 uppercase">
                          {card.title}
                        </p>
                        <p className="mt-1 font-display text-sm font-semibold text-white">
                          {card.value}
                        </p>
                      </button>
                    );
                  })}
                </div>
                {selectedAboutCard && (
                  <div className="mt-3 rounded-xl border border-cyan-400/35 bg-cyan-950/25 px-4 py-3 text-xs leading-relaxed text-slate-200">
                    <span className="font-mono font-semibold text-cyan-300">
                      {selectedAboutCard.title}:
                    </span>{' '}
                    {selectedAboutCard.detail}
                  </div>
                )}
              </div>

              {/* Technical Journey & Career Goal */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
                  <h4 className="font-mono text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                    My Technical Journey
                  </h4>
                  {section.technicalJourney.map((p, idx) => (
                    <p key={idx} className="text-xs leading-relaxed text-slate-300">
                      {p}
                    </p>
                  ))}
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
                  <h4 className="font-mono text-xs font-semibold tracking-wider text-violet-300 uppercase">
                    My Career Goal
                  </h4>
                  {section.careerGoal.map((p, idx) => (
                    <p key={idx} className="text-xs leading-relaxed text-slate-300">
                      {p}
                    </p>
                  ))}
                </div>
              </div>

              {/* Interests + Closing Statement */}
              <div className="space-y-3">
                <p className="font-mono text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  My Interests
                </p>
                <div className="flex flex-wrap gap-2">
                  {section.interests.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 font-mono text-xs text-cyan-200"
                    >
                      {item}
                    </span>
                  ))}
                </div>
                <blockquote className="rounded-xl border-l-2 border-violet-400 bg-slate-900/60 px-4 py-3 text-sm italic text-slate-200">
                  &ldquo;{section.closingStatement}&rdquo;
                </blockquote>
              </div>
            </div>
          )}

          {/* 03. EDUCATION SECTION — REALISTIC OPEN BOOK READER */}
          {section.id === 'bookshelf' && (
            <div className="space-y-4">
              {/* Chapter / Bookmark Ribbon Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {section.timeline.map((ch, idx) => {
                    const active = bookPageIndex === idx;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setBookPageIndex(idx)}
                        className={`rounded-xl border px-3 py-1.5 font-mono text-[11px] font-semibold transition cursor-pointer ${
                          active
                            ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200 shadow-[0_0_16px_-6px_rgba(0,212,255,0.65)]'
                            : 'border-slate-800 bg-slate-900/75 text-slate-400 hover:border-violet-400/40 hover:text-white'
                        }`}
                      >
                        Ch. {ch.index} • {ch.id === 'bca' ? 'BCA' : ch.id === 'adca' ? 'ADCA' : ch.id === 'class12' ? '12th' : '10th'}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setBookPageIndex('all')}
                    className={`rounded-xl border px-3 py-1.5 font-mono text-[11px] font-semibold transition cursor-pointer ${
                      bookPageIndex === 'all'
                        ? 'border-violet-400/60 bg-violet-500/20 text-violet-200'
                        : 'border-slate-800 bg-slate-900/75 text-slate-400 hover:border-violet-400/40 hover:text-white'
                    }`}
                  >
                    Full Academic Timeline
                  </button>
                </div>
                <span className="font-mono text-[10px] tracking-widest text-cyan-300/80 uppercase">
                  Open Book Edition // Bookshelf
                </span>
              </div>

              {bookPageIndex === 'all' ? (
                <div className="relative space-y-3 border-l-2 border-violet-500/40 pl-5">
                  {section.timeline.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setBookPageIndex(idx)}
                      className="relative block w-full cursor-pointer rounded-2xl border border-slate-800 bg-slate-900/65 p-4 text-left transition hover:border-cyan-400/45"
                    >
                      <span className="absolute top-6 -left-[27px] h-3 w-3 rounded-full bg-violet-400 shadow-[0_0_10px_#a78bfa]" />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold text-violet-300">
                          Chapter {item.index} // {item.statusBadge}
                        </span>
                        <span className="font-mono text-[11px] text-cyan-300">
                          Open in Book →
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-base font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-300">{item.institution}</p>
                    </button>
                  ))}
                </div>
              ) : (
                (() => {
                  const chapter = section.timeline[bookPageIndex] || section.timeline[0];
                  return (
                    <div
                      ref={bookSpreadRef}
                      className="relative rounded-2xl border-2 border-cyan-400/35 bg-gradient-to-br from-[#070d1d] via-[#0c142b] to-[#110c27] p-2 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85)] sm:p-3"
                    >
                      {/* Realistic Central Book Spine & Dual-Page Spread */}
                      <div className="relative grid grid-cols-1 overflow-hidden rounded-xl border border-slate-700/70 bg-[#080f22] md:grid-cols-2">
                        {/* Center Book Spine Shadow (visible on tablet/desktop) */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0 bottom-0 left-1/2 hidden w-6 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/75 to-transparent md:block"
                        />

                        {/* LEFT PAGE: Institution, Degree & Story */}
                        <div className="flex flex-col justify-between border-b border-slate-800/80 bg-gradient-to-r from-[#091126] to-[#0b1530] p-5 md:border-r md:border-b-0 sm:p-6">
                          <div>
                            <div className="flex items-center justify-between gap-3">
                              <span className="font-mono text-[10px] tracking-[0.2em] text-cyan-300 uppercase">
                                Chapter {chapter.index} // Academic Record
                              </span>
                              <EducationIcon type={chapter.icon} />
                            </div>

                            <span className="mt-3 inline-block rounded-full border border-violet-400/40 bg-violet-500/15 px-3 py-1 font-mono text-[11px] font-semibold text-violet-200">
                              {chapter.statusBadge}
                            </span>

                            <h3 className="mt-3 font-display text-xl font-bold leading-snug text-white">
                              {chapter.title}
                            </h3>

                            <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                              <p className="font-mono text-[10px] text-slate-400 uppercase">
                                Institution / School
                              </p>
                              <p className="mt-0.5 text-sm font-semibold text-cyan-200">
                                {chapter.institution}
                              </p>
                              {chapter.affiliation && (
                                <p className="mt-1 text-xs text-slate-400">
                                  {chapter.affiliation}
                                </p>
                              )}
                            </div>

                            <p className="mt-4 text-xs leading-relaxed text-slate-200 sm:text-sm">
                              {chapter.detail}
                            </p>
                          </div>

                          <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-3 font-mono text-[11px] text-slate-400">
                            <span>ANMOL KUMAR • ARCHIVE</span>
                            <span>PAGE {bookPageIndex * 2 + 1}</span>
                          </div>
                        </div>

                        {/* RIGHT PAGE: Key Areas, Result & Page Controls */}
                        <div className="flex flex-col justify-between bg-gradient-to-l from-[#091126] to-[#0c1430] p-5 sm:p-6">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[10px] tracking-[0.2em] text-violet-300 uppercase">
                                Curriculum &amp; Status
                              </span>
                              <span className="rounded-full border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-cyan-200">
                                {chapter.statusDetail}
                              </span>
                            </div>

                            <p className="mt-4 font-mono text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                              {chapter.id === 'bca' || chapter.id === 'adca'
                                ? 'Key Learning & Study Areas'
                                : 'Board & Qualification Details'}
                            </p>

                            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                              {chapter.keyAreas.map((area) => (
                                <div
                                  key={area}
                                  className="flex items-center gap-2 rounded-xl border border-slate-800/90 bg-slate-950/65 px-3 py-2 text-xs font-medium text-slate-200"
                                >
                                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                                  <span>{area}</span>
                                </div>
                              ))}
                            </div>

                            <div className="mt-5 rounded-xl border border-violet-400/25 bg-violet-500/10 p-3.5 text-xs leading-relaxed text-slate-300">
                              Browse chapters using the ribbon tabs above or flip pages below to read Anmol Kumar&apos;s complete academic progression from Class 10th to BCA.
                            </div>
                          </div>

                          <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                            <button
                              type="button"
                              disabled={bookPageIndex === 0}
                              onClick={() => setBookPageIndex((p) => Math.max(0, p - 1))}
                              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-200 transition hover:border-cyan-400/50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                            >
                              ← Prev Page
                            </button>
                            <span className="font-mono text-[11px] text-slate-400">
                              Chapter {bookPageIndex + 1} / {section.timeline.length}
                            </span>
                            <button
                              type="button"
                              disabled={bookPageIndex >= section.timeline.length - 1}
                              onClick={() =>
                                setBookPageIndex((p) =>
                                  Math.min(section.timeline.length - 1, p + 1)
                                )
                              }
                              className="rounded-lg border border-cyan-400/45 bg-cyan-500/15 px-3 py-1.5 font-mono text-xs text-cyan-200 transition hover:bg-cyan-500/25 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                            >
                              Next Page →
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
          )}

          {/* 04. TECHNICAL SKILLS SECTION */}
          {section.id === 'keyboard' && (
            <div className="space-y-5">
              <p className="text-sm text-slate-300">{section.summary}</p>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {section.categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="rounded-2xl border border-slate-800 bg-slate-900/65 p-4"
                  >
                    <p className="font-mono text-[10px] tracking-widest text-cyan-300 uppercase">
                      {cat.tag}
                    </p>
                    <h3 className="mt-1 mb-3 font-display text-base font-bold text-white">
                      {cat.index}. {cat.name}
                    </h3>
                    <div className="space-y-2.5">
                      {cat.skills.map((skill) => (
                        <button
                          key={skill.name}
                          type="button"
                          onClick={() => setSelectedSkillDetail(skill)}
                          className="flex w-full items-start justify-between gap-3 rounded-xl border border-slate-800/90 bg-slate-950/60 p-3 text-left transition hover:border-cyan-400/45 cursor-pointer"
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cyan-400/35 bg-cyan-500/10 font-mono text-[11px] font-bold text-cyan-200">
                              {skill.icon}
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-white">{skill.name}</p>
                              <p className="mt-0.5 text-xs text-slate-400">{skill.description}</p>
                            </div>
                          </div>
                          <StatusPill status={skill.status} />
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 05. MY PROJECTS SECTION — FOCUSED SINGLE PROJECT OR ALL 5 PROJECTS */}
          {section.id === 'projects' &&
            (() => {
              const activeSingleProject = focusedProjectId
                ? section.items.find((p) => p.id === focusedProjectId)
                : null;

              if (activeSingleProject) {
                const projIdx = section.items.findIndex((p) => p.id === activeSingleProject.id);
                const prevProj =
                  section.items[(projIdx - 1 + section.items.length) % section.items.length];
                const nextProj = section.items[(projIdx + 1) % section.items.length];
                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onClearProjectFocus?.()}
                        className="rounded-xl border border-cyan-400/45 bg-cyan-500/15 px-3.5 py-1.5 font-mono text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 cursor-pointer"
                      >
                        ← View All Projects ({section.items.length})
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onFocusProject?.(prevProj.id)}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-300 hover:border-cyan-400/50 hover:text-white cursor-pointer"
                        >
                          ← {prevProj.title}
                        </button>
                        <button
                          type="button"
                          onClick={() => onFocusProject?.(nextProj.id)}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-300 hover:border-cyan-400/50 hover:text-white cursor-pointer"
                        >
                          {nextProj.title} →
                        </button>
                      </div>
                    </div>

                    <div
                      className="rounded-2xl border bg-slate-900/75 p-5 sm:p-6"
                      style={{ borderColor: `${activeSingleProject.accent}66` }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span
                          className="font-mono text-xs font-bold uppercase"
                          style={{ color: activeSingleProject.accent }}
                        >
                          PROJECT {activeSingleProject.index} // {activeSingleProject.category}
                        </span>
                        <span className="rounded-full border border-slate-700 bg-slate-950/85 px-3 py-1 font-mono text-xs text-slate-200">
                          Status: {activeSingleProject.status}
                        </span>
                      </div>

                      <h3 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                        {activeSingleProject.title}
                      </h3>
                      <p className="font-mono text-xs text-cyan-300">
                        {activeSingleProject.headlineRole}
                      </p>

                      <p className="mt-4 text-sm leading-relaxed text-slate-200">
                        {activeSingleProject.description}
                      </p>

                      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                          <p className="mb-2 font-mono text-[11px] font-semibold text-cyan-300 uppercase">
                            Key Features
                          </p>
                          <ul className="space-y-1.5 text-xs text-slate-200">
                            {activeSingleProject.features.map((feat) => (
                              <li key={feat} className="flex items-center gap-2">
                                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                          <p className="mb-2 font-mono text-[11px] font-semibold text-violet-300 uppercase">
                            Technology Stack
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {activeSingleProject.tech.map((t) => (
                              <span
                                key={t}
                                className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-200"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {(activeSingleProject.github || activeSingleProject.demo) && (
                        <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-800 pt-4">
                          {activeSingleProject.github && (
                            <a
                              href={activeSingleProject.github}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-xl border border-cyan-400/45 bg-cyan-500/15 px-4 py-2 font-mono text-xs font-semibold text-cyan-200"
                            >
                              GitHub Repository ↗
                            </a>
                          )}
                          {activeSingleProject.demo && (
                            <a
                              href={activeSingleProject.demo}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-xl border border-violet-400/45 bg-violet-500/15 px-4 py-2 font-mono text-xs font-semibold text-violet-200"
                            >
                              {activeSingleProject.demoLabel || 'Live Demo'} ↗
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              return (
                <div className="space-y-5">
                  <p className="text-sm leading-relaxed text-slate-300">{section.summary}</p>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {section.items.map((project) => (
                      <div
                        key={project.id}
                        className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-4 transition hover:border-cyan-400/45"
                      >
                        <div>
                          <div
                            className="mb-3 flex items-center justify-between rounded-xl border px-3 py-2"
                            style={{
                              borderColor: `${project.accent}55`,
                              background: `linear-gradient(120deg, ${project.accent}18, rgba(15,23,42,0.85))`,
                            }}
                          >
                            <span className="font-mono text-[11px] font-bold text-white">
                              PROJECT {project.index} // {project.category}
                            </span>
                            <span className="rounded-full border border-slate-700 bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] text-slate-200">
                              {project.status}
                            </span>
                          </div>

                          <h3 className="font-display text-lg font-bold text-white">
                            {project.title}
                          </h3>
                          <p className="font-mono text-[11px] text-cyan-300">
                            {project.headlineRole}
                          </p>
                          <p className="mt-2 text-xs leading-relaxed text-slate-300">
                            {project.description}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {project.tech.map((t) => (
                              <span
                                key={t}
                                className="rounded-md border border-slate-700/80 bg-slate-950/75 px-2 py-0.5 font-mono text-[11px] text-slate-200"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3">
                          <NeonButton
                            variant="secondary"
                            onClick={() =>
                              onFocusProject ? onFocusProject(project.id) : setSelectedProject(project)
                            }
                            className="px-3.5 py-1.5 text-xs"
                          >
                            View Details
                          </NeonButton>
                          {project.github && (
                            <a
                              href={project.github}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-lg border border-slate-700 bg-slate-950/75 px-3 py-1.5 font-mono text-xs text-cyan-300 hover:border-cyan-400/50"
                            >
                              GitHub ↗
                            </a>
                          )}
                          {project.demo && (
                            <a
                              href={project.demo}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-lg border border-violet-400/40 bg-violet-500/15 px-3 py-1.5 font-mono text-xs text-violet-200"
                            >
                              {project.demoLabel || 'Live Demo'} ↗
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

          {/* 06. ACHIEVEMENTS SECTION */}
          {section.id === 'trophy' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {section.awards.map((award) => (
                  <div
                    key={award.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold text-cyan-300">
                          PEDESTAL {award.index} // {award.duration}
                        </span>
                        <span className="rounded-full border border-cyan-400/40 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[10px] text-cyan-200">
                          {award.recognition}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-bold text-white">
                        {award.title}
                      </h3>
                      <p className="mt-0.5 font-mono text-xs text-violet-300">
                        Date: {award.date}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-slate-300">
                        {award.detail}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3">
                      <NeonButton
                        variant="secondary"
                        onClick={() =>
                          handleOpenCertModal({
                            title: award.title,
                            description: `${award.recognition} — ${award.event} (${award.date})`,
                            ...award.certificate,
                          })
                        }
                        className="px-3.5 py-1.5 text-xs"
                      >
                        Preview Certificate of Participation
                      </NeonButton>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-violet-400/25 bg-slate-900/60 p-4">
                <p className="font-mono text-xs font-semibold tracking-wider text-violet-300 uppercase">
                  My Experience
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">
                  {section.summary}
                </p>
              </div>
            </div>
          )}

          {/* 07. CERTIFICATES SECTION — SINGLE CERTIFICATE SPOTLIGHT OR ALL 7 CERTIFICATES */}
          {section.id === 'certificates' &&
            (() => {
              const activeSingleCert = focusedCertId
                ? section.credentials.find((c) => c.id === focusedCertId)
                : null;

              if (activeSingleCert) {
                const certIdx = section.credentials.findIndex((c) => c.id === activeSingleCert.id);
                const prevCert =
                  section.credentials[
                    (certIdx - 1 + section.credentials.length) % section.credentials.length
                  ];
                const nextCert =
                  section.credentials[(certIdx + 1) % section.credentials.length];
                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onClearCertFocus?.()}
                        className="rounded-xl border border-violet-400/45 bg-violet-500/15 px-3.5 py-1.5 font-mono text-xs font-semibold text-violet-200 hover:bg-violet-500/25 cursor-pointer"
                      >
                        ← View All Certificates ({section.credentials.length})
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onFocusCert?.(prevCert.id)}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-300 hover:border-cyan-400/50 hover:text-white cursor-pointer"
                        >
                          ← Prev
                        </button>
                        <button
                          type="button"
                          onClick={() => onFocusCert?.(nextCert.id)}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-300 hover:border-cyan-400/50 hover:text-white cursor-pointer"
                        >
                          Next →
                        </button>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-violet-400/40 bg-slate-900/75 p-4 sm:p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                        <div>
                          <p className="font-mono text-[11px] tracking-wider text-violet-300 uppercase">
                            Certificate {activeSingleCert.index}
                            {activeSingleCert.issuer ? ` // ${activeSingleCert.issuer}` : ''}
                            {activeSingleCert.date ? ` • ${activeSingleCert.date}` : ''}
                          </p>
                          <h3 className="font-display text-xl font-bold text-white">
                            {activeSingleCert.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-300">
                            {activeSingleCert.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setCertZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))
                            }
                            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono text-xs text-slate-200 hover:border-cyan-400/50 cursor-pointer"
                          >
                            −
                          </button>
                          <span className="font-mono text-xs text-cyan-300">
                            {Math.round(certZoom * 100)}%
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setCertZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))
                            }
                            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono text-xs text-slate-200 hover:border-cyan-400/50 cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 overflow-auto rounded-xl border border-slate-800 bg-[#040711] p-3">
                        <div
                          className="mx-auto flex min-h-[260px] items-center justify-center transition-transform duration-200"
                          style={{
                            transform: `scale(${certZoom})`,
                            transformOrigin: 'top center',
                          }}
                        >
                          <GoogleDriveImage
                            localUrl={activeSingleCert.localUrl}
                            thumbnailUrl={activeSingleCert.thumbnailUrl}
                            directUrl={activeSingleCert.directUrl}
                            originalUrl={activeSingleCert.originalUrl}
                            alt={activeSingleCert.title}
                            className="max-h-[46vh] w-full rounded-lg"
                            imgClassName="max-h-[46vh] w-full object-contain"
                            fallbackTitle={activeSingleCert.title}
                            fallbackSubtitle="Direct browser preview could not load from Google Drive. Open the certificate in Google Drive below."
                          />
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-2">
                          <a
                            href={activeSingleCert.originalUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-xl border border-cyan-400/45 bg-cyan-500/15 px-3.5 py-1.5 font-mono text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
                          >
                            Open Original Certificate ↗
                          </a>
                          <a
                            href={activeSingleCert.originalUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-1.5 font-mono text-xs text-slate-200 hover:border-violet-400/50"
                          >
                            View / Open Link ↗
                          </a>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleOpenCertModal(activeSingleCert)}
                          className="rounded-xl border border-violet-400/45 bg-violet-500/15 px-3.5 py-1.5 font-mono text-xs text-violet-200 hover:bg-violet-500/25 cursor-pointer"
                        >
                          Fullscreen Preview
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div className="space-y-5">
                  <p className="text-sm text-slate-300">{section.summary}</p>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {section.credentials.map((cert) => (
                      <div
                        key={cert.id}
                        className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5 transition hover:border-violet-400/50"
                      >
                        <div>
                          <button
                            type="button"
                            onClick={() =>
                              onFocusCert ? onFocusCert(cert.id) : handleOpenCertModal(cert)
                            }
                            className="group relative block w-full cursor-pointer overflow-hidden rounded-xl border border-slate-700/80 bg-[#050914] p-1.5"
                          >
                            <GoogleDriveImage
                              localUrl={cert.localUrl}
                              thumbnailUrl={cert.thumbnailUrl}
                              directUrl={cert.directUrl}
                              originalUrl={cert.originalUrl}
                              alt={cert.title}
                              className="h-40 w-full rounded-lg bg-slate-950"
                              imgClassName="h-full w-full object-contain"
                              fallbackTitle={cert.title}
                              fallbackSubtitle="Google Drive preview blocked or unavailable."
                              compact
                            />
                            <span className="absolute right-2 bottom-2 rounded-md bg-slate-950/85 px-2 py-0.5 font-mono text-[10px] text-cyan-200 opacity-90 group-hover:text-white">
                              Inspect Certificate
                            </span>
                          </button>

                          <p className="mt-3 font-mono text-[10px] tracking-wider text-violet-300 uppercase">
                            Certificate {cert.index}
                            {cert.issuer ? ` • ${cert.issuer}` : ''}
                          </p>
                          <h3 className="mt-0.5 font-display text-sm font-bold text-white">
                            {cert.title}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-slate-400">
                            {cert.description}
                          </p>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-800/80 pt-3">
                          <button
                            type="button"
                            onClick={() => handleOpenCertModal(cert)}
                            className="rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-2.5 py-1 font-mono text-[11px] text-cyan-200 hover:bg-cyan-500/20 cursor-pointer"
                          >
                            Large Preview
                          </button>
                          <a
                            href={cert.originalUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg border border-slate-700 bg-slate-950/80 px-2.5 py-1 font-mono text-[11px] text-slate-200 hover:border-violet-400/50"
                          >
                            View / Open ↗
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

          {/* 08. CONTACT SECTION */}
          {section.id === 'phone' && (
            <div className="space-y-5">
              <p className="text-sm leading-relaxed text-slate-300">{section.summary}</p>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.2fr]">
                {/* Left Column: Social Profiles, Email Status, Resume */}
                <div className="space-y-3">
                  <p className="font-mono text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                    Social Profiles
                  </p>
                  {section.links.map((link) => (
                    <a
                      key={link.label}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-sm transition hover:border-cyan-400/50"
                    >
                      <span className="font-medium text-white">{link.label}</span>
                      <span className="font-mono text-xs text-cyan-300">
                        {link.handle} ↗
                      </span>
                    </a>
                  ))}

                  {section.email ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/10 p-3.5">
                      <div>
                        <p className="font-mono text-[10px] tracking-wider text-cyan-300 uppercase">
                          Direct Gmail
                        </p>
                        <a
                          href={`mailto:${section.email}`}
                          className="mt-0.5 block font-mono text-xs font-semibold text-white hover:text-cyan-200"
                        >
                          {section.email}
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyEmail(section.email)}
                        className="rounded-lg border border-cyan-400/45 bg-slate-950/75 px-3 py-1.5 font-mono text-[11px] text-cyan-200 hover:bg-slate-900 cursor-pointer"
                      >
                        {copiedEmail ? 'Copied!' : 'Copy Email'}
                      </button>
                    </div>
                  ) : (
                    section.emailStatusNote && (
                      <div className="rounded-xl border border-slate-800 bg-slate-900/55 p-3.5">
                        <p className="font-mono text-[11px] text-slate-400 uppercase">Email</p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300">
                          {section.emailStatusNote}
                        </p>
                      </div>
                    )
                  )}

                  <div className="rounded-xl border border-slate-800 bg-slate-900/55 p-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-xs font-semibold text-white">Resume PDF</p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {section.resume.statusNote}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={!section.resume.available}
                        className="shrink-0 cursor-not-allowed rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2 font-mono text-xs text-slate-500 opacity-75"
                      >
                        {section.resume.label}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Column: Contact Form with Honest Client Composition Fallback */}
                <form
                  onSubmit={handleFormSubmit}
                  className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/65 p-4"
                >
                  <p className="font-mono text-xs font-semibold tracking-wider text-violet-300 uppercase">
                    Send a Message
                  </p>

                  <div>
                    <label className="mb-1 block font-mono text-[11px] text-slate-300">
                      Your Name
                    </label>
                    <input
                      type="text"
                      value={formState.name}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, name: e.target.value }))
                      }
                      placeholder="Enter your name"
                      className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400/60"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[11px] text-slate-300">
                      Your Email
                    </label>
                    <input
                      type="email"
                      value={formState.email}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, email: e.target.value }))
                      }
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400/60"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[11px] text-slate-300">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={formState.subject}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, subject: e.target.value }))
                      }
                      placeholder="Project collaboration, opportunity, or question"
                      className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400/60"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[11px] text-slate-300">
                      Your Message
                    </label>
                    <textarea
                      rows={3}
                      value={formState.message}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, message: e.target.value }))
                      }
                      placeholder="Write your message..."
                      className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400/60"
                    />
                  </div>

                  {formError && (
                    <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                      {formError}
                    </div>
                  )}

                  {formSubmittedDraft && (
                    <div
                      className={`space-y-2 rounded-xl border p-3 text-xs ${
                        formSubmittedDraft.delivered
                          ? 'border-emerald-400/45 bg-emerald-500/10 text-emerald-100'
                          : 'border-cyan-400/40 bg-cyan-500/10 text-cyan-100'
                      }`}
                    >
                      <p
                        className={`font-semibold ${
                          formSubmittedDraft.delivered ? 'text-emerald-300' : 'text-cyan-200'
                        }`}
                      >
                        {formSubmittedDraft.delivered
                          ? `Message sent directly to Anmol's Gmail! (${formSubmittedDraft.createdAt})`
                          : `Direct service fallback ready (${formSubmittedDraft.createdAt})`}
                      </p>
                      <p className="text-[11px] leading-relaxed text-slate-300">
                        {formSubmittedDraft.delivered ? (
                          <>
                            Delivered straight to <strong className="text-white">{section.email}</strong> via Gmail SMTP.
                          </>
                        ) : (
                          <>
                            {formSubmittedDraft.serverNote ||
                              'Network or blocker prevented direct relay.'}{' '}
                            Click &ldquo;Open Email App&rdquo; to send directly to{' '}
                            <strong className="text-white">{section.email}</strong> or copy below.
                          </>
                        )}
                      </p>
                      {!formSubmittedDraft.delivered && (
                        <div className="flex flex-wrap gap-2">
                          {section.email && (
                            <a
                              href={`mailto:${section.email}?subject=${encodeURIComponent(
                                formSubmittedDraft.subject
                              )}&body=${encodeURIComponent(
                                `Hi Anmol,\n\nFrom: ${formSubmittedDraft.name} (${formSubmittedDraft.email})\n\n${formSubmittedDraft.message}`
                              )}`}
                              className="rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-3 py-1 font-mono text-[11px] font-semibold text-cyan-100 hover:bg-cyan-500/30"
                            >
                              Open Email App ↗
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={handleCopyComposedMessage}
                            className="rounded-lg border border-cyan-400/45 bg-slate-950/75 px-3 py-1 font-mono text-[11px] text-cyan-200 hover:bg-slate-900 cursor-pointer"
                          >
                            {copiedDraft ? 'Copied Draft!' : 'Copy Formatted Message'}
                          </button>
                          <a
                            href={section.links[1].url}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg border border-violet-400/45 bg-violet-500/15 px-3 py-1 font-mono text-[11px] text-violet-200"
                          >
                            Message on LinkedIn ↗
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  <NeonButton
                    type="submit"
                    variant="primary"
                    disabled={formSending}
                    className="w-full py-2.5 text-xs disabled:opacity-60"
                  >
                    {formSending ? 'Sending to Gmail...' : 'Send Message'}
                  </NeonButton>
                </form>
              </div>
            </div>
          )}
        </div>

        {/* Footer Section Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 bg-slate-950/75 px-5 py-3.5 sm:px-7">
          <div className="flex flex-wrap gap-1.5">
            {PORTFOLIO_NAV_ORDER.map((id) => {
              const item = PORTFOLIO_OBJECTS[id];
              const active = id === activeId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => navHandler(id)}
                  className={`rounded-lg px-2.5 py-1 font-mono text-[11px] transition cursor-pointer ${
                    active
                      ? 'border border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                      : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                  }`}
                >
                  {item.navLabel}
                </button>
              );
            })}
          </div>
          <NeonButton variant="secondary" onClick={onClose} className="px-4 py-1.5 text-xs">
            Return to Room (ESC)
          </NeonButton>
        </div>
      </div>

      {/* ENLARGED PROFILE PHOTO LIGHTBOX */}
      {enlargedPhotoOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
          onClick={(e) => {
            e.stopPropagation();
            setEnlargedPhotoOpen(false);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-cyan-400/40 bg-[#070c1a] p-4 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-cyan-300">
                ANMOL KUMAR — PROFILE PHOTOGRAPH
              </span>
              <button
                type="button"
                onClick={() => setEnlargedPhotoOpen(false)}
                className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>
            <GoogleDriveImage
              localUrl={PROFILE_PHOTO.localUrl}
              thumbnailUrl={PROFILE_PHOTO.thumbnailUrl}
              directUrl={PROFILE_PHOTO.directUrl}
              originalUrl={PROFILE_PHOTO.originalUrl}
              alt={PROFILE_PHOTO.alt}
              className="h-[60vh] max-h-[460px] w-full rounded-xl bg-slate-950"
              imgClassName="h-full w-full object-contain"
              fallbackTitle="Anmol Kumar Profile Photo"
            />
            <div className="mt-3 flex justify-end">
              <a
                href={PROFILE_PHOTO.originalUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 font-mono text-xs text-cyan-200"
              >
                Open Original in Google Drive ↗
              </a>
            </div>
          </div>
        </div>
      )}

      {/* SKILL DETAIL SUB-MODAL */}
      {selectedSkillDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedSkillDetail(null);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-cyan-400/40 bg-[#070d1e] p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] text-cyan-300 uppercase">
                  {selectedSkillDetail.category}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-white">
                  {selectedSkillDetail.name}
                </h3>
              </div>
              <StatusPill status={selectedSkillDetail.status} />
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-200">
              {selectedSkillDetail.description}
            </p>
            <div className="mt-5 flex justify-end">
              <NeonButton
                variant="secondary"
                onClick={() => setSelectedSkillDetail(null)}
                className="px-4 py-1.5 text-xs"
              >
                Close
              </NeonButton>
            </div>
          </div>
        </div>
      )}

      {/* PROJECT DETAIL SUB-MODAL */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedProject(null);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-cyan-400/40 bg-[#070d1e] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-[11px] font-semibold text-cyan-300 uppercase">
                  {selectedProject.category} • {selectedProject.status}
                </span>
                <h3 className="mt-1 font-display text-2xl font-bold text-white">
                  {selectedProject.title}
                </h3>
                <p className="font-mono text-xs text-violet-300">
                  {selectedProject.headlineRole}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-200">
              {selectedProject.description}
            </p>

            <div className="mt-4">
              <p className="mb-2 font-mono text-[11px] font-semibold text-cyan-300 uppercase">
                Main Features
              </p>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {selectedProject.features.map((feat) => (
                  <li key={feat} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4">
              <p className="mb-2 font-mono text-[11px] font-semibold text-violet-300 uppercase">
                Technology Stack
              </p>
              <div className="flex flex-wrap gap-1.5">
                {selectedProject.tech.map((t) => (
                  <span
                    key={t}
                    className="rounded-lg border border-slate-700 bg-slate-950/80 px-2.5 py-1 font-mono text-xs text-slate-200"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
              <div className="flex flex-wrap gap-2">
                {selectedProject.github && (
                  <a
                    href={selectedProject.github}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2 font-mono text-xs text-cyan-200"
                  >
                    GitHub Repository ↗
                  </a>
                )}
                {selectedProject.demo && (
                  <a
                    href={selectedProject.demo}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-violet-400/40 bg-violet-500/15 px-3.5 py-2 font-mono text-xs text-violet-200"
                  >
                    Live Demo ↗
                  </a>
                )}
              </div>
              <NeonButton
                variant="secondary"
                onClick={() => setSelectedProject(null)}
                className="px-4 py-1.5 text-xs"
              >
                Close Details
              </NeonButton>
            </div>
          </div>
        </div>
      )}

      {/* LARGE ZOOMABLE CERTIFICATE PREVIEW MODAL */}
      {selectedCertificate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-3 backdrop-blur-md sm:p-6"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedCertificate(null);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-violet-400/45 bg-[#060b18] shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-3.5">
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  {selectedCertificate.title}
                </h3>
                <p className="text-xs text-slate-400">{selectedCertificate.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCertZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-200 hover:border-cyan-400/50 cursor-pointer"
                >
                  −
                </button>
                <span className="font-mono text-xs text-cyan-300">
                  {Math.round(certZoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setCertZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-200 hover:border-cyan-400/50 cursor-pointer"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => setCertZoom(1)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-300 hover:text-white cursor-pointer"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCertificate(null)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:text-white cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-[#040711] p-4">
              <div
                className="mx-auto flex min-h-[320px] items-center justify-center transition-transform duration-200"
                style={{
                  transform: `scale(${certZoom})`,
                  transformOrigin: 'top center',
                }}
              >
                <GoogleDriveImage
                  localUrl={selectedCertificate.localUrl}
                  thumbnailUrl={selectedCertificate.thumbnailUrl}
                  directUrl={selectedCertificate.directUrl}
                  originalUrl={selectedCertificate.originalUrl}
                  alt={selectedCertificate.title}
                  className="max-h-[65vh] w-full rounded-xl"
                  imgClassName="max-h-[65vh] w-full object-contain"
                  fallbackTitle={selectedCertificate.title}
                  fallbackSubtitle="Direct browser preview could not load from Google Drive. Open the certificate in Google Drive below."
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-slate-950/90 px-5 py-3">
              <div className="flex flex-wrap gap-2">
                <a
                  href={selectedCertificate.originalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl border border-cyan-400/45 bg-cyan-500/15 px-3.5 py-1.5 font-mono text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
                >
                  Open Original Certificate ↗
                </a>
                <a
                  href={selectedCertificate.originalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-1.5 font-mono text-xs text-slate-200 hover:border-violet-400/50"
                >
                  View / Open Link ↗
                </a>
              </div>
              <NeonButton
                variant="secondary"
                onClick={() => setSelectedCertificate(null)}
                className="px-4 py-1.5 text-xs"
              >
                Close Preview
              </NeonButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
