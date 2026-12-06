/**
 * Reusable translucent glassmorphism card with subtle neon border hover state.
 */
export default function GlassCard({
  children,
  className = '',
  interactive = false,
}) {
  return (
    <div
      className={`glass-panel relative overflow-hidden rounded-2xl transition-all duration-300 ${
        interactive
          ? 'hover:-translate-y-0.5 hover:border-cyan-400/35 hover:shadow-[0_0_32px_-8px_rgba(0,212,255,0.28)]'
          : ''
      } ${className}`}
    >
      {/* Subtle top edge specular highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/40 to-transparent"
      />
      {children}
    </div>
  );
}
