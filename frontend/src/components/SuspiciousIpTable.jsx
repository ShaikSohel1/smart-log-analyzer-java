import { useMemo, useState } from 'react';
import { Check, CheckCircle2, Copy, Download, FileSpreadsheet, FolderOpen, Search, Shield } from 'lucide-react';
import { exportReportAsCsv, exportReportAsJson } from '../utils/export';

export function SuspiciousIpTable({ report, onNotify }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [sortAsc, setSortAsc] = useState(false);
  const [copiedIp, setCopiedIp] = useState(null);

  const activities = useMemo(() => {
    if (!report) return [];
    const list = report.ipActivities || [];
    return list
      .filter((item) => {
        if (riskFilter !== 'ALL' && item.riskLevel !== riskFilter) return false;
        if (!searchTerm.trim()) return true;
        const q = searchTerm.toLowerCase();
        return (
          item.ipAddress.toLowerCase().includes(q) ||
          item.riskLevel.toLowerCase().includes(q) ||
          item.recommendation.toLowerCase().includes(q) ||
          (item.targetedUsers || []).some((u) => u.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => (sortAsc ? a.attemptCount - b.attemptCount : b.attemptCount - a.attemptCount));
  }, [report, riskFilter, searchTerm, sortAsc]);

  const handleCopyIp = async (ip) => {
    try {
      await navigator.clipboard.writeText(ip);
      setCopiedIp(ip);
      setTimeout(() => setCopiedIp(null), 1500);
    } catch {
      onNotify(`Copied IP: ${ip}`, 'info');
    }
  };

  return (
    <section className="table-card">
      <div className="table-header">
        <div>
          <h3>
            <Shield size={18} />
            Suspicious IP Threat Activity
          </h3>
          <p className="table-subtitle">Source IP addresses flagged for exceeding failed authentication thresholds.</p>
        </div>

        <div className="table-actions">
          <div className="search-box">
            <Search size={14} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search IP, user, or risk..."
              aria-label="Search suspicious IP addresses"
            />
          </div>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={!report}
            onClick={() => {
              if (!report) return;
              exportReportAsJson(report);
              onNotify('Exported analysis report as JSON.', 'success');
            }}
          >
            <Download size={14} />
            JSON
          </button>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={!report || !(report.ipActivities?.length)}
            onClick={() => {
              if (!report) return;
              exportReportAsCsv(report);
              onNotify('Exported suspicious IP findings as CSV.', 'success');
            }}
          >
            <FileSpreadsheet size={14} />
            CSV
          </button>
        </div>
      </div>

      {report && (report.ipActivities?.length ?? 0) > 0 && (
        <div className="filter-pills">
          {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM'].map((level) => (
            <button
              key={level}
              type="button"
              className={`filter-pill ${riskFilter === level ? 'active' : ''}`}
              onClick={() => setRiskFilter(level)}
            >
              {level}
            </button>
          ))}
        </div>
      )}

      <div className="table-responsive">
        <table>
          <thead>
            <tr>
              <th>IP Address</th>
              <th>
                <button
                  type="button"
                  className="sort-btn"
                  onClick={() => setSortAsc((prev) => !prev)}
                  title="Toggle sort order"
                >
                  Failed Attempts {sortAsc ? '↑' : '↓'}
                </button>
              </th>
              <th>Risk Level</th>
              <th>Targeted Users</th>
              <th>Recommended Mitigation</th>
            </tr>
          </thead>
          <tbody>
            {!report ? (
              <tr>
                <td colSpan={5} className="empty-table-msg">
                  <FolderOpen size={16} /> No log analysis performed yet. Upload a log file or run the sample log.
                </td>
              </tr>
            ) : activities.length === 0 ? (
              <tr>
                <td colSpan={5} className="empty-table-msg">
                  <CheckCircle2 size={16} className="icon-green" />{' '}
                  {report.ipActivities?.length
                    ? 'No IP findings match the current filter.'
                    : 'No suspicious IP activity detected above threshold (> 5 failed logins).'}
                </td>
              </tr>
            ) : (
              activities.map((item) => {
                const badgeClass = `badge-${item.riskLevel.toLowerCase()}`;
                return (
                  <tr key={item.ipAddress}>
                    <td>
                      <div className="ip-cell">
                        <code>{item.ipAddress}</code>
                        <button
                          type="button"
                          className="btn-copy"
                          onClick={() => handleCopyIp(item.ipAddress)}
                          title="Copy IP address"
                          aria-label={`Copy ${item.ipAddress}`}
                        >
                          {copiedIp === item.ipAddress ? <Check size={13} /> : <Copy size={13} />}
                        </button>
                      </div>
                    </td>
                    <td>
                      <strong>{item.attemptCount}</strong>
                    </td>
                    <td>
                      <span className={`badge-risk ${badgeClass}`}>{item.riskLevel}</span>
                    </td>
                    <td>
                      {item.targetedUsers && item.targetedUsers.length > 0 ? (
                        <div className="mini-users">
                          {item.targetedUsers.slice(0, 3).map((u) => (
                            <code key={u}>{u}</code>
                          ))}
                          {item.targetedUsers.length > 3 && (
                            <span className="muted-text">+{item.targetedUsers.length - 3}</span>
                          )}
                        </div>
                      ) : (
                        <span className="muted-text">—</span>
                      )}
                    </td>
                    <td>{item.recommendation}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
