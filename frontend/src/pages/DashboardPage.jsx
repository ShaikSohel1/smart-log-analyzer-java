import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ScrollText,
  KeyRound,
  ShieldAlert,
  Download,
  Upload,
  Search,
  AlertTriangle,
  FileText,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { WaterfallItem } from '../components/layout/PageTransition';
import { SAMPLE_LOGS } from '../data/sampleLogs';
import { bucketsToSvgPaths } from '../utils/logParserClient';
import { useAnalyzer } from '../context/AnalyzerContext';

const RAIL_LINKS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
  { id: 'ips', label: 'Suspicious IPs', icon: ShieldAlert },
  { id: 'raw', label: 'Log Stream', icon: ScrollText },
];

export function DashboardPage() {
  const { report, rawText, loading, loadSample } = useAnalyzer();
  const [section, setSection] = useState('overview');
  const [search, setSearch] = useState('');

  const handleExport = () => {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `log_report_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const ipList = (report?.ipActivities || []).filter(
    (item) =>
      !search.trim() ||
      item.ipAddress.toLowerCase().includes(search.toLowerCase()) ||
      item.riskLevel.toLowerCase().includes(search.toLowerCase())
  );

  const eventChart = bucketsToSvgPaths(report?.eventSeries || [1, 2, 1, 3, 2, 4, 2, 3]);
  const failureChart = bucketsToSvgPaths(report?.failureSeries || [0, 1, 0, 2, 1, 3, 1, 1]);
  const rawLines = rawText ? rawText.split(/\r?\n/).filter(Boolean).slice(0, 80) : [];

  const statusTone =
    report?.overallStatus === 'CRITICAL_ALERT'
      ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
      : report?.overallStatus === 'ELEVATED_RISK'
        ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
        : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300';

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex overflow-hidden rounded-3xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
        {/* Slim Dark Left Sidebar Rail */}
        <aside className="hidden w-16 shrink-0 flex-col items-center justify-between bg-neutral-950 py-5 text-neutral-400 sm:flex dark:border-r dark:border-neutral-800">
          <div className="flex flex-col items-center gap-3">
            <Logo compact inverted />
            <div className="my-1 h-px w-6 bg-neutral-800" />
            {RAIL_LINKS.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  title={item.label}
                  aria-label={item.label}
                  className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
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
          <span className="h-2 w-2 rounded-full bg-emerald-500" title="Analyzer ready" />
        </aside>

        {/* Main Workspace Canvas */}
        <div className="min-w-0 flex-1 p-5 sm:p-8">
          {/* Top toolbar */}
          <div className="flex flex-col justify-between gap-4 border-b border-neutral-200 pb-5 lg:flex-row lg:items-center dark:border-neutral-800">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-['Space_Grotesk','Inter',sans-serif] text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                  Dashboard Workspace
                </h1>
                {report && (
                  <span className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${statusTone}`}>
                    {report.overallStatus}
                  </span>
                )}
                {loading && <Loader2 className="h-4 w-4 animate-spin text-blue-600" />}
              </div>
              <p className="mt-1 font-mono text-xs text-neutral-500 dark:text-neutral-400">
                {report ? `${report.fileName} · ${report.format}` : 'Select a sample log or upload your own file'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {SAMPLE_LOGS.map((sample) => {
                const active = report?.fileName === sample.filename;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => loadSample(sample)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300'
                    }`}
                  >
                    {sample.shortLabel}
                  </button>
                );
              })}
              <Link
                to="/upload"
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-800 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
              >
                <Upload className="h-3 w-3" />
                Upload
              </Link>
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-800 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200"
              >
                <Download className="h-3 w-3" />
                JSON
              </button>
            </div>
          </div>

          {/* Mobile section tabs */}
          <div className="mt-4 flex flex-wrap gap-1.5 sm:hidden">
            {RAIL_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  section === item.id
                    ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                    : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-900 dark:text-neutral-400'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* KPI Strip */}
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: 'Total Entries', value: report?.totalLogs ?? 0, icon: FileText, color: 'text-sky-600 dark:text-sky-400' },
              { label: 'Errors', value: report?.errorCount ?? 0, icon: AlertTriangle, color: 'text-rose-600 dark:text-rose-400' },
              { label: 'Failed Logins', value: report?.failedLogins ?? 0, icon: KeyRound, color: 'text-amber-600 dark:text-amber-400' },
              { label: 'Suspicious IPs', value: report?.suspiciousIpCount ?? 0, icon: ShieldAlert, color: 'text-rose-600 dark:text-rose-400' },
            ].map((kpi, idx) => {
              const Icon = kpi.icon;
              return (
                <WaterfallItem key={kpi.label} index={idx}>
                  <div className="rounded-2xl border border-neutral-200 bg-neutral-50/50 p-5 transition-colors duration-150 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900/40 dark:hover:border-neutral-700">
                    <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                      <span>{kpi.label}</span>
                      <Icon className={`h-4 w-4 ${kpi.color}`} />
                    </div>
                    <div className="mt-2 font-mono text-3xl font-semibold tabular-nums tracking-tight text-neutral-950 dark:text-white">
                      {kpi.value}
                    </div>
                  </div>
                </WaterfallItem>
              );
            })}
          </div>

          {/* Charts */}
          {(section === 'overview' || section === 'alerts') && (
            <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/40">
                <div className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                  Event Volume Trend
                </div>
                <svg viewBox="0 0 320 84" className="mt-3 h-28 w-full overflow-visible">
                  <defs>
                    <linearGradient id="dashGrad1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563eb" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={eventChart.area} fill="url(#dashGrad1)" />
                  <path d={eventChart.line} fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
              <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/40">
                <div className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                  Anomalies &amp; Failure Spikes
                </div>
                <svg viewBox="0 0 320 84" className="mt-3 h-28 w-full overflow-visible">
                  <defs>
                    <linearGradient id="dashGrad2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#e11d48" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#e11d48" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={failureChart.area} fill="url(#dashGrad2)" />
                  <path d={failureChart.line} fill="none" stroke="#e11d48" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
            </div>
          )}

          {/* Suspicious IP Table */}
          {(section === 'overview' || section === 'ips') && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 bg-neutral-50/70 px-5 py-3.5 dark:border-neutral-800 dark:bg-neutral-900/60">
                <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
                  Suspicious IP Threat Activity
                </h2>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter IP or tier..."
                    className="rounded-full border border-neutral-200 bg-white py-1 pl-8 pr-3 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-blue-500 focus:outline-none dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
                  />
                </div>
              </div>

              {ipList.length === 0 ? (
                <div className="flex items-center justify-center gap-2 py-12 text-xs text-neutral-500 dark:text-neutral-400">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  No suspicious IP activity flagged in this log file.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left text-xs">
                    <thead className="border-b border-neutral-100 text-[11px] font-medium text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
                      <tr>
                        <th className="px-5 py-3">IP Address</th>
                        <th className="px-5 py-3">Events</th>
                        <th className="px-5 py-3">Risk Level</th>
                        <th className="px-5 py-3">Mitigation Recommendation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
                      {ipList.map((item) => (
                        <tr key={item.ipAddress} className="hover:bg-neutral-50/70 dark:hover:bg-neutral-900/40">
                          <td className="px-5 py-3.5 font-mono font-medium text-neutral-950 dark:text-white">
                            {item.ipAddress}
                          </td>
                          <td className="px-5 py-3.5 font-mono tabular-nums text-neutral-700 dark:text-neutral-300">
                            {item.attemptCount}
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                item.riskLevel === 'CRITICAL'
                                  ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                                  : item.riskLevel === 'HIGH'
                                    ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
                                    : 'bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300'
                              }`}
                            >
                              {item.riskLevel}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-neutral-600 dark:text-neutral-400">
                            {item.recommendation}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Raw Log Stream */}
          {section === 'raw' && (
            <div className="mt-6 max-h-[500px] overflow-auto rounded-2xl border border-neutral-800 bg-neutral-950 p-5 font-mono text-xs leading-6 text-neutral-300">
              {rawLines.map((line, i) => (
                <div
                  key={`${i}-${line.slice(0, 16)}`}
                  className={`flex gap-4 ${
                    /\bERROR\b|"\s+50\d\s+/.test(line)
                      ? 'text-rose-300'
                      : /Failed password|status=401/.test(line)
                        ? 'text-amber-200'
                        : ''
                  }`}
                >
                  <span className="w-6 shrink-0 select-none text-right text-neutral-600 tabular-nums">
                    {i + 1}
                  </span>
                  <span className="whitespace-pre-wrap break-all">{line}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
