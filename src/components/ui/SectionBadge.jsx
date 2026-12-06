/**
 * Reusable futuristic pill badge with an animated status indicator dot.
 */
export default function SectionBadge({ children, pulse = true, className = '' }) {
  return (
    <div
      className={`inline-flex items-center gap-2.5 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3.5 py-1.5 font-mono text-xs tracking-widest text-cyan-300 uppercase backdrop-blur-md ${className}`}
    >
      <span className="relative flex h-2 w-2" aria-hidden="true">
        {pulse && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
        )}
        <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#00d4ff]" />
      </span>
      <span>{children}</span>
    </div>
  );
}
