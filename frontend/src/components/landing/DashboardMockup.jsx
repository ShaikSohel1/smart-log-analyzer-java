import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  ScrollText,
  KeyRound,
  ShieldAlert,
  TrendingUp,
  Sliders,
  Settings,
  Terminal,
  Check,
  Search,
  AlertTriangle,
  Info,
  ShieldX,
  Download,
  Loader2,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { SAMPLE_LOGS } from '../../data/sampleLogs';
import { analyzeSampleByMeta, bucketsToSvgPaths } from '../../utils/logParserClient';

const RAIL_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'stream', label: 'Log Stream', icon: ScrollText },
  { id: 'logins', label: 'Failed Logins', icon: KeyRound },
  { id: 'ips', label: 'Suspicious IPs', icon: ShieldAlert },
  { id: 'spikes', label: 'Error Spikes', icon: TrendingUp },
  { id: 'rules', label: 'Rules', icon: Sliders },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const TABS = ['All', 'Errors', 'Auth', 'Warnings', 'IPs'];

export function DashboardMockup({ activeSampleId, onSelectSampleId, onInspectReport }) {
  const [activeRail, setActiveRail] = useState('overview');
  const [activeTab, setActiveTab] = useState('All');
  const [ipBlocked, setIpBlocked] = useState(false);
  const [parsedReport, setParsedReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const selectedMeta =
    SAMPLE_LOGS.find((s) => s.id === activeSampleId) || SAMPLE_LOGS[0];

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setIpBlocked(false);

    analyzeSampleByMeta(selectedMeta)
      .then(({ report }) => {
        if (!cancelled) {
          setParsedReport(report);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err?.message || 'Could not load sample dataset.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedMeta]);

  const totalLogs = parsedReport?.totalLogs || 0;
  const errorCount = parsedReport?.errorCount || 0;
  const warnCount = parsedReport?.warnCount || 0;
  const infoCount = parsedReport?.infoCount || 0;
  const failedLogins = parsedReport?.failedLogins || 0;
  const topAlerts = parsedReport?.topAlerts || [];
  const suspiciousIps = parsedReport?.ipActivities || [];
  const eventRows = parsedReport?.eventRows || [];
  const filteredRows =
    activeTab === 'All' ? eventRows : eventRows.filter((r) => r.category === activeTab);

  const eventChart = bucketsToSvgPaths(parsedReport?.eventSeries || [1, 2, 1, 3, 2, 4, 2, 3]);
  const failureChart = bucketsToSvgPaths(parsedReport?.failureSeries || [0, 1, 0, 2, 1, 3, 1, 1]);
  const primaryIp = suspiciousIps[0]?.ipAddress || '203.0.113.42';
  const primaryAttempts = suspiciousIps[0]?.attemptCount || failedLogins || errorCount;
  const primaryRisk = suspiciousIps[0]?.riskLevel || (errorCount > 10 ? 'HIGH' : 'MEDIUM');

  const pct = (n) => `${Math.max(0, Math.round((n / Math.max(totalLogs, 1)) * 100))}%`;

  const statusBadgeTone =
    parsedReport?.overallStatus === 'CRITICAL_ALERT'
      ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
      : parsedReport?.overallStatus === 'ELEVATED_RISK'
        ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
        : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300';

  return (
    <section id="dashboard" className="relative bg-white pb-20 dark:bg-neutral-950">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Outer soft-tinted browser frame */}
        <div className="relative rounded-3xl border border-neutral-200 bg-neutral-100/75 p-3 sm:p-6 dark:border-neutral-800 dark:bg-neutral-900/60">
          {/* App window */}
          <div className="flex overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
            {/* Slim Dark Left Sidebar Rail */}
            <aside
              aria-label="Dashboard navigation rail"
              className="hidden w-14 shrink-0 flex-col items-center justify-between bg-neutral-950 py-4 text-neutral-400 sm:flex dark:border-r dark:border-neutral-800"
            >
              <div className="flex flex-col items-center gap-3">
                <div className="mb-1">
                  <Logo compact inverted />
                </div>
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-[11px] font-bold text-white">
                  S
                </div>
                <div className="my-1 h-px w-6 bg-neutral-800" />
                <div className="flex flex-col gap-1.5">
                  {RAIL_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = activeRail === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveRail(item.id)}
                        title={item.label}
                        aria-label={item.label}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                          active
                            ? 'bg-neutral-800 text-white'
                            : 'text-neutral-500 hover:bg-neutral-900 hover:text-neutral-200'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex h-2 w-2 rounded-full bg-emerald-500" title="Stream healthy" />
            </aside>

            {/* Main Light Dashboard Canvas */}
            <div className="min-w-0 flex-1 p-4 sm:p-6">
              {/* Header row + 1-Click Load Sample Log bar */}
              <div className="flex flex-col justify-between gap-3 border-b border-neutral-100 pb-4 lg:flex-row lg:items-center dark:border-neutral-800">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-['Space_Grotesk','Inter',sans-serif] text-xl font-semibold tracking-tight text-neutral-950 sm:text-2xl dark:text-white">
                    Security Overview
                  </h2>
                  {parsedReport && (
                    <span className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${statusBadgeTone}`}>
                      {parsedReport.overallStatus}
                    </span>
                  )}
                  {loading && <Loader2 className="h-4 w-4 animate-spin text-blue-600" />}
                </div>

                {/* 1-Click Sample Switcher */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[11px] font-medium text-neutral-400">
                    Load Sample Log:
                  </span>
                  {SAMPLE_LOGS.map((sample) => {
                    const active = sample.id === selectedMeta.id;
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => onSelectSampleId(sample.id)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          active
                            ? 'border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950'
                            : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800'
                        }`}
                      >
                        {sample.shortLabel}
                      </button>
                    );
                  })}
                  <a
                    href={selectedMeta.path}
                    download={selectedMeta.filename}
                    title={`Download ${selectedMeta.filename}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-500 transition-colors hover:border-neutral-300 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {error && (
                <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                  {error}
                </div>
              )}

              {/* 3-Column KPI Row */}
              <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
                {/* KPI 1: Events processed */}
                <div className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/50">
                  <div>
                    <div className="flex items-center justify-between text-xs font-medium text-neutral-600 dark:text-neutral-400">
                      <span>Events processed</span>
                      <span className="font-mono text-[10px] text-neutral-400">
                        {selectedMeta.format}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="text-3xl font-semibold tabular-nums tracking-tight text-neutral-950 dark:text-white">
                        {totalLogs}
                      </span>
                      <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                        {selectedMeta.filename}
                      </span>
                    </div>
                    {/* Severity Breakdown Bar */}
                    <div className="mt-2.5 flex h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                      <div
                        className="bg-sky-500 transition-all"
                        style={{ width: pct(infoCount) }}
                        title={`INFO: ${infoCount}`}
                      />
                      <div
                        className="bg-amber-500 transition-all"
                        style={{ width: pct(warnCount) }}
                        title={`WARN: ${warnCount}`}
                      />
                      <div
                        className="bg-rose-500 transition-all"
                        style={{ width: pct(errorCount) }}
                        title={`ERROR: ${errorCount}`}
                      />
                    </div>
                    <div className="mt-1.5 flex items-center gap-3 font-mono text-[10px] text-neutral-400 tabular-nums">
                      <span className="text-sky-600 dark:text-sky-400">INFO {infoCount}</span>
                      <span className="text-amber-600 dark:text-amber-400">WARN {warnCount}</span>
                      <span className="text-rose-600 dark:text-rose-400">ERR {errorCount}</span>
                    </div>
                  </div>
                  <div className="mt-3">
                    <svg viewBox="0 0 320 84" className="h-20 w-full overflow-visible" aria-hidden="true">
                      <defs>
                        <linearGradient id="slaBlueGrad1" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2563eb" stopOpacity="0.18" />
                          <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <line x1="0" y1="22" x2="320" y2="22" stroke="#e5e7eb" strokeDasharray="2 3" className="dark:stroke-neutral-800" />
                      <line x1="0" y1="54" x2="320" y2="54" stroke="#e5e7eb" strokeDasharray="2 3" className="dark:stroke-neutral-800" />
                      <path d={eventChart.area} fill="url(#slaBlueGrad1)" />
                      <path d={eventChart.line} fill="none" stroke="#2563eb" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                    <div className="mt-1 flex justify-between font-mono text-[10px] text-neutral-400">
                      <span>-24h</span>
                      <span>-18h</span>
                      <span>-12h</span>
                      <span>-6h</span>
                      <span className="font-semibold text-neutral-700 dark:text-neutral-300">Now</span>
                    </div>
                  </div>
                </div>

                {/* KPI 2: Failed logins / Errors */}
                <div className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/50">
                  <div>
                    <div className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                      {failedLogins > 0 ? 'Failed logins' : 'Errors & timeouts'}
                    </div>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="text-3xl font-semibold tabular-nums tracking-tight text-neutral-950 dark:text-white">
                        {failedLogins > 0 ? failedLogins : errorCount}
                      </span>
                      <span className="text-xs font-semibold tabular-nums text-rose-600 dark:text-rose-400">
                        {suspiciousIps.length > 0
                          ? `${suspiciousIps.length} flagged IPs`
                          : `${warnCount} warnings`}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-neutral-400">
                      {failedLogins > 0
                        ? `Brute-force burst window detected`
                        : `${selectedMeta.summary}`}
                    </div>
                  </div>
                  <div className="mt-4">
                    <svg viewBox="0 0 320 84" className="h-20 w-full overflow-visible" aria-hidden="true">
                      <defs>
                        <linearGradient id="slaBlueGrad2" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.18" />
                          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <line x1="0" y1="22" x2="320" y2="22" stroke="#e5e7eb" strokeDasharray="2 3" className="dark:stroke-neutral-800" />
                      <line x1="0" y1="54" x2="320" y2="54" stroke="#e5e7eb" strokeDasharray="2 3" className="dark:stroke-neutral-800" />
                      <path d={failureChart.area} fill="url(#slaBlueGrad2)" />
                      <path d={failureChart.line} fill="none" stroke="#3b82f6" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                    <div className="mt-1 flex justify-between font-mono text-[10px] text-neutral-400">
                      <span>-24h</span>
                      <span>-18h</span>
                      <span>-12h</span>
                      <span>-6h</span>
                      <span className="font-semibold text-neutral-700 dark:text-neutral-300">Now</span>
                    </div>
                  </div>
                </div>

                {/* KPI 3: Top Alerts */}
                <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/50">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                      Top Alerts
                    </div>
                    <span className="text-[11px] text-neutral-400">By hits</span>
                  </div>
                  <div className="mt-3.5 space-y-3">
                    {topAlerts.length > 0 ? (
                      topAlerts.map((alert) => (
                        <div key={alert.title} className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="truncate text-xs font-medium text-neutral-900 dark:text-neutral-100">
                              {alert.title}
                            </div>
                            <div className="text-[11px] text-neutral-400">{alert.share}</div>
                          </div>
                          <div className="shrink-0 text-right">
                            <div className="font-mono text-xs font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
                              {alert.count}
                            </div>
                            <div
                              className={`text-[10px] font-medium ${
                                alert.tone === 'rose'
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : alert.tone === 'amber'
                                    ? 'text-amber-600 dark:text-amber-400'
                                    : 'text-sky-600 dark:text-sky-400'
                              }`}
                            >
                              {alert.category}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="py-6 text-center text-xs text-neutral-400">
                        No alerts detected in this dataset.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom 2-Column Row */}
              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
                {/* Left: Tabbed table */}
                <div className="rounded-2xl border border-neutral-200 bg-white p-5 lg:col-span-8 dark:border-neutral-800 dark:bg-neutral-900/50">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3 dark:border-neutral-800">
                    <div className="flex flex-wrap items-center gap-1">
                      {TABS.map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setActiveTab(tab)}
                          className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                            activeTab === tab
                              ? 'bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-white'
                              : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>
                    <span className="font-mono text-[10px] text-neutral-400">
                      {selectedMeta.highlightTag}
                    </span>
                  </div>

                  <div className="mt-3 divide-y divide-neutral-100 dark:divide-neutral-800/70">
                    {filteredRows.length > 0 ? (
                      filteredRows.slice(0, 5).map((row, idx) => {
                        const Icon =
                          row.tone === 'rose'
                            ? AlertTriangle
                            : row.tone === 'amber'
                              ? ShieldAlert
                              : Info;
                        const iconColor =
                          row.tone === 'rose'
                            ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
                            : row.tone === 'amber'
                              ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400'
                              : 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400';

                        return (
                          <div
                            key={`${row.title}-${idx}`}
                            className="flex items-center justify-between gap-4 py-2.5 text-xs"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconColor}`}
                              >
                                <Icon className="h-3.5 w-3.5" />
                              </span>
                              <div className="min-w-0">
                                <div className="truncate font-medium text-neutral-900 dark:text-neutral-100">
                                  {row.title}
                                </div>
                                <div className="text-[11px] text-neutral-400">{row.share}</div>
                              </div>
                            </div>
                            <div className="shrink-0 text-right">
                              <div className="font-mono font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
                                {row.count}
                              </div>
                              <div className="text-[10px] font-medium text-neutral-400">
                                {row.category}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="py-8 text-center text-xs text-neutral-400">
                        No {activeTab.toLowerCase()} entries in {selectedMeta.filename}.
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Compact Suspicious IPs list */}
                <div className="rounded-2xl border border-neutral-200 bg-white p-5 lg:col-span-4 dark:border-neutral-800 dark:bg-neutral-900/50">
                  <div className="flex items-baseline justify-between">
                    <div className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                      Suspicious IPs
                    </div>
                    <span className="text-[11px] text-neutral-400">Live count</span>
                  </div>
                  <div className="mt-3.5 space-y-3">
                    {suspiciousIps.length > 0 ? (
                      suspiciousIps.slice(0, 4).map((item) => (
                        <div key={item.ipAddress} className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-mono text-xs font-medium text-neutral-900 dark:text-neutral-100">
                              {item.ipAddress}
                            </div>
                            <div className="text-[11px] text-neutral-400">
                              {item.kind === '5xx' ? '5xx error source' : 'auth / probe hits'}
                            </div>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                              item.riskLevel === 'CRITICAL'
                                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                                : item.riskLevel === 'HIGH'
                                  ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
                                  : 'bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300'
                            }`}
                          >
                            {item.attemptCount}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="py-6 text-center text-xs text-neutral-400">
                        No suspicious IPs flagged in this service error log.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Dark Terminal / Insight Overlay (bottom-right corner) */}
          <div className="mt-4 w-full lg:absolute lg:bottom-8 lg:right-8 lg:mt-0 lg:w-[360px]">
            <div className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 text-neutral-100 shadow-2xl">
              <div className="flex items-center justify-between border-b border-neutral-800 px-3.5 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                </div>
                <span className="flex items-center gap-1.5 font-mono text-[10px] text-neutral-400">
                  <Terminal className="h-3 w-3" />
                  sla-cli
                </span>
              </div>

              <div className="space-y-2.5 p-4 font-mono text-[11px] leading-relaxed">
                <div className="rounded-lg bg-neutral-800/80 px-2.5 py-1.5 text-neutral-200">
                  <span className="text-blue-400">&gt;</span>{' '}
                  {suspiciousIps.length > 0
                    ? `filter ip=${primaryIp} file=${selectedMeta.filename}`
                    : `scan severity=ERROR file=${selectedMeta.filename}`}
                </div>
                <div className="space-y-1 text-neutral-400">
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    <span className="text-neutral-300">Parsed {totalLogs} lines client-side</span>
                  </div>
                  <div className="pl-3 text-[10px] text-neutral-500">
                    └ {selectedMeta.path}
                  </div>
                </div>
                <p className="text-neutral-200">
                  {suspiciousIps.length > 0 ? (
                    <>
                      Matched <span className="font-semibold text-white">{primaryAttempts}</span>{' '}
                      flagged events from <span className="text-white">{primaryIp}</span>. Tier:{' '}
                      <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300">
                        {primaryRisk}
                      </span>
                      .
                    </>
                  ) : (
                    <>
                      Detected <span className="font-semibold text-white">{errorCount}</span>{' '}
                      exceptions &amp; <span className="text-white">{warnCount}</span> pool
                      warnings across {totalLogs} lines.
                    </>
                  )}
                </p>

                <div className="flex items-center gap-2 pt-1.5 font-sans">
                  <button
                    type="button"
                    onClick={() => setIpBlocked((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      ipBlocked
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-white text-neutral-950 hover:bg-neutral-200'
                    }`}
                  >
                    {ipBlocked ? (
                      <>
                        <Check className="h-3 w-3" />
                        {suspiciousIps.length > 0 ? 'IP blocked' : 'Alert acknowledged'}
                      </>
                    ) : (
                      <>
                        <ShieldX className="h-3 w-3" />
                        {suspiciousIps.length > 0 ? 'Block IP' : 'Acknowledge'}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onInspectReport(selectedMeta)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-neutral-700 px-3 py-1 text-xs font-medium text-neutral-200 transition-colors hover:border-neutral-600 hover:bg-neutral-800"
                  >
                    <Search className="h-3 w-3" />
                    Inspect
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
