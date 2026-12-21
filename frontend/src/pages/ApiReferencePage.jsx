import { useState } from 'react';
import { Copy, Check, ExternalLink } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';
import { Reveal } from '../components/common/Reveal';

const ENDPOINTS = [
  {
    id: 'analyze',
    method: 'POST',
    path: '/api/logs/analyze',
    summary: 'Upload & Analyze Log File',
    consumes: 'multipart/form-data (field: file)',
    request: `curl -X POST http://localhost:8080/api/logs/analyze \\
  -F "file=@spring-boot-auth-attack.log"`,
    response: `{
  "success": true,
  "message": "Log file analyzed successfully.",
  "status": 200,
  "timestamp": "2026-12-21T15:15:10.301",
  "data": {
    "id": 14,
    "fileName": "spring-boot-auth-attack.log",
    "totalLogs": 120,
    "errorCount": 16,
    "failedLogins": 24,
    "suspiciousIpCount": 3,
    "overallStatus": "CRITICAL_ALERT",
    "ipActivities": [
      {
        "ipAddress": "203.0.113.42",
        "attemptCount": 18,
        "riskLevel": "CRITICAL",
        "recommendation": "Immediately block IP at firewall level."
      }
    ]
  }
}`,
  },
  {
    id: 'sample',
    method: 'GET',
    path: '/api/logs/sample',
    summary: 'Analyze Built-In Sample Log',
    consumes: 'application/json',
    request: `curl http://localhost:8080/api/logs/sample`,
    response: `{
  "success": true,
  "message": "Sample log analyzed successfully.",
  "status": 200,
  "data": {
    "fileName": "sample.log",
    "totalLogs": 56,
    "errorCount": 6,
    "failedLogins": 42,
    "suspiciousIpCount": 4,
    "overallStatus": "CRITICAL_ALERT"
  }
}`,
  },
  {
    id: 'history',
    method: 'GET',
    path: '/api/logs/history',
    summary: 'Fetch 10 Most Recent Reports',
    consumes: 'application/json',
    request: `curl http://localhost:8080/api/logs/history`,
    response: `{
  "success": true,
  "message": "Fetched recent log analysis history.",
  "status": 200,
  "data": [
    {
      "id": 14,
      "fileName": "spring-boot-auth-attack.log",
      "totalLogs": 120,
      "errorCount": 16,
      "failedLogins": 24,
      "suspiciousIpCount": 3,
      "overallStatus": "CRITICAL_ALERT",
      "createdAt": "2026-12-21T15:15:10"
    }
  ]
}`,
  },
  {
    id: 'detail',
    method: 'GET',
    path: '/api/logs/history/{id}',
    summary: 'Fetch Report Details by ID',
    consumes: 'Path param: id (Long)',
    request: `curl http://localhost:8080/api/logs/history/14`,
    response: `{
  "success": true,
  "message": "Fetched log report details.",
  "status": 200,
  "data": {
    "id": 14,
    "fileName": "spring-boot-auth-attack.log",
    "overallStatus": "CRITICAL_ALERT",
    "suspiciousIPs": {
      "203.0.113.42": 18,
      "198.51.100.17": 16
    }
  }
}`,
  },
];

export function ApiReferencePage() {
  const [copiedId, setCopiedId] = useState(null);

  const copy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Rules · REST API & Docs"
        title="OpenAPI 3 REST Reference"
        description="Every endpoint returns a standardized ApiResponse<T> envelope. Interactive Swagger UI is exposed at /swagger-ui.html when running the Spring Boot backend."
        actions={
          <a
            href="/swagger-ui.html"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-neutral-950 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          >
            Swagger UI
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        }
      />

      <div className="mx-auto max-w-[1320px] space-y-6 px-4 py-14 sm:px-6 lg:px-8">
        {ENDPOINTS.map((ep, idx) => (
          <Reveal key={ep.id} delay={idx === 0 ? 0 : 75}>
          <div
            className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900/40"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 bg-neutral-50/70 px-5 py-4 dark:border-neutral-800 dark:bg-neutral-900/70">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-bold ${
                    ep.method === 'POST'
                      ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
                      : 'bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300'
                  }`}
                >
                  {ep.method}
                </span>
                <span className="font-mono text-sm font-semibold text-neutral-950 dark:text-white">
                  {ep.path}
                </span>
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                  {ep.summary}
                </span>
              </div>
              <span className="font-mono text-[11px] text-neutral-400">{ep.consumes}</span>
            </div>

            <div className="grid grid-cols-1 divide-y divide-neutral-200 lg:grid-cols-2 lg:divide-x lg:divide-y-0 dark:divide-neutral-800">
              <div className="p-5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    Request
                  </span>
                  <button
                    type="button"
                    onClick={() => copy(ep.id, ep.request)}
                    className="inline-flex items-center gap-1 rounded-full border border-neutral-200 px-2.5 py-0.5 text-[11px] text-neutral-600 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  >
                    {copiedId === ep.id ? (
                      <Check className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    Copy
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-xl border border-neutral-800 bg-neutral-950 p-4 font-mono text-xs leading-relaxed text-neutral-200">
                  {ep.request}
                </pre>
              </div>
              <div className="p-5">
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                  Response (200 OK)
                </div>
                <pre className="max-h-72 overflow-auto rounded-xl border border-neutral-800 bg-neutral-950 p-4 font-mono text-xs leading-relaxed text-sky-100/90">
                  {ep.response}
                </pre>
              </div>
            </div>
          </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
