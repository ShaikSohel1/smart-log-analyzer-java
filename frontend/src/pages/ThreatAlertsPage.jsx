import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, RotateCcw, ShieldAlert, KeyRound, Activity } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';
import { Reveal } from '../components/common/Reveal';
import { AlertBento } from '../components/landing/AlertBento';
import { WaterfallItem } from '../components/layout/PageTransition';

const RULES = [
  {
    id: 'brute-force',
    name: 'Brute-Force Auth Burst',
    threshold: '≥ 5 failed logins / window',
    severity: 'CRITICAL',
    tone: 'rose',
    desc: 'Flags repeated Failed password or 401 POST /api/auth/login attempts originating from a single IPv4 address.',
    ip: '203.0.113.42',
    hits: 18,
    icon: KeyRound,
  },
  {
    id: 'forbidden-probe',
    name: 'Unauthorized Endpoint Probe',
    threshold: '≥ 3 hits returning 401 / 403',
    severity: 'HIGH',
    tone: 'amber',
    desc: 'Detects automated scanning against /admin, /api/users, /actuator/env, /.env, and /wp-login.php.',
    ip: '198.51.100.17',
    hits: 16,
    icon: ShieldAlert,
  },
  {
    id: 'error-spike',
    name: 'Operational 5xx / Exception Spike',
    threshold: '> 5 ERROR lines per file',
    severity: 'MEDIUM',
    tone: 'sky',
    desc: 'Triggers ELEVATED_RISK when Gateway 502/504 timeouts, HikariPool exhaustion, or uncaught exceptions cluster.',
    ip: 'service/checkout',
    hits: 22,
    icon: Activity,
  },
];

export function ThreatAlertsPage() {
  const [statuses, setStatuses] = useState({});

  const setStatus = (id, state) => setStatuses((prev) => ({ ...prev, [id]: state }));

  return (
    <div>
      <PageHeader
        eyebrow="Rules · Threat Alert Engine"
        title="Deterministic rules that flag abuse without blind spots."
        description="Inspect brute-force thresholds, 401/403 probe detection, and test interactive alert triage actions directly on real rule scenarios."
        actions={
          <>
            <Link
              to="/rules/ip-risk-matrix"
              className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:hover:bg-neutral-900"
            >
              IP Risk Matrix
            </Link>
            <Link
              to="/dashboard"
              className="rounded-full bg-neutral-950 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              Open dashboard
            </Link>
          </>
        }
      />

      <section className="mx-auto max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {RULES.map((rule, idx) => {
            const Icon = rule.icon;
            const status = statuses[rule.id] || 'pending';
            const badge =
              rule.tone === 'rose'
                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                : rule.tone === 'amber'
                  ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
                  : 'bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300';

            return (
              <WaterfallItem key={rule.id} index={idx} className="h-full">
              <div
                className="flex h-full flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-6 transition-colors duration-150 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900/40 dark:hover:border-neutral-700"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${badge}`}>
                      {rule.severity}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-neutral-400">
                      {rule.hits} hits
                    </span>
                  </div>
                  <div className="mt-4 flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-800 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
                      {rule.name}
                    </h2>
                  </div>
                  <div className="mt-3 rounded-lg border border-neutral-200/80 bg-neutral-50 px-2.5 py-1.5 font-mono text-[11px] text-neutral-700 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300">
                    {rule.threshold}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {rule.desc}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-neutral-100 pt-4 dark:border-neutral-800">
                  {status === 'pending' ? (
                    <>
                      <span className="font-mono text-[11px] text-neutral-400">{rule.ip}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setStatus(rule.id, 'dismissed')}
                          className="rounded-full border border-neutral-200 px-3 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                        >
                          Dismiss
                        </button>
                        <button
                          type="button"
                          onClick={() => setStatus(rule.id, 'flagged')}
                          className="rounded-full bg-neutral-950 px-3 py-1 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
                        >
                          Flag IP
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          status === 'flagged'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'
                        }`}
                      >
                        {status === 'flagged' && <Check className="h-3 w-3" />}
                        {status === 'flagged' ? 'Flagged' : 'Dismissed'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setStatus(rule.id, 'pending')}
                        className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Undo
                      </button>
                    </>
                  )}
                </div>
              </div>
              </WaterfallItem>
            );
          })}
        </div>
      </section>

      <Reveal>
        <AlertBento />
      </Reveal>
    </div>
  );
}
