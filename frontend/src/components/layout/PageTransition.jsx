import { useEffect, useState } from 'react';

const ITEM_DELAYS = [
  'delay-0',
  'delay-[60ms]',
  'delay-[120ms]',
  'delay-[180ms]',
  'delay-[240ms]',
  'delay-[300ms]',
];

export function PageTransition({ children }) {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    const timer = window.setTimeout(() => {
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setEntered(true);
        });
      });
    }, 180);

    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, []);

  return (
    <div
      className={`transform transition-[opacity,transform,filter] duration-[550ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[opacity,transform,filter] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:blur-0 motion-reduce:transition-none ${
        entered
          ? 'translate-y-0 opacity-100 blur-0'
          : '-translate-y-3 opacity-0 blur-[2px]'
      }`}
    >
      {children}
    </div>
  );
}

export function WaterfallItem({ index = 0, children, className = '' }) {
  const [shown, setShown] = useState(() => {
    if (typeof window === 'undefined') return true;
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  });

  useEffect(() => {
    if (shown) return;
    const raf1 = requestAnimationFrame(() => {
      requestAnimationFrame(() => setShown(true));
    });
    return () => cancelAnimationFrame(raf1);
  }, [shown]);

  const capped = Math.min(Math.max(index, 0), ITEM_DELAYS.length - 1);

  return (
    <div
      data-waterfall-item=""
      className={`transform transition-[opacity,transform] duration-[550ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${ITEM_DELAYS[capped]} ${
        shown ? 'translate-y-0 opacity-100' : '-translate-y-3 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}
