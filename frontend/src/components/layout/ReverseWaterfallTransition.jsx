import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

const COLUMNS = [0, 1, 2, 3, 4, 5];
// Smooth left-to-right cascade (40ms per column)
const STAGGER_DELAYS = [
  'delay-0',
  'delay-[40ms]',
  'delay-[80ms]',
  'delay-[120ms]',
  'delay-[160ms]',
  'delay-[200ms]',
];

export function ReverseWaterfallTransition() {
  const { pathname } = useLocation();
  const prevPathRef = useRef(pathname);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'prep' | 'cover' | 'reveal'
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    setRunId((id) => id + 1);
    setPhase('prep');

    let raf1 = 0;
    let raf2 = 0;
    let revealTimer = 0;
    let idleTimer = 0;

    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setPhase('cover');
      });
    });

    // Smooth downward glide
    revealTimer = window.setTimeout(() => {
      setPhase('reveal');
    }, 300);

    idleTimer = window.setTimeout(() => {
      setPhase('idle');
    }, 880);

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      window.clearTimeout(revealTimer);
      window.clearTimeout(idleTimer);
    };
  }, [pathname]);

  if (phase === 'idle') return null;

  return (
    <div
      key={runId}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 top-16 z-40 grid grid-cols-6 overflow-hidden motion-reduce:hidden"
    >
      {COLUMNS.map((colIdx) => {
        const positionClass =
          phase === 'prep'
            ? '-translate-y-full'
            : phase === 'cover'
              ? 'translate-y-0 transition-transform duration-[280ms] ease-[cubic-bezier(0.16,1,0.3,1)]'
              : 'translate-y-full transition-transform duration-[340ms] ease-[cubic-bezier(0.16,1,0.3,1)]';

        return (
          <div
            key={colIdx}
            className={`h-full w-full border-b border-r border-b-neutral-300/60 border-r-neutral-200/60 bg-neutral-50/95 backdrop-blur-[2px] will-change-transform last:border-r-0 dark:border-b-white/15 dark:border-r-neutral-800/60 dark:bg-neutral-950/95 ${STAGGER_DELAYS[colIdx]} ${positionClass}`}
          />
        );
      })}
    </div>
  );
}
