import { useEffect, useRef, useState } from 'react';

const DELAY_CLASSES = {
  0: 'delay-0',
  75: 'delay-75',
  150: 'delay-150',
  200: 'delay-200',
  300: 'delay-300',
};

export function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    return !('IntersectionObserver' in window);
  });

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            requestAnimationFrame(() => setVisible(true));
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -60px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  const delayClass = DELAY_CLASSES[delay] || 'delay-0';

  return (
    <div
      ref={ref}
      className={`transform transition-[opacity,transform,filter] duration-[950ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[opacity,transform,filter] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:blur-0 motion-reduce:transition-none ${delayClass} ${
        visible
          ? 'translate-y-0 opacity-100 blur-0'
          : 'translate-y-6 opacity-0 blur-[2px]'
      } ${className}`}
    >
      {children}
    </div>
  );
}
