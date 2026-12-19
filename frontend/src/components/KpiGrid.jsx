import { AlertTriangle, Clock, Database, FileCode, KeyRound, ListChecks, ShieldAlert } from 'lucide-react';
import { formatBytes, formatDateTime } from '../utils/formatters';

export function KpiGrid({ report, stats }) {
  const totalLogs = report?.totalLogs ?? 0;
  const errors = report ? (report.errorCount ?? report.errors ?? 0) : 0;
  const failedLogins = report?.failedLogins ?? 0;
  const suspiciousIps = report?.suspiciousIpCount ?? 0;

  return (
    <>
      {report && (
        <div className="report-meta-strip">
          <div className="meta-pill">
            <FileCode size={14} />
            <strong>{report.fileName}</strong>
            <span>({formatBytes(report.fileSize)})</span>
          </div>
          <div className="meta-pill">
            <span>Format:</span>
            <code>{report.logFormat || 'STANDARD'}</code>
          </div>
          <div className="meta-pill">
            <Clock size={14} />
            <span>Processed in {report.processingTimeMs ?? 1} ms</span>
          </div>
          <div className="meta-pill">
            <span>Report #{report.id} · {formatDateTime(report.processedAt)}</span>
          </div>
        </div>
      )}

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Total Log Entries</span>
            <div className="stat-icon icon-blue">
              <ListChecks size={18} />
            </div>
          </div>
          <div className="stat-body">
            <span className="stat-value">{totalLogs.toLocaleString()}</span>
            <span className="stat-subtext">
              {report ? `${report.infoCount ?? 0} INFO · ${report.warnCount ?? 0} WARN` : 'Lines parsed from stream'}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Errors Encountered</span>
            <div className="stat-icon icon-red">
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="stat-body">
            <span className="stat-value">{errors.toLocaleString()}</span>
            <span className="stat-subtext">
              {report?.criticalCount ? `${report.criticalCount} CRITICAL / FATAL` : 'ERROR & HTTP 5xx severity'}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Failed Logins</span>
            <div className="stat-icon icon-amber">
              <KeyRound size={18} />
            </div>
          </div>
          <div className="stat-body">
            <span className="stat-value">{failedLogins.toLocaleString()}</span>
            <span className="stat-subtext">SSH / PAM / HTTP 401 &amp; 403 auth failures</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Suspicious IPs</span>
            <div className="stat-icon icon-purple">
              <ShieldAlert size={18} />
            </div>
          </div>
          <div className="stat-body">
            <span className="stat-value">{suspiciousIps.toLocaleString()}</span>
            <span className="stat-subtext">Exceeding threshold (&gt; 5 attempts)</span>
          </div>
        </div>
      </section>

      {stats && stats.totalReports > 0 && (
        <div className="global-telemetry-bar">
          <Database size={14} />
          <span>
            Workspace Totals: <strong>{stats.totalReports}</strong> reports ·{' '}
            <strong>{stats.totalLogsAnalyzed.toLocaleString()}</strong> lines analyzed ·{' '}
            <strong>{stats.totalErrorsFound.toLocaleString()}</strong> errors ·{' '}
            <strong>{stats.criticalAlertsCount}</strong> critical alerts
          </span>
        </div>
      )}
    </>
  );
}
