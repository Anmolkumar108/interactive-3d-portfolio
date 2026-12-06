import { useEffect, useState } from 'react';

/**
 * Displays a Google Drive image using high-res thumbnail first, falling back to
 * lh3 direct CDN, and finally a crisp non-broken "Open Google Drive" fallback card.
 * Preserves aspect ratio (object-contain or object-cover) without cropping certificates.
 */
export default function GoogleDriveImage({
  localUrl,
  thumbnailUrl,
  directUrl,
  originalUrl,
  alt,
  className = '',
  imgClassName = 'h-full w-full object-contain',
  fallbackTitle = 'Google Drive Document',
  fallbackSubtitle = 'Preview unavailable directly in browser. Open the original file in Google Drive.',
  compact = false,
}) {
  const [srcIndex, setSrcIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const candidates = [localUrl, thumbnailUrl, directUrl].filter(Boolean);
  const currentSrc = candidates[srcIndex] || '';

  useEffect(() => {
    setSrcIndex(0);
    setLoaded(false);
  }, [localUrl, thumbnailUrl, directUrl, originalUrl]);

  const handleError = () => {
    if (srcIndex + 1 < candidates.length) {
      setSrcIndex((prev) => prev + 1);
      setLoaded(false);
    } else {
      setSrcIndex(candidates.length);
    }
  };

  if (!currentSrc || srcIndex >= candidates.length) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-xl border border-slate-700/70 bg-slate-900/80 p-4 text-center ${className}`}
      >
        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full border border-cyan-400/35 bg-cyan-500/10 font-mono text-xs font-bold text-cyan-300">
          GD
        </div>
        <p className="font-display text-xs font-semibold text-white">{fallbackTitle}</p>
        {!compact && (
          <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-slate-400">
            {fallbackSubtitle}
          </p>
        )}
        {originalUrl && (
          <a
            href={originalUrl}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/45 bg-cyan-500/15 px-3 py-1.5 font-mono text-[11px] font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
          >
            Open Google Drive ↗
          </a>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/70">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-400/25 border-t-cyan-400" />
        </div>
      )}
      <img
        src={currentSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={handleError}
        className={`${imgClassName} transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
