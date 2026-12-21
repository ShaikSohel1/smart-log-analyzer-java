import { Link } from 'react-router-dom';
import {
  Activity,
  KeyRound,
  ShieldAlert,
  Server,
  SunMoon,
  BarChart3,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Activity,
    title: 'Line-by-Line Streaming',
    desc: 'Handles large .log files safely without loading entire files into RAM.',
  },
  {
    icon: KeyRound,
    title: 'Failed Login Detection',
    desc: 'Automatically groups repeated auth failures within configurable time windows.',
  },
  {
    icon: ShieldAlert,
    title: 'Suspicious IP Scoring',
    desc: 'Ranks repeat offenders and flags abnormal request bursts.',
  },
  {
    icon: Server,
    title: 'Spring Boot REST API',
    desc: 'Clean layered architecture with controller, service, and parser modules.',
  },
  {
    icon: SunMoon,
    title: 'Dark & Light Native',
    desc: 'Seamless theme switching persisted via localStorage.',
  },
  {
    icon: BarChart3,
    title: 'Structured Insights',
    desc: 'Turns raw unstructured text into chart-ready severity and trend breakdowns.',
  },
];

export function ArchitectureGrid() {
  return (
    <section id="architecture" className="bg-white py-20 sm:py-28 dark:bg-neutral-950">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left column */}
          <div className="lg:col-span-5">
            <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              Architecture
            </div>
            <h2 className="mt-2 font-['Space_Grotesk','Inter',sans-serif] text-3xl font-medium leading-[1.08] tracking-tight text-neutral-950 sm:text-4xl lg:text-[2.6rem] dark:text-white">
              Built for clean backend ops, from the first log line.
            </h2>
            <Link
              to="/docs"
              className="mt-6 inline-flex items-center justify-center rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-sm font-medium text-neutral-900 transition-colors hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:hover:bg-neutral-900"
            >
              Read docs
            </Link>
          </div>

          {/* Right column: 2 × 3 feature grid */}
          <div className="grid grid-cols-1 gap-x-10 gap-y-9 sm:grid-cols-2 lg:col-span-7">
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="mt-0.5 shrink-0 text-neutral-900 dark:text-neutral-100">
                    <Icon className="h-5 w-5" strokeWidth={1.65} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
