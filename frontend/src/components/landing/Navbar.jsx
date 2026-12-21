import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Menu,
  X,
  FileUp,
  Activity,
  ShieldAlert,
  Cpu,
  Terminal,
  BookOpen,
  Layers,
  Download,
  FileText,
  ArrowUpRight,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { ThemeToggle } from './ThemeToggle';
import { GITHUB_URL } from '../../data/landingData';
import { SAMPLE_LOGS } from '../../data/sampleLogs';
import { useAnalyzer } from '../../context/AnalyzerContext';

const DROPDOWNS = {
  features: [
    {
      label: 'Security Overview',
      desc: 'Live KPIs & anomaly curves',
      to: '/features/security-overview',
      icon: Activity,
    },
    {
      label: 'Analysis Pipeline',
      desc: 'Ingest, detect, visualize, secure',
      to: '/features/pipeline',
      icon: Layers,
    },
    {
      label: 'Live Demo',
      desc: 'Inspect parsed .log & JSON output',
      to: '/features/live-demo',
      icon: Terminal,
    },
  ],
  rules: [
    {
      label: 'Threat Alert Engine',
      desc: 'Brute-force & 401 burst rules',
      to: '/rules/threat-alerts',
      icon: ShieldAlert,
    },
    {
      label: 'IP Risk Matrix',
      desc: 'LOW / MEDIUM / HIGH / CRITICAL tiers',
      to: '/rules/ip-risk-matrix',
      icon: Cpu,
    },
    {
      label: 'REST API & Docs',
      desc: 'Swagger / OpenAPI 3 reference',
      to: '/rules/api-docs',
      icon: BookOpen,
    },
  ],
};

export function Navbar({ theme, onThemeChange }) {
  const [openMenu, setOpenMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { loadSample } = useAnalyzer();

  // Auto-close dropdowns & mobile drawer on route change
  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e) {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const isFeaturesActive = pathname.startsWith('/features');
  const isRulesActive = pathname.startsWith('/rules');

  const navPillClass = (active) =>
    `rounded-full px-3 py-1.5 text-sm transition-colors ${
      active
        ? 'bg-neutral-100 font-medium text-neutral-950 dark:bg-neutral-900 dark:text-white'
        : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white'
    }`;

  const handleLoadSample = async (sample) => {
    setOpenMenu(null);
    setMobileOpen(false);
    await loadSample(sample);
    navigate('/dashboard');
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 h-16 w-full border-b border-neutral-200/80 bg-white/85 backdrop-blur-md dark:border-neutral-800/80 dark:bg-neutral-950/85"
    >
      <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Brand mark + wordmark */}
        <Link
          to="/"
          className="flex shrink-0 items-center transition-opacity hover:opacity-85"
        >
          <Logo />
        </Link>

        {/* Center: Concise links */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          <Link to="/docs" className={navPillClass(pathname === '/docs')}>
            Docs
          </Link>

          {/* Features dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'features' ? null : 'features')}
              className={`flex items-center gap-1 ${navPillClass(isFeaturesActive)}`}
            >
              Features
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${openMenu === 'features' ? 'rotate-180' : ''}`}
              />
            </button>
            <div
              aria-hidden={openMenu !== 'features'}
              className={`absolute left-1/2 top-full mt-2 w-72 -translate-x-1/2 origin-top rounded-2xl border border-neutral-200 bg-white p-2 shadow-lg transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none dark:border-neutral-800 dark:bg-neutral-900 ${
                openMenu === 'features'
                  ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
                  : 'pointer-events-none -translate-y-1 scale-95 opacity-0'
              }`}
            >
              {DROPDOWNS.features.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    tabIndex={openMenu === 'features' ? 0 : -1}
                    onClick={() => setOpenMenu(null)}
                    className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150 ${
                      active
                        ? 'bg-neutral-100 dark:bg-neutral-800'
                        : 'hover:bg-neutral-50 dark:hover:bg-neutral-800/80'
                    }`}
                  >
                    <div className="mt-0.5 rounded-lg border border-neutral-200 bg-neutral-50 p-1.5 text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-neutral-950 dark:text-white">
                        {item.label}
                      </div>
                      <div className="text-xs text-neutral-500 dark:text-neutral-400">
                        {item.desc}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Rules dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'rules' ? null : 'rules')}
              className={`flex items-center gap-1 ${navPillClass(isRulesActive)}`}
            >
              Rules
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${openMenu === 'rules' ? 'rotate-180' : ''}`}
              />
            </button>
            <div
              aria-hidden={openMenu !== 'rules'}
              className={`absolute left-1/2 top-full mt-2 w-72 -translate-x-1/2 origin-top rounded-2xl border border-neutral-200 bg-white p-2 shadow-lg transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none dark:border-neutral-800 dark:bg-neutral-900 ${
                openMenu === 'rules'
                  ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
                  : 'pointer-events-none -translate-y-1 scale-95 opacity-0'
              }`}
            >
              {DROPDOWNS.rules.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    tabIndex={openMenu === 'rules' ? 0 : -1}
                    onClick={() => setOpenMenu(null)}
                    className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150 ${
                      active
                        ? 'bg-neutral-100 dark:bg-neutral-800'
                        : 'hover:bg-neutral-50 dark:hover:bg-neutral-800/80'
                    }`}
                  >
                    <div className="mt-0.5 rounded-lg border border-neutral-200 bg-neutral-50 p-1.5 text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-neutral-950 dark:text-white">
                        {item.label}
                      </div>
                      <div className="text-xs text-neutral-500 dark:text-neutral-400">
                        {item.desc}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          <Link to="/architecture" className={navPillClass(pathname === '/architecture')}>
            Architecture
          </Link>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="rounded-full px-3 py-1.5 text-sm text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white"
          >
            GitHub
          </a>
        </nav>

        {/* Right: Sample logs (xl+) + Segmented Theme Toggle + Upload log + Open dashboard */}
        <div className="flex shrink-0 items-center gap-2">
          <div className="relative hidden xl:block">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'samples' ? null : 'samples')}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-neutral-200 bg-neutral-50 px-3.5 py-1.5 text-sm font-medium text-neutral-800 transition-colors hover:border-neutral-300 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <span>Sample logs</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-neutral-500 transition-transform ${openMenu === 'samples' ? 'rotate-180' : ''}`}
              />
            </button>

            <div
              aria-hidden={openMenu !== 'samples'}
              className={`absolute right-0 top-full mt-2 w-[360px] origin-top-right rounded-2xl border border-neutral-200 bg-white p-2.5 shadow-xl transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none dark:border-neutral-800 dark:bg-neutral-900 ${
                openMenu === 'samples'
                  ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
                  : 'pointer-events-none -translate-y-1 scale-95 opacity-0'
              }`}
            >
              <div className="flex items-center justify-between px-2.5 pb-2 pt-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                  Realistic Sample Files
                </span>
                <span className="font-mono text-[10px] text-neutral-400">public/samples/</span>
              </div>

              <div className="space-y-1.5">
                {SAMPLE_LOGS.map((sample) => (
                  <div
                    key={sample.id}
                    className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-3 transition-colors duration-150 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-950/60 dark:hover:border-neutral-700"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <FileText className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                        <span className="truncate font-mono text-xs font-medium text-neutral-950 dark:text-white">
                          {sample.filename}
                        </span>
                      </div>
                      <span className="shrink-0 rounded-full bg-neutral-200/80 px-2 py-0.5 font-mono text-[10px] tabular-nums text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                        {sample.lineCount} lines
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                      {sample.summary}
                    </p>
                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        tabIndex={openMenu === 'samples' ? 0 : -1}
                        onClick={() => handleLoadSample(sample)}
                        className="inline-flex items-center gap-1 rounded-full bg-neutral-950 px-3 py-1 text-[11px] font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                      >
                        Load in Dashboard
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                      <a
                        href={sample.path}
                        download={sample.filename}
                        tabIndex={openMenu === 'samples' ? 0 : -1}
                        onClick={() => setOpenMenu(null)}
                        className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
                      >
                        <Download className="h-3 w-3" />
                        Download .log
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <ThemeToggle theme={theme} onChange={onThemeChange} className="hidden sm:inline-flex" />

          <Link
            to="/upload"
            className={`hidden shrink-0 whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium transition-colors md:inline-flex ${
              pathname === '/upload'
                ? 'border-neutral-950 bg-neutral-100 text-neutral-950 dark:border-neutral-500 dark:bg-neutral-800 dark:text-white'
                : 'border-neutral-200 bg-white text-neutral-900 hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:hover:bg-neutral-900'
            }`}
          >
            Upload log
          </Link>
          <Link
            to="/dashboard"
            className="hidden shrink-0 whitespace-nowrap rounded-full bg-neutral-950 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 sm:inline-flex dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          >
            Open dashboard
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-700 lg:hidden dark:border-neutral-800 dark:text-neutral-300"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="max-h-[calc(100vh-4rem)] overflow-y-auto border-b border-neutral-200 bg-white px-4 pb-5 pt-3 shadow-sm lg:hidden dark:border-neutral-800 dark:bg-neutral-950">
          <div className="space-y-3">
            <div className="flex flex-col gap-1">
              <Link to="/docs" className="rounded-xl px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900">
                Docs
              </Link>
              <Link to="/architecture" className="rounded-xl px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900">
                Architecture
              </Link>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900"
              >
                GitHub
              </a>
            </div>

            <div className="border-t border-neutral-200 pt-3 dark:border-neutral-800">
              <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Features
              </div>
              {DROPDOWNS.features.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="block rounded-xl px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="border-t border-neutral-200 pt-3 dark:border-neutral-800">
              <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Rules
              </div>
              {DROPDOWNS.rules.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="block rounded-xl px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-neutral-200 pt-4 sm:hidden dark:border-neutral-800">
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Theme</span>
              <ThemeToggle theme={theme} onChange={onThemeChange} />
            </div>

            <div className="flex gap-2 border-t border-neutral-200 pt-4 dark:border-neutral-800">
              <Link
                to="/upload"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-900 dark:border-neutral-700 dark:text-white"
              >
                <FileUp className="h-3.5 w-3.5" />
                Upload log
              </Link>
              <Link
                to="/dashboard"
                className="flex flex-1 items-center justify-center rounded-full bg-neutral-950 px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-neutral-950"
              >
                Open dashboard
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
