import { useState, useEffect } from 'react';
import { Terminal, Braces, Copy, Check, Download, Loader2 } from 'lucide-react';
import { SAMPLE_LOGS } from '../../data/sampleLogs';
import { analyzeSampleByMeta } from '../../utils/logParserClient';

export function DemoSpotlight({ activeSampleId, onSelectSampleId, onOpenSampleReport }) {
  const [view, setView] = useState('raw');
  const [copied, setCopied] = useState(false);
  const [rawText, setRawText] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const selectedMeta =
    SAMPLE_LOGS.find((s) => s.id === activeSampleId) || SAMPLE_LOGS[0];

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    analyzeSampleByMeta(selectedMeta)
      .then(({ text, report: parsed }) => {
        if (!cancelled) {
          setRawText(text);
          setReport(parsed);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err?.message || 'Unable to load sample log.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedMeta]);

  const lines = rawText ? rawText.split(/\r?\n/).filter((l) => l.length > 0) : [];
  const jsonOutput = report
    ? JSON.stringify(
        {
          success: true,
          status: 200,
          data: {
            fileName: report.fileName,
            format: report.format,
            totalLogs: report.totalLogs,
            infoCount: report.infoCount,
            warnCount: report.warnCount,
            errorCount: report.errorCount,
            failedLogins: report.failedLogins,
            suspiciousIpCount: report.suspiciousIpCount,
            overallStatus: report.overallStatus,
            ipActivities: report.ipActivities,
          },
        },
        null,
        2
      )
    : '';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(view === 'raw' ? rawText : jsonOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section id="demo" className="bg-white py-20 sm:py-28 dark:bg-neutral-950">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              Live Demo
            </div>
            <h2 className="mt-2 font-['Space_Grotesk','Inter',sans-serif] text-3xl font-medium leading-[1.08] tracking-tight text-neutral-950 sm:text-4xl lg:text-5xl dark:text-white">
              Built for developers who want visibility into their backend, not blind spots.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenSampleReport(selectedMeta)}
            className="inline-flex w-fit shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-sm font-medium text-neutral-900 transition-colors hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:hover:bg-neutral-900"
          >
            View sample report
          </button>
        </div>

        {/* 1-Click Load Sample Log bar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              Load Sample Log:
            </span>
            {SAMPLE_LOGS.map((sample) => {
              const active = sample.id === selectedMeta.id;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onSelectSampleId(sample.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800'
                  }`}
                >
                  <span>{sample.shortLabel}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                      active
                        ? 'bg-white/20 text-white dark:bg-neutral-950/15 dark:text-neutral-950'
                        : 'bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400'
                    }`}
                  >
                    {sample.highlightTag}
                  </span>
                </button>
              );
            })}
          </div>

          <a
            href={selectedMeta.path}
            download={selectedMeta.filename}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            <Download className="h-3.5 w-3.5" />
            Download {selectedMeta.filename}
          </a>
        </div>

        {/* Wide rounded-3xl dark terminal preview frame */}
        <div className="mt-4 overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-950 text-neutral-100">
          {/* Top toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800 px-5 py-4 sm:px-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-neutral-950">
                {selectedMeta.filename}
              </span>
              {report && (
                <span className="text-xs text-neutral-400 tabular-nums">
                  {report.totalLogs} lines · {report.errorCount} errors · {report.warnCount} warnings
                  {report.failedLogins > 0 ? ` · ${report.failedLogins} failed logins` : ''}
                  {report.suspiciousIpCount > 0 ? ` · ${report.suspiciousIpCount} flagged IPs` : ''}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-full border border-neutral-800 bg-neutral-900 p-0.5">
                <button
                  type="button"
                  onClick={() => setView('raw')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    view === 'raw'
                      ? 'bg-neutral-800 text-white'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  <Terminal className="h-3 w-3" />
                  Raw .log
                </button>
                <button
                  type="button"
                  onClick={() => setView('json')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    view === 'json'
                      ? 'bg-neutral-800 text-white'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  <Braces className="h-3 w-3" />
                  Parsed JSON
                </button>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy snippet"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-800 bg-neutral-900 text-neutral-400 transition-colors hover:border-neutral-700 hover:text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {/* Code / Log content area */}
          <div className="max-h-[420px] overflow-auto bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.08),transparent_55%)] p-5 font-mono text-xs leading-6 sm:p-6">
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-16 text-neutral-400">
                <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
                <span>Loading {selectedMeta.filename}...</span>
              </div>
            ) : error ? (
              <div className="py-12 text-center text-rose-400">{error}</div>
            ) : view === 'raw' ? (
              <div className="space-y-0.5">
                {lines.map((line, i) => {
                  const isError = /\bERROR\b|"\s+50\d\s+/.test(line);
                  const isFailed = /Failed password|status=401/.test(line);
                  const isWarn = /\bWARN\b|"\s+40[134]\s+/.test(line);
                  return (
                    <div
                      key={`${i}-${line.slice(0, 20)}`}
                      className={`flex gap-4 rounded px-2 py-0.5 ${
                        isError
                          ? 'bg-rose-500/10 text-rose-200'
                          : isFailed
                            ? 'bg-amber-500/10 text-amber-100'
                            : isWarn
                              ? 'bg-sky-500/10 text-sky-200'
                              : 'text-neutral-300'
                      }`}
                    >
                      <span className="w-7 shrink-0 select-none text-right text-neutral-600 tabular-nums">
                        {i + 1}
                      </span>
                      <span className="whitespace-pre-wrap break-all">{line}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <pre className="whitespace-pre-wrap break-words text-sky-100/90">{jsonOutput}</pre>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
