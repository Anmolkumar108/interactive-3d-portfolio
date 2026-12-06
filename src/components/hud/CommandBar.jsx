import { useEffect, useState } from 'react';
import { parseVisitorCommand } from '../../data/navigationMap';

const SUGGESTED_COMMANDS = [
  'Take me to Achievements',
  'Show my Projects',
  'Show my Certificates',
  'Take me to my Desk',
  'Go to Education',
  'Show my Skills',
];

/**
 * Futuristic Smart Visitor Command Interface:
 * - Natural language text command input ("Take me to Achievements", "Show my Projects", etc.)
 * - Optional browser SpeechRecognition voice input when available
 */
export default function CommandBar({ onCommand }) {
  const [query, setQuery] = useState('');
  const [feedback, setFeedback] = useState('');
  const [listening, setListening] = useState(false);

  const SpeechRecognitionAPI =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const executeText = (raw) => {
    const intent = parseVisitorCommand(raw);
    if (!intent) {
      setFeedback('Try: "Take me to Achievements", "Show my Projects", or "Desk"');
      return;
    }
    setFeedback(`Navigating → ${intent.label}`);
    onCommand?.(intent);
    setQuery('');
    setTimeout(() => setFeedback(''), 2800);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    executeText(query);
  };

  const handleVoice = () => {
    if (!SpeechRecognitionAPI || listening) return;
    const recognition = new SpeechRecognitionAPI();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListening(true);
    setFeedback('Listening for command...');

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      setQuery(transcript);
      executeText(transcript);
    };
    recognition.onerror = () => {
      setFeedback('Voice unavailable — type a command instead.');
      setListening(false);
    };
    recognition.onend = () => {
      setListening(false);
    };
    recognition.start();
  };

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = setTimeout(() => setFeedback(''), 3200);
    return () => clearTimeout(timer);
  }, [feedback]);

  return (
    <div className="pointer-events-auto flex w-full max-w-md flex-col gap-1.5">
      <form
        onSubmit={handleSubmit}
        className="glass-panel flex items-center gap-2 rounded-xl border border-cyan-400/30 px-3 py-1.5 shadow-[0_0_24px_-10px_rgba(0,212,255,0.45)]"
      >
        <span className="font-mono text-xs text-cyan-400">&gt;_</span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder='Command: "Take me to Achievements"...'
          aria-label="Smart Studio Command Input"
          className="w-full bg-transparent font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
        />

        {SpeechRecognitionAPI && (
          <button
            type="button"
            onClick={handleVoice}
            title="Voice Command"
            aria-label="Voice Command"
            className={`rounded-lg px-2 py-1 font-mono text-[10px] transition-colors cursor-pointer ${
              listening
                ? 'bg-rose-500/25 text-rose-300 border border-rose-400/50'
                : 'border border-slate-700 bg-slate-900/70 text-violet-300 hover:border-violet-400/50'
            }`}
          >
            {listening ? 'REC' : 'MIC'}
          </button>
        )}

        <button
          type="submit"
          className="rounded-lg border border-cyan-400/35 bg-cyan-500/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 cursor-pointer"
        >
          GO
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-1">
        {feedback ? (
          <span className="rounded-md bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
            {feedback}
          </span>
        ) : (
          SUGGESTED_COMMANDS.slice(0, 3).map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => executeText(cmd)}
              className="rounded-md border border-slate-800 bg-slate-950/65 px-2 py-0.5 font-mono text-[10px] text-slate-400 transition-colors hover:border-cyan-400/40 hover:text-cyan-300 cursor-pointer"
            >
              {cmd}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
