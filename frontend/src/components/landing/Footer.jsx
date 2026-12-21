import { Link } from 'react-router-dom';
import { Logo } from '../common/Logo';
import { GITHUB_URL } from '../../data/landingData';

const FOOTER_COLUMNS = [
  {
    heading: 'Platform',
    links: [
      { label: 'Security Overview', to: '/features/security-overview' },
      { label: 'Live Demo', to: '/features/live-demo' },
      { label: 'Analysis Pipeline', to: '/features/pipeline' },
      { label: 'Open Dashboard', to: '/dashboard' },
    ],
  },
  {
    heading: 'Detection',
    links: [
      { label: 'Threat Alert Engine', to: '/rules/threat-alerts' },
      { label: 'IP Risk Matrix', to: '/rules/ip-risk-matrix' },
      { label: 'Upload Log', to: '/upload' },
      { label: 'REST API & Docs', to: '/rules/api-docs' },
    ],
  },
  {
    heading: 'Architecture',
    links: [
      { label: 'System Overview', to: '/architecture' },
      { label: 'Streaming Reader', to: '/features/pipeline' },
      { label: 'API Reference', to: '/rules/api-docs' },
      { label: 'OpenAPI 3 Spec', href: `${GITHUB_URL}/blob/main/docs/api.md`, external: true },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'Documentation', to: '/docs' },
      { label: 'GitHub Repo', href: GITHUB_URL, external: true },
      { label: 'Log Formats', href: `${GITHUB_URL}/blob/main/docs/log-formats.md`, external: true },
      { label: 'Deployment Guide', href: `${GITHUB_URL}/blob/main/docs/deployment.md`, external: true },
    ],
  },
];

export function Footer({ showCta = false }) {
  return (
    <div className="bg-white dark:bg-neutral-950">
      {showCta && (
        <section className="py-24 sm:py-28">
          <div className="mx-auto max-w-[1320px] px-4 text-center sm:px-6 lg:px-8">
            <h2 className="font-['Space_Grotesk','Inter',sans-serif] text-4xl font-medium tracking-tight text-neutral-950 sm:text-5xl md:text-[3.5rem] dark:text-white">
              Analyze your first server log today.
            </h2>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/upload"
                className="rounded-full bg-neutral-950 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
              >
                Upload log
              </Link>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-neutral-200 bg-white px-6 py-2.5 text-sm font-medium text-neutral-900 transition-colors hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:hover:bg-neutral-900"
              >
                View on GitHub
              </a>
            </div>
          </div>
        </section>
      )}

      {/* 5-Column Minimal Hairline Footer */}
      <footer className="border-t border-neutral-200 pb-12 pt-16 dark:border-neutral-800">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-10 md:grid-cols-5">
            <div className="col-span-2 md:col-span-1">
              <Link to="/" className="inline-flex items-center transition-opacity hover:opacity-85">
                <Logo showTagline />
              </Link>
              <p className="mt-3 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                Smart log analyzer for catching errors and threats fast.
              </p>
            </div>

            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading}>
                <div className="text-xs font-semibold text-neutral-950 dark:text-white">
                  {col.heading}
                </div>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm text-neutral-500 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          to={link.to}
                          className="text-sm text-neutral-500 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-neutral-100 pt-6 text-xs text-neutral-400 sm:flex-row sm:items-center dark:border-neutral-900 dark:text-neutral-500">
            <span>© 2026 Logpulse · Smart Log Analyzer. Open-source under Apache 2.0.</span>
            <span className="font-mono">POST /api/logs/analyze · GET /api/logs/sample</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
