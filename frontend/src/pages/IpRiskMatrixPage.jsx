import { Link } from 'react-router-dom';
import { PageHeader } from '../components/common/PageHeader';
import { Reveal } from '../components/common/Reveal';

const TIERS = [
  {
    tier: 'CRITICAL',
    range: '> 15 failed attempts',
    badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300',
    action: 'Immediately block IP at firewall level and trigger incident response workflow.',
    systemEffect: 'Elevates system status to CRITICAL_ALERT.',
  },
  {
    tier: 'HIGH',
    range: '11 – 15 failed attempts',
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300',
    action: 'Block IP address and reset associated user accounts.',
    systemEffect: 'Contributes to suspiciousIpCount and alert dashboard.',
  },
  {
    tier: 'MEDIUM',
    range: '6 – 10 failed attempts',
    badge: 'bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300',
    action: 'Flag for security monitoring and enforce CAPTCHA / rate limiting.',
    systemEffect: 'Transitions system status to ELEVATED_RISK.',
  },
  {
    tier: 'LOW',
    range: '≤ 5 failed attempts',
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
    action: 'Normal threshold. Monitor login attempts without automatic blocking.',
    systemEffect: 'System remains NORMAL unless errors spike.',
  },
];

const SAMPLE_RECORDS = [
  { ip: '203.0.113.42', source: 'spring-boot-auth-attack.log', attempts: 18, tier: 'CRITICAL', pattern: 'POST /api/auth/login burst' },
  { ip: '198.51.100.17', source: 'spring-boot-auth-attack.log', attempts: 16, tier: 'CRITICAL', pattern: '/admin, /actuator/env 401/403' },
  { ip: '203.0.113.88', source: 'nginx-traffic-spike.log', attempts: 12, tier: 'HIGH', pattern: '/.env, /wp-login.php scanner' },
  { ip: '198.51.100.73', source: 'nginx-traffic-spike.log', attempts: 10, tier: 'MEDIUM', pattern: '/api/v1/debug & config probes' },
  { ip: '198.51.100.24', source: 'spring-boot-auth-attack.log', attempts: 6, tier: 'MEDIUM', pattern: 'Repeated guest_demo login failures' },
];

export function IpRiskMatrixPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Rules · IP Risk Matrix"
        title="Transparent, deterministic IP risk tiers."
        description="Powered by IpRiskEvaluatorServiceImpl — every flagged address maps predictably to a severity band and concrete mitigation recommendation."
        actions={
          <Link
            to="/features/live-demo"
            className="rounded-full bg-neutral-950 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          >
            Test with live samples
          </Link>
        }
      />

      <div className="mx-auto max-w-[1320px] space-y-14 px-4 py-14 sm:px-6 lg:px-8">
        {/* Matrix Table */}
        <div>
          <h2 className="font-['Space_Grotesk','Inter',sans-serif] text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">
            Scoring Criteria
          </h2>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-neutral-200 dark:border-neutral-800">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-xs font-medium text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
                <tr>
                  <th className="px-5 py-3.5">Risk Tier</th>
                  <th className="px-5 py-3.5">Threshold</th>
                  <th className="px-5 py-3.5">Mitigation Recommendation</th>
                  <th className="px-5 py-3.5">Status Impact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 bg-white dark:divide-neutral-800 dark:bg-neutral-950">
                {TIERS.map((row) => (
                  <tr key={row.tier}>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${row.badge}`}>
                        {row.tier}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs tabular-nums text-neutral-800 dark:text-neutral-200">
                      {row.range}
                    </td>
                    <td className="px-5 py-4 text-xs text-neutral-600 dark:text-neutral-400">
                      {row.action}
                    </td>
                    <td className="px-5 py-4 text-xs text-neutral-500 dark:text-neutral-400">
                      {row.systemEffect}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sample Suspicious IP Records */}
        <Reveal>
        <div>
          <h2 className="font-['Space_Grotesk','Inter',sans-serif] text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">
            Sample Suspicious IP Records
          </h2>
          <p className="mt-1.5 text-sm text-neutral-500 dark:text-neutral-400">
            Example offenders extracted from our RFC 5737 documentation sample logs.
          </p>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-neutral-200 dark:border-neutral-800">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-medium text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
                <tr>
                  <th className="px-5 py-3">IP Address</th>
                  <th className="px-5 py-3">Attempts</th>
                  <th className="px-5 py-3">Risk Tier</th>
                  <th className="px-5 py-3">Detected Pattern</th>
                  <th className="px-5 py-3">Source File</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 bg-white dark:divide-neutral-800 dark:bg-neutral-950">
                {SAMPLE_RECORDS.map((rec) => (
                  <tr key={`${rec.ip}-${rec.source}`} className="hover:bg-neutral-50/70 dark:hover:bg-neutral-900/40">
                    <td className="px-5 py-3.5 font-mono font-medium text-neutral-950 dark:text-white">
                      {rec.ip}
                    </td>
                    <td className="px-5 py-3.5 font-mono tabular-nums text-neutral-700 dark:text-neutral-300">
                      {rec.attempts}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          rec.tier === 'CRITICAL'
                            ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                            : rec.tier === 'HIGH'
                              ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
                              : 'bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300'
                        }`}
                      >
                        {rec.tier}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-neutral-600 dark:text-neutral-400">
                      {rec.pattern}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[11px] text-neutral-500">
                      {rec.source}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        </Reveal>
      </div>
    </div>
  );
}
