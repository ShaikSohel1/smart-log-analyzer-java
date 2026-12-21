import {
  Coffee,
  Leaf,
  Globe,
  Server,
  Database,
  Container,
  Shield,
  Braces,
  Radio,
  FileCode2,
  FileText,
  Webhook,
} from 'lucide-react';
import { ECOSYSTEM_ITEMS } from '../../data/landingData';

const ICON_MAP = {
  Java: Coffee,
  'Spring Boot': Leaf,
  Nginx: Globe,
  Apache: Server,
  PostgreSQL: Database,
  Docker: Container,
  'Linux Auth': Shield,
  'JSON Logs': Braces,
  Syslog: Radio,
  SLF4J: FileCode2,
  Logback: FileText,
  'REST API': Webhook,
};

const HIGHLIGHTS = ['Spring Boot', 'Regex Parser', 'Streaming I/O'];

export function EcosystemGrid() {
  return (
    <section className="bg-white py-16 sm:py-20 dark:bg-neutral-950">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Clean Header Row */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <h2 className="text-base font-medium tracking-tight text-neutral-900 sm:text-lg dark:text-neutral-100">
            Built to parse real-world server &amp; application logs
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            {HIGHLIGHTS.map((item) => (
              <span
                key={item}
                className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* 2 × 6 Hairline Cell Grid */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-200 dark:border-neutral-800 dark:bg-neutral-800">
          <div className="grid grid-cols-2 gap-px sm:grid-cols-3 md:grid-cols-6">
            {ECOSYSTEM_ITEMS.map((item) => {
              const Icon = ICON_MAP[item.name] || Server;
              return (
                <div
                  key={item.name}
                  className="group flex h-24 flex-col items-center justify-center gap-1.5 bg-white px-3 text-neutral-400 transition-colors hover:bg-neutral-50 hover:text-neutral-950 dark:bg-neutral-950 dark:text-neutral-500 dark:hover:bg-neutral-900 dark:hover:text-white"
                >
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 shrink-0 transition-colors" strokeWidth={1.75} />
                    <span className="text-sm font-semibold tracking-tight">{item.name}</span>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-400/80 group-hover:text-neutral-500 dark:text-neutral-600 dark:group-hover:text-neutral-400">
                    {item.tag}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
