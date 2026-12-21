import { Sun, Moon, Monitor } from 'lucide-react';

const OPTIONS = [
  { mode: 'light', label: 'Light mode', icon: Sun },
  { mode: 'dark', label: 'Dark mode', icon: Moon },
  { mode: 'system', label: 'System theme', icon: Monitor },
];

const SLIDE_CLASSES = {
  light: 'translate-x-0',
  dark: 'translate-x-7',
  system: 'translate-x-14',
};

export function ThemeToggle({ theme, onChange, className = '' }) {
  const slideClass = SLIDE_CLASSES[theme] || SLIDE_CLASSES.system;

  return (
    <div
      role="group"
      aria-label="Theme mode"
      className={`relative inline-flex shrink-0 items-center rounded-xl border border-neutral-200 bg-neutral-100 p-1 dark:border-neutral-800 dark:bg-neutral-900 ${className}`}
    >
      {/* Smooth sliding active indicator */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-1 top-1 h-7 w-7 rounded-lg bg-white shadow-sm transition-transform duration-200 ease-out motion-reduce:transition-none dark:bg-neutral-800 ${slideClass}`}
      />

      {OPTIONS.map(({ mode, label, icon: Icon }) => {
        const active = theme === mode;
        return (
          <button
            key={mode}
            type="button"
            onClick={() => onChange(mode)}
            title={label}
            aria-label={label}
            aria-pressed={active}
            className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-lg transition-colors duration-150 motion-reduce:transition-none ${
              active
                ? 'text-neutral-950 dark:text-white'
                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100'
            }`}
          >
            <Icon className="h-4 w-4" strokeWidth={1.85} />
          </button>
        );
      })}
    </div>
  );
}
