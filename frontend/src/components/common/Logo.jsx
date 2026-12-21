export function Logo({ compact = false, showTagline = false, inverted = false, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
          inverted
            ? 'bg-white/10 text-white ring-1 ring-white/20'
            : 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          aria-hidden="true"
        >
          {/* Subtle server log-line bars */}
          <path
            d="M4 6h5M14 6h6M4 18h6M15 18h5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            className="opacity-35"
          />
          {/* Live pulse / ECG waveform */}
          <path
            d="M3 12h4l2.2-5 3.2 10 2.3-5H19.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Live monitor accent dot */}
          <circle cx="20.4" cy="12" r="1.45" fill="#2563EB" />
        </svg>
      </span>

      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-['Space_Grotesk','Inter',sans-serif] text-[15px] font-semibold tracking-[-0.02em] ${
              inverted ? 'text-white' : 'text-neutral-950 dark:text-white'
            }`}
          >
            Logpulse
          </span>
          {showTagline && (
            <span className="mt-1 text-[11px] font-normal text-neutral-500 dark:text-neutral-400">
              Smart log analyzer
            </span>
          )}
        </span>
      )}
    </span>
  );
}
