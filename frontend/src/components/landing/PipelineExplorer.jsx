import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Code2, CornerDownRight, ShieldCheck, Terminal } from 'lucide-react';
import { PIPELINE_GROUPS } from '../../data/landingData';
import { loadSampleLog, SAMPLE_LOGS } from '../../data/sampleLogs';

export function PipelineExplorer() {
  const allItems = PIPELINE_GROUPS.flatMap((group) =>
    group.items.map((item) => ({ ...item, category: group.category }))
  );
  const [activeId, setActiveId] = useState('failed-logins');
  const [excerptLines, setExcerptLines] = useState([]);
  const activeItem = allItems.find((item) => item.id === activeId) || allItems[0];

  useEffect(() => {
    let cancelled = false;
    const authSample = SAMPLE_LOGS[0];
    loadSampleLog(authSample.path)
      .then((text) => {
        if (cancelled) return;
        const all = text.split(/\r?\n/).filter(Boolean);
        // Pull authentic startup + brute-force burst excerpt lines
        const burst = all.filter((l) => l.includes('203.0.113.42')).slice(0, 3);
        const probes = all.filter((l) => l.includes('198.51.100.17')).slice(0, 2);
        const ok = all.filter((l) => l.includes('status=200') && l.includes('auth-service')).slice(0, 1);
        setExcerptLines([...ok, ...probes, ...burst]);
      })
      .catch(() => {
        if (!cancelled) setExcerptLines([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const leftColGroups = PIPELINE_GROUPS.slice(0, 2);
  const rightColGroups = PIPELINE_GROUPS.slice(2, 4);
  const showExcerpt =
    (activeItem.category === 'Ingest' || activeItem.category === 'Detect') &&
    excerptLines.length > 0;

  return (
    <section id="pipeline" className="bg-white py-20 sm:py-28 dark:bg-neutral-950">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              The pipeline
            </div>
            <h2 className="mt-2 font-['Space_Grotesk','Inter',sans-serif] text-3xl font-medium leading-[1.08] tracking-tight text-neutral-950 sm:text-4xl lg:text-5xl dark:text-white">
              The complete log analysis engine for backend reliability.
            </h2>
          </div>
          <Link
            to="/architecture"
            className="inline-flex w-fit shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-sm font-medium text-neutral-900 transition-colors hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:hover:bg-neutral-900"
          >
            Explore architecture
          </Link>
        </div>

        {/* Split 2-Column Interactive Card Layout */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Panel (~35% -> 4/12) */}
          <div className="rounded-3xl border border-neutral-200 bg-white p-6 lg:col-span-4 dark:border-neutral-800 dark:bg-neutral-900/40">
            <div className="grid grid-cols-2 gap-x-4 gap-y-7">
              <div className="space-y-7">
                {leftColGroups.map((group) => (
                  <div key={group.category}>
                    <div className="mb-2.5 px-2.5 text-xs font-semibold text-neutral-950 dark:text-white">
                      {group.category}
                    </div>
                    <div className="space-y-0.5">
                      {group.items.map((item) => {
                        const isActive = item.id === activeId;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveId(item.id)}
                            className={`w-full rounded-full px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                              isActive
                                ? 'bg-neutral-100 font-medium text-neutral-950 dark:bg-neutral-800 dark:text-white'
                                : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800/50 dark:hover:text-neutral-200'
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-7">
                {rightColGroups.map((group) => (
                  <div key={group.category}>
                    <div className="mb-2.5 px-2.5 text-xs font-semibold text-neutral-950 dark:text-white">
                      {group.category}
                    </div>
                    <div className="space-y-0.5">
                      {group.items.map((item) => {
                        const isActive = item.id === activeId;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveId(item.id)}
                            className={`w-full rounded-full px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                              isActive
                                ? 'bg-neutral-100 font-medium text-neutral-950 dark:bg-neutral-800 dark:text-white'
                                : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800/50 dark:hover:text-neutral-200'
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel (~65% -> 8/12) */}
          <div className="flex flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white lg:col-span-8 dark:border-neutral-800 dark:bg-neutral-900/40">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-100 p-6 sm:p-8 dark:border-neutral-800">
              <div className="max-w-lg">
                <div className="text-xs font-medium text-neutral-400">{activeItem.category}</div>
                <h3 className="mt-1 font-['Space_Grotesk','Inter',sans-serif] text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                  {activeItem.label}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {activeItem.description}
                </p>
              </div>
              <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 font-mono text-[11px] font-medium text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                <span>{activeItem.endpoint}</span>
                <span className="rounded bg-neutral-200/80 px-1.5 py-0.5 text-[10px] text-neutral-600 dark:bg-neutral-700 dark:text-neutral-300">
                  {activeItem.badge}
                </span>
              </div>
            </div>

            <div className="flex-1 space-y-4 bg-neutral-50/80 p-5 sm:p-8 dark:bg-neutral-950/60">
              <div className="mx-auto max-w-2xl rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-7 dark:border-neutral-800 dark:bg-neutral-900">
                <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-4 dark:border-neutral-800">
                  <BookOpen className="h-4 w-4 text-neutral-500 dark:text-neutral-400" />
                  <span className="text-sm font-semibold text-neutral-950 dark:text-white">
                    {activeItem.cardTitle}
                  </span>
                </div>

                <ol className="mt-5 divide-y divide-neutral-100 dark:divide-neutral-800/80">
                  {activeItem.steps.map((step, i) => (
                    <li key={step.num} className="flex items-start gap-3.5 py-3.5 first:pt-1 last:pb-1">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neutral-100 font-mono text-xs font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                        {step.num}
                      </span>
                      <div className="min-w-0 flex-1 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                        <span>{step.text}</span>{' '}
                        <span className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[11px] font-medium text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100">
                          {i === 3 ? (
                            <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Code2 className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                          )}
                          {step.chip}
                        </span>
                        {step.detail && (
                          <div className="mt-1.5 flex items-start gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                            <CornerDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neutral-400" />
                            <span>{step.detail}</span>
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Real excerpt from public/samples/spring-boot-auth-attack.log for Ingest / Detect */}
              {showExcerpt && (
                <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 text-neutral-200">
                  <div className="flex items-center justify-between border-b border-neutral-800 px-4 py-2 font-mono text-[10px] text-neutral-400">
                    <span className="flex items-center gap-1.5">
                      <Terminal className="h-3 w-3 text-blue-400" />
                      Excerpt · {SAMPLE_LOGS[0].filename}
                    </span>
                    <span className="text-emerald-400">Live sample</span>
                  </div>
                  <div className="overflow-x-auto p-3.5 font-mono text-[11px] leading-5">
                    {excerptLines.map((line, i) => (
                      <div
                        key={`${i}-${line.slice(0, 18)}`}
                        className={`whitespace-pre ${
                          line.includes('ERROR')
                            ? 'text-rose-300'
                            : line.includes('WARN')
                              ? 'text-amber-200'
                              : 'text-neutral-300'
                        }`}
                      >
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
