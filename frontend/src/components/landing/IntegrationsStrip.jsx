import {
  Coffee,
  Leaf,
  Atom,
  Wind,
  Database,
  Container,
  Terminal,
  GitBranch,
  Send,
} from 'lucide-react';
import { GITHUB_URL } from '../../data/landingData';

const HIGHLIGHTS = [
  {
    quote:
      '“Streaming InputStream reads with BufferedReader eliminate temporary disk writes and keep heap usage flat even when analyzing multi-megabyte server logs.”',
    title: 'Zero-disk ingestion',
    meta: 'StandardLogParserServiceImpl · UTF-8 stream',
  },
  {
    quote:
      '“Deterministic attempt thresholds (>5, >10, >15 failed logins) make every alert explainable, testable in JUnit 5, and easy to map directly to firewall rules.”',
    title: 'Auditable threat scoring',
    meta: 'IpRiskEvaluatorServiceImpl · 4 risk tiers',
  },
  {
    quote:
      '“A decoupled REST API wrapped in ApiResponse<T> envelopes pairs cleanly with Supabase PostgreSQL, OpenAPI 3 documentation, and lightweight static hosting.”',
    title: 'Production-ready layering',
    meta: 'Spring Boot 3.4 · Render + Vercel ready',
  },
];

const STACK_ROW_1 = [
  { name: 'Java', icon: Coffee, color: 'text-orange-600 dark:text-orange-400' },
  { name: 'Spring Boot', icon: Leaf, color: 'text-emerald-600 dark:text-emerald-400' },
  { name: 'React', icon: Atom, color: 'text-sky-500 dark:text-sky-400' },
  { name: 'Tailwind CSS', icon: Wind, color: 'text-cyan-600 dark:text-cyan-400' },
  { name: 'PostgreSQL', icon: Database, color: 'text-blue-700 dark:text-blue-400' },
];

const STACK_ROW_2 = [
  { name: 'Docker', icon: Container, color: 'text-sky-600 dark:text-sky-400' },
  { name: 'Linux', icon: Terminal, color: 'text-neutral-800 dark:text-neutral-200' },
  { name: 'GitHub', icon: GitBranch, color: 'text-neutral-900 dark:text-neutral-100' },
  { name: 'Postman', icon: Send, color: 'text-orange-500 dark:text-orange-400' },
];

export function IntegrationsStrip() {
  return (
    <section className="bg-white py-16 sm:py-24 dark:bg-neutral-950">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* 3-Column Editorial Callouts (no heavy borders) */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-12">
          {HIGHLIGHTS.map((item) => (
            <div key={item.title} className="flex flex-col justify-between">
              <p className="text-[15px] leading-relaxed text-neutral-800 sm:text-base dark:text-neutral-200">
                {item.quote}
              </p>
              <div className="mt-6">
                <div className="text-sm font-semibold text-neutral-950 dark:text-white">
                  {item.title}
                </div>
                <div className="mt-0.5 font-mono text-xs text-neutral-500 dark:text-neutral-400">
                  {item.meta}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* "Works with your stack" split row */}
        <div className="mt-24 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              Integrations
            </div>
            <h2 className="mt-2 font-['Space_Grotesk','Inter',sans-serif] text-3xl font-medium tracking-tight text-neutral-950 sm:text-4xl dark:text-white">
              Works with your stack
            </h2>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center justify-center rounded-full border border-neutral-200 bg-white px-5 py-2 text-sm font-medium text-neutral-900 transition-colors hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:hover:bg-neutral-900"
            >
              View GitHub repo
            </a>
          </div>

          <div className="lg:col-span-7">
            <div className="space-y-3 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] sm:[mask-image:none]">
              {/* Row 1 */}
              <div className="flex flex-wrap justify-start gap-3 lg:justify-end">
                {STACK_ROW_1.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <div
                      key={tool.name}
                      title={tool.name}
                      className="flex h-16 w-20 flex-col items-center justify-center gap-1 rounded-2xl border border-neutral-200 bg-white transition-colors hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700"
                    >
                      <Icon className={`h-5 w-5 ${tool.color}`} strokeWidth={1.75} />
                      <span className="text-[10px] font-medium text-neutral-500 dark:text-neutral-400">
                        {tool.name}
                      </span>
                    </div>
                  );
                })}
              </div>
              {/* Row 2 (offset like screenshot) */}
              <div className="flex flex-wrap justify-start gap-3 sm:pl-10 lg:justify-end lg:pr-8">
                {STACK_ROW_2.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <div
                      key={tool.name}
                      title={tool.name}
                      className="flex h-16 w-20 flex-col items-center justify-center gap-1 rounded-2xl border border-neutral-200 bg-white transition-colors hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700"
                    >
                      <Icon className={`h-5 w-5 ${tool.color}`} strokeWidth={1.75} />
                      <span className="text-[10px] font-medium text-neutral-500 dark:text-neutral-400">
                        {tool.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
