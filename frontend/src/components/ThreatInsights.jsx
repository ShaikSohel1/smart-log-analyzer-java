import { ShieldAlert, Users } from 'lucide-react';

export function ThreatInsights({ report }) {
  if (!report) return null;

  const findings = report.threatFindings || [];
  const targetedUsers = Object.entries(report.topTargetedUsers || {});

  if (findings.length === 0 && targetedUsers.length === 0) {
    return null;
  }

  return (
    <section className="insights-grid">
      {findings.length > 0 && (
        <div className="table-card">
          <div className="table-header">
            <div>
              <h3>
                <ShieldAlert size={18} />
                Detected Security &amp; Reliability Findings
              </h3>
              <p className="table-subtitle">Automated pattern correlation across authentication, web probes, and runtime errors.</p>
            </div>
          </div>

          <div className="findings-list">
            {findings.map((finding, idx) => (
              <article key={`${finding.category}-${idx}`} className="finding-item">
                <div className="finding-top">
                  <div className="finding-title-wrap">
                    <span className={`badge-risk badge-${finding.severity.toLowerCase()}`}>{finding.severity}</span>
                    <h4>{finding.title}</h4>
                  </div>
                  <span className="finding-count">{finding.occurrences} events</span>
                </div>
                <p className="finding-desc">{finding.description}</p>
                <p className="finding-rec">
                  <strong>Mitigation:</strong> {finding.recommendation}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {targetedUsers.length > 0 && (
        <div className="table-card">
          <div className="table-header">
            <div>
              <h3>
                <Users size={18} />
                Top Targeted Accounts
              </h3>
              <p className="table-subtitle">Usernames observed in failed authentication attempts.</p>
            </div>
          </div>

          <div className="user-pills">
            {targetedUsers.map(([user, count]) => (
              <div key={user} className="user-pill">
                <code>{user}</code>
                <span className="user-pill-count">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
