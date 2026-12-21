import { Link, useNavigate } from 'react-router-dom';
import { Download, ArrowUpRight, Terminal, FileText } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';
import { Reveal } from '../components/common/Reveal';
import { SAMPLE_LOGS } from '../data/sampleLogs';
import { useAnalyzer } from '../context/AnalyzerContext';

const SECTIONS = [
  { id: 'quick-start', label: 'Quick Start' },
  { id: 'log-formats', label: 'Log Formats' },
  { id: 'rest-api', label: 'REST API Endpoints' },
  { id: 'sample-files', label: 'Sample .log Files' },
];

const API_ROWS = [
  { method: 'POST', path: '/api/logs/analyze', desc: 'Upload a .log, .txt, or .out file (max 10 MB) for full analysis.' },
  { method: 'GET', path: '/api/logs/sample', desc: 'Run analysis against the built-in demonstration server log.' },
  { method: 'GET', path: '/api/logs/history', desc: 'Retrieve the 10 most recent analysis summaries from PostgreSQL.' },
  { method: 'GET', path: '/api/logs/history/{id}', desc: 'Fetch complete detailed report and IP recommendations by ID.' },
];

export function DocsPage() {
  const navigate = useNavigate();
  const { loadSample } = useAnalyzer();

  const handleLoad = async (sample) => {
    await loadSample(sample);
    navigate('/dashboard');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Documentation"
        title="Logpulse Docs"
        description="Everything you need to run the Spring Boot analyzer locally, inspect supported log formats, call REST endpoints, and test with realistic sample files."
        actions={
          <>
            <Link
              to="/rules/api-docs"
              className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:hover:bg-neutral-900"
            >
              API Reference
            </Link>
            <Link
              to="/upload"
              className="rounded-full bg-neutral-950 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              Upload log
            </Link>
          </>
        }
      />

      <div className="mx-auto max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Sticky Sidebar */}
          <aside className="lg:col-span-3">
            <nav className="sticky top-24 space-y-1 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-neutral-800 dark:bg-neutral-900/40">
              <div className="px-2.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                On this page
              </div>
              {SECTIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="block rounded-full px-2.5 py-1.5 text-sm text-neutral-600 transition-colors hover:bg-white hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                >
                  {s.label}
                </a>
              ))}
            </nav>
          </aside>

          {/* Right Content */}
          <div className="space-y-14 lg:col-span-9">
            {/* Quick Start */}
            <section id="quick-start" className="scroll-mt-24">
              <h2 className="font-['Space_Grotesk','Inter',sans-serif] text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">
                Quick Start
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                Run the Spring Boot 3.4 backend and the React + Vite frontend side by side. When the backend is unreachable, the UI automatically falls back to the built-in client-side parser for instant exploration.
              </p>
              <div className="mt-5 overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 p-5 font-mono text-xs leading-6 text-neutral-200">
                <div className="mb-2 flex items-center gap-2 text-neutral-400">
                  <Terminal className="h-3.5 w-3.5 text-blue-400" />
                  <span>Local development</span>
                </div>
                <pre className="overflow-x-auto whitespace-pre">{`# 1. Start Spring Boot backend (port 8080)
cd backend
./mvnw spring-boot:run

# 2. Start Vite frontend (port 5173)
cd frontend
npm install && npm run dev`}</pre>
              </div>
            </section>

            {/* Log Formats */}
            <Reveal>
            <section id="log-formats" className="scroll-mt-24 border-t border-neutral-200 pt-12 dark:border-neutral-800">
              <h2 className="font-['Space_Grotesk','Inter',sans-serif] text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">
                Supported Log Formats
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                Accepted extensions: <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs dark:bg-neutral-800">.log</code>,{' '}
                <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs dark:bg-neutral-800">.txt</code>, and{' '}
                <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs dark:bg-neutral-800">.out</code> (UTF-8, max 10 MB).
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                {[
                  {
                    name: 'Spring Boot / SLF4J',
                    example: '2026-12-21 12:42:01.007 WARN [auth-service] POST /api/auth/login status=401',
                    note: 'Detects INFO/WARN/ERROR severities, auth bursts, and service tags.',
                  },
                  {
                    name: 'Nginx Combined',
                    example: '192.0.2.178 - - [21/Dec/2026:09:14:02] "POST /api/orders/checkout" 502 559',
                    note: 'Tracks 5xx spikes, 401/403/404 probes, and automated scanner paths.',
                  },
                  {
                    name: 'Mixed Java Microservices',
                    example: 'java.lang.NullPointerException: Cannot invoke "Address.getPostalCode()"',
                    note: 'Parses exceptions, short stack traces, and HikariPool warnings.',
                  },
                ].map((fmt) => (
                  <div
                    key={fmt.name}
                    className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-5 dark:border-neutral-800 dark:bg-neutral-900/40"
                  >
                    <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
                      {fmt.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                      {fmt.note}
                    </p>
                    <div className="mt-3 overflow-x-auto rounded-xl border border-neutral-200 bg-white p-2.5 font-mono text-[10px] leading-relaxed text-neutral-700 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300">
                      {fmt.example}
                    </div>
                  </div>
                ))}
              </div>
            </section>
            </Reveal>

            {/* REST API Endpoints */}
            <Reveal>
            <section id="rest-api" className="scroll-mt-24 border-t border-neutral-200 pt-12 dark:border-neutral-800">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-['Space_Grotesk','Inter',sans-serif] text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">
                  REST API Endpoints
                </h2>
                <Link
                  to="/rules/api-docs"
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  Open interactive reference
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="mt-5 overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-medium text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
                    <tr>
                      <th className="px-4 py-3">Method</th>
                      <th className="px-4 py-3">Endpoint</th>
                      <th className="px-4 py-3">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 bg-white dark:divide-neutral-800 dark:bg-neutral-950">
                    {API_ROWS.map((row) => (
                      <tr key={row.path}>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                              row.method === 'POST'
                                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
                                : 'bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300'
                            }`}
                          >
                            {row.method}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono font-medium text-neutral-950 dark:text-white">
                          {row.path}
                        </td>
                        <td className="px-4 py-3 text-neutral-600 dark:text-neutral-400">
                          {row.desc}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
            </Reveal>

            {/* Sample Files */}
            <Reveal>
            <section id="sample-files" className="scroll-mt-24 border-t border-neutral-200 pt-12 dark:border-neutral-800">
              <h2 className="font-['Space_Grotesk','Inter',sans-serif] text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">
                Sample .log Files
              </h2>
              <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                Download or load any of the three RFC 5737 documentation-safe sample datasets stored in{' '}
                <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs dark:bg-neutral-800">
                  public/samples/
                </code>.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                {SAMPLE_LOGS.map((sample) => (
                  <div
                    key={sample.id}
                    className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5 transition-colors duration-150 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900/40 dark:hover:border-neutral-700"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        <span className="rounded-full bg-neutral-100 px-2 py-0.5 font-mono text-[10px] tabular-nums text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                          {sample.lineCount} lines
                        </span>
                      </div>
                      <h3 className="mt-3 text-sm font-semibold text-neutral-950 dark:text-white">
                        {sample.title}
                      </h3>
                      <div className="mt-0.5 font-mono text-[11px] text-neutral-400">
                        {sample.filename}
                      </div>
                      <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">
                        {sample.summary}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleLoad(sample)}
                        className="flex-1 rounded-full bg-neutral-950 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
                      >
                        Load
                      </button>
                      <a
                        href={sample.path}
                        download={sample.filename}
                        className="inline-flex items-center gap-1 rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                      >
                        <Download className="h-3 w-3" />
                        .log
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>
            </Reveal>
          </div>
        </div>
      </div>
    </div>
  );
}
