import { Html } from '@react-three/drei';

/**
 * Reusable wrapper that makes any 3D studio object hoverable and clickable,
 * displaying a sleek floating interaction badge when hovered inside the room.
 */
export default function InteractiveObject({
  id,
  label,
  hint = 'Click or Press E',
  accent = 'cyan',
  enabled = true,
  hoveredId,
  onHover,
  onSelect,
  tooltipPosition = [0, 0.35, 0],
  children,
}) {
  const isHovered = enabled && hoveredId === id;

  return (
    <group
      onPointerOver={(e) => {
        if (!enabled) return;
        e.stopPropagation();
        onHover?.(id);
      }}
      onPointerOut={(e) => {
        if (!enabled) return;
        e.stopPropagation();
        onHover?.((prev) => (prev === id ? null : prev));
      }}
      onClick={(e) => {
        if (!enabled) return;
        e.stopPropagation();
        onSelect?.(id);
      }}
    >
      {children}

      {isHovered && (
        <Html position={tooltipPosition} center distanceFactor={4.2} zIndexRange={[20, 0]}>
          <div className="pointer-events-none flex flex-col items-center gap-0.5 rounded-xl border border-cyan-400/50 bg-[#050914]/90 px-3 py-1.5 text-center shadow-[0_0_24px_rgba(0,212,255,0.35)] backdrop-blur-md whitespace-nowrap">
            <span
              className={`font-mono text-[10px] tracking-widest uppercase ${
                accent === 'purple' ? 'text-violet-300' : 'text-cyan-300'
              }`}
            >
              {hint}
            </span>
            <span className="font-display text-xs font-semibold text-white">
              {label}
            </span>
          </div>
        </Html>
      )}
    </group>
  );
}
