const VARIANTS = {
  primary:
    'bg-gradient-to-r from-cyan-400 via-sky-500 to-violet-500 text-slate-950 font-semibold shadow-[0_0_24px_-4px_rgba(0,212,255,0.55)] hover:shadow-[0_0_32px_0_rgba(139,92,246,0.65)] hover:brightness-110',
  secondary:
    'border border-cyan-400/30 bg-slate-900/70 text-slate-100 font-medium backdrop-blur-md hover:border-cyan-300/60 hover:bg-slate-800/80 hover:text-cyan-200 hover:shadow-[0_0_24px_-8px_rgba(0,212,255,0.4)]',
  ghost:
    'text-slate-300 hover:text-cyan-300 hover:bg-white/5',
};

/**
 * Reusable futuristic button/link primitive supporting primary, secondary, and ghost styles.
 */
export default function NeonButton({
  children,
  href,
  variant = 'primary',
  className = '',
  onClick,
  type = 'button',
  ...rest
}) {
  const baseClasses =
    'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm tracking-wide transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#04060e] cursor-pointer';

  const combined = `${baseClasses} ${VARIANTS[variant] ?? VARIANTS.primary} ${className}`;

  if (href) {
    return (
      <a href={href} className={combined} onClick={onClick} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={combined} onClick={onClick} {...rest}>
      {children}
    </button>
  );
}
