import { Link } from 'react-router-dom';
import { Server, Database, Layers, ArrowRight, Cpu } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';
import { Reveal } from '../components/common/Reveal';
import { ArchitectureGrid } from '../components/landing/ArchitectureGrid';
import { IntegrationsStrip } from '../components/landing/IntegrationsStrip';

const LAYERS = [
  { pkg: 'controller/', role: 'LogAnalyzerController — REST endpoints & OpenAPI 3 annotations.' },
  { pkg: 'service/impl/', role: 'StandardLogParserServiceImpl (BufferedReader streaming) & IpRiskEvaluatorServiceImpl.' },
  { pkg: 'repository/', role: 'LogReportRepository — Spring Data JPA interface backed by PostgreSQL.' },
  { pkg: 'model/ (entity)', role: 'LogReport entity & LogAnalysisResult domain objects.' },
  { pkg: 'dto/', role: 'Typed ApiResponse<T> envelope, IpActivityDto, and summary DTOs.' },
  { pkg: 'validation/ & util/', role: 'LogFileValidator (10 MB / extension guard) & IpUtils IPv4 regex extractor.' },
];

export function ArchitecturePage() {
  return (
    <div>
      <PageHeader
        eyebrow="Architecture"
        title="Decoupled Spring Boot engine & editorial React UI."
        description="Built for predictable streaming throughput, clean backend layering, PostgreSQL persistence, and fast static delivery on Vercel."
        actions={
          <Link
            to="/docs"
            className="rounded-full bg-neutral-950 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          >
            Read docs
          </Link>
        }
      />

      {/* System flow strip */}
      <section className="border-b border-neutral-200 bg-neutral-50/60 py-14 dark:border-neutral-800 dark:bg-neutral-900/30">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-7">
            {[
              { icon: Layers, title: 'React + Vite UI', sub: 'Tailwind CSS · Vercel' },
              { icon: Server, title: 'Spring Boot API', sub: 'Java 17 · Render Docker' },
              { icon: Cpu, title: 'BufferedReader', sub: 'Single-pass UTF-8 stream' },
              { icon: Database, title: 'PostgreSQL', sub: 'Supabase audit storage' },
            ].map((node, i) => {
              const Icon = node.icon;
              return (
                <div key={node.title} className="contents">
                  <div className="rounded-2xl border border-neutral-200 bg-white p-5 text-center md:col-span-1 dark:border-neutral-800 dark:bg-neutral-950">
                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="mt-3 text-sm font-semibold text-neutral-950 dark:text-white">
                      {node.title}
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] text-neutral-500">
                      {node.sub}
                    </div>
                  </div>
                  {i < 3 && (
                    <div className="hidden justify-center md:flex">
                      <ArrowRight className="h-4 w-4 text-neutral-400" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Layered backend modules */}
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {LAYERS.map((layer) => (
              <div
                key={layer.pkg}
                className="rounded-2xl border border-neutral-200 bg-white p-5 transition-colors duration-150 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-neutral-700"
              >
                <div className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                  com.sohel.loganalyzer.{layer.pkg}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {layer.role}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Reveal>
        <ArchitectureGrid />
      </Reveal>
      <Reveal>
        <IntegrationsStrip />
      </Reveal>
    </div>
  );
}
