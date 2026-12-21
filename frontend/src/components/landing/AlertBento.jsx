import { useState } from 'react';
import { Check, RotateCcw, Sparkles } from 'lucide-react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function AlertBento({ onViewRules }) {
  const [alertState, setAlertState] = useState('pending'); // 'pending' | 'flagged' | 'dismissed'

  return (
    <section id="alerts" className="bg-white py-20 sm:py-28 dark:bg-neutral-950">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* 2-Column Intro */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              Alert Engine
            </div>
            <h2 className="mt-2 font-['Space_Grotesk','Inter',sans-serif] text-3xl font-medium leading-[1.08] tracking-tight text-neutral-950 sm:text-4xl lg:text-[2.75rem] dark:text-white">
              Your automated co-pilot for catching errors and auth abuse.
            </h2>
            {onViewRules && (
              <button
                type="button"
                onClick={onViewRules}
                className="mt-6 inline-flex items-center justify-center rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
              >
                View rules
              </button>
            )}
          </div>
          <div className="lg:col-span-5 lg:col-start-8 lg:pt-8">
            <p className="text-base leading-relaxed text-neutral-500 sm:text-lg dark:text-neutral-400">
              Logpulse inspects every line continuously: it groups error bursts, isolates
              repeated failed logins, and surfaces actionable IP recommendations for you to
              approve.
            </p>
          </div>
        </div>

        {/* 2-Column Bento Cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left Card: Simulated query bubble + scanning indicator */}
          <div className="flex min-h-[300px] flex-col justify-center rounded-3xl border border-neutral-200 bg-neutral-50/70 p-8 sm:p-10 dark:border-neutral-800 dark:bg-neutral-900/50">
            <div className="flex justify-end">
              <div className="max-w-sm rounded-2xl rounded-br-sm bg-neutral-900 px-5 py-3.5 text-sm text-white shadow-sm dark:bg-neutral-100 dark:text-neutral-950">
                Show all 401 bursts from the last hour.
              </div>
            </div>

            <div className="mt-7 flex items-center gap-2.5 text-sm text-neutral-500 dark:text-neutral-400">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-blue-500" />
              </span>
              <span className="font-medium">Scanning logs...</span>
            </div>

            <div className="mt-4 rounded-2xl border border-neutral-200/80 bg-white p-4 font-mono text-[11px] leading-relaxed text-neutral-600 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400">
              <div className="flex items-center justify-between text-neutral-400">
                <span>matched_streams: 3</span>
                <span className="text-emerald-600 dark:text-emerald-400">14 ms</span>
              </div>
              <div className="mt-2 text-neutral-900 dark:text-neutral-200">
                <span className="text-rose-600 dark:text-rose-400">HIGH</span> 198.51.100.45 → 17
                failed password events
              </div>
              <div className="mt-0.5 text-neutral-700 dark:text-neutral-300">
                <span className="text-amber-600 dark:text-amber-400">MED</span> 203.0.113.195 → 12
                failed password events
              </div>
            </div>
          </div>

          {/* Right Card: Stacked alert/approval cards */}
          <div className="relative flex min-h-[300px] flex-col justify-center overflow-hidden rounded-3xl border border-neutral-200 bg-neutral-50/70 p-6 sm:p-8 dark:border-neutral-800 dark:bg-neutral-900/50">
            <div className="mx-auto w-full max-w-md space-y-3">
              {/* Background dimmed top card */}
              <div className="rounded-2xl border border-neutral-200/60 bg-white/55 p-4 opacity-50 dark:border-neutral-800/60 dark:bg-neutral-900/50">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-neutral-500">96 retries · PaymentGateway timeout</span>
                  <div className="flex gap-1.5">
                    <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] text-neutral-400 dark:bg-neutral-800">
                      Dismiss
                    </span>
                    <span className="rounded-full bg-neutral-300 px-2.5 py-0.5 text-[11px] text-white dark:bg-neutral-700">
                      Flag IP
                    </span>
                  </div>
                </div>
              </div>

              {/* Active Interactive Alert Card */}
              <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition-all dark:border-neutral-700 dark:bg-neutral-950">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-md bg-rose-50 px-2.5 py-0.5 text-[11px] font-medium text-rose-700 dark:bg-rose-950/70 dark:text-rose-300">
                    High risk
                  </span>
                  <span className="text-xs font-medium tabular-nums text-neutral-900 dark:text-neutral-200">
                    4.7× <span className="font-normal text-neutral-500 dark:text-neutral-400">this week</span>
                  </span>
                </div>

                <h3 className="mt-3 text-sm font-semibold text-neutral-950 dark:text-white">
                  Brute-force pattern on /api/auth/login
                </h3>
                <p className="mt-1 text-xs text-neutral-500 tabular-nums dark:text-neutral-400">
                  42 failed attempts this hour, up from 9
                </p>

                <div className="mt-4 flex items-center justify-between gap-2">
                  {alertState === 'pending' ? (
                    <>
                      <span className="font-mono text-[11px] text-neutral-400">185.220.101.4</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setAlertState('dismissed')}
                          className="rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
                        >
                          Dismiss
                        </button>
                        <button
                          type="button"
                          onClick={() => setAlertState('flagged')}
                          className="rounded-full bg-neutral-950 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                        >
                          Flag IP
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="flex w-full items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                          alertState === 'flagged'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'
                        }`}
                      >
                        {alertState === 'flagged' ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            185.220.101.4 flagged for blocklist
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-3.5 w-3.5" />
                            Alert dismissed
                          </>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAlertState('pending')}
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Undo
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Background dimmed bottom card */}
              <div className="rounded-2xl border border-neutral-200/60 bg-white/55 p-4 opacity-50 dark:border-neutral-800/60 dark:bg-neutral-900/50">
                <div className="flex items-center justify-between">
                  <span className="rounded bg-neutral-100 px-2 py-0.5 text-[10px] font-medium text-neutral-500 dark:bg-neutral-800">
                    Latency
                  </span>
                  <span className="font-mono text-[11px] text-neutral-400">−12% pool health</span>
                </div>
                <div className="mt-2 text-xs text-neutral-500">
                  HikariPool lock wait elevated on worker-03
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Schedules / Routines Timeline Card */}
        <div className="mt-6 rounded-3xl border border-neutral-200 bg-neutral-50/70 p-6 sm:p-8 dark:border-neutral-800 dark:bg-neutral-900/50">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                Schedules
              </div>
              <p className="mt-2 text-base leading-relaxed text-neutral-900 sm:text-[17px] dark:text-neutral-100">
                Run automated log checks on a schedule, like a daily error digest or weekly IP
                audit.
              </p>
            </div>

            <div className="overflow-x-auto lg:col-span-7">
              <div className="min-w-[460px] rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
                {/* 7-day header */}
                <div className="grid grid-cols-7 gap-2 text-center text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  {DAYS.map((day, idx) => (
                    <div
                      key={day}
                      className={`rounded-full py-1 ${
                        idx === 0
                          ? 'bg-neutral-100 font-semibold text-neutral-950 dark:bg-neutral-800 dark:text-white'
                          : ''
                      }`}
                    >
                      {day}
                    </div>
                  ))}
                </div>

                {/* Spanning pastel task pills */}
                <div className="mt-3 grid grid-cols-7 gap-2">
                  <div className="col-span-2 truncate rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                    Parse auth logs
                  </div>
                  <div className="col-span-1" />
                  <div className="col-span-2 truncate rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    Audit 5xx spikes
                  </div>
                  <div className="col-span-2" />

                  <div className="col-span-2 truncate rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                    Export CSV
                  </div>
                  <div className="col-span-2" />
                  <div className="col-span-3 truncate rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                    Review blocked IPs
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
