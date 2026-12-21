import { loadSampleLog, SAMPLE_LOGS } from '../data/sampleLogs.js';

const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/$/, '');

const IPV4_REGEX = /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/;
const NGINX_REGEX =
  /^(\S+)\s+\S+\s+\S+\s+\[([^\]]+)\]\s+"([A-Z]+)\s+([^\s"]+)\s+[^"]+"\s+(\d{3})\s+(\d+)/;
const SPRING_LEVEL_REGEX = /\b(INFO|WARN|ERROR|DEBUG|TRACE)\b/;
const SPRING_SERVICE_REGEX = /\[([^\]]+)\]/;
const TIME_HOUR_REGEX = /\b(\d{2}):\d{2}:\d{2}/;

function buildBuckets(entries, predicate) {
  const buckets = new Array(8).fill(0);
  const total = entries.length || 1;
  entries.forEach((entry, idx) => {
    const bucketIdx =
      entry.hour !== null
        ? Math.min(7, Math.floor((entry.hour / 24) * 8))
        : Math.min(7, Math.floor((idx / total) * 8));
    if (predicate(entry)) {
      buckets[bucketIdx] += 1;
    }
  });
  return buckets;
}

export function bucketsToSvgPaths(buckets, width = 320, height = 84) {
  const maxVal = Math.max(...buckets, 1);
  const stepX = width / Math.max(buckets.length - 1, 1);
  const points = buckets.map((v, i) => {
    const x = Math.round(i * stepX * 10) / 10;
    const y = Math.round((height - 10 - (v / maxVal) * (height - 22)) * 10) / 10;
    return [x, y];
  });

  if (points.length === 0) return { line: '', area: '' };
  let line = `M${points[0][0]},${points[0][1]}`;
  for (let i = 1; i < points.length; i += 1) {
    const [px, py] = points[i - 1];
    const [cx, cy] = points[i];
    const midX = (px + cx) / 2;
    line += ` C${midX},${py} ${midX},${cy} ${cx},${cy}`;
  }
  const area = `${line} L${width},${height} L0,${height} Z`;
  return { line, area };
}

export function parseLogTextLocally(text, fileName = 'pasted.log', meta = null) {
  const rawLines = text.split(/\r?\n/);
  const lines = rawLines.filter((l) => l.trim().length > 0);

  let errorCount = 0;
  let warnCount = 0;
  let infoCount = 0;
  let failedLogins = 0;
  let detectedFormat = meta?.format || 'Spring Boot';

  const ipFailureMap = new Map();
  const ipErrorMap = new Map();
  const alertMap = new Map();
  const parsedRows = [];

  for (const line of lines) {
    const nginxMatch = line.match(NGINX_REGEX);
    if (nginxMatch) {
      detectedFormat = 'Nginx';
      const [, ip, ts, method, path, statusStr] = nginxMatch;
      const status = Number(statusStr);
      const hourMatch = ts.match(/:(\d{2}):\d{2}:\d{2}/);
      const hour = hourMatch ? Number(hourMatch[1]) : null;
      const is5xx = status >= 500;
      const is4xx = status >= 400 && status < 500;
      const isScanner =
        is4xx &&
        (path.includes('.env') ||
          path.includes('wp-login') ||
          path.includes('wp-admin') ||
          path.includes('/debug') ||
          path.includes('.git') ||
          path.includes('xmlrpc') ||
          path.includes('phpinfo') ||
          path.includes('backup.sql'));

      let severity = 'INFO';
      if (is5xx) {
        severity = 'ERROR';
        errorCount += 1;
        ipErrorMap.set(ip, (ipErrorMap.get(ip) || 0) + 1);
        const key = `${status} ${method} ${path.split('?')[0]}`;
        alertMap.set(key, {
          title: key,
          category: 'Errors',
          tone: 'rose',
          count: (alertMap.get(key)?.count || 0) + 1,
        });
      } else if (is4xx) {
        severity = 'WARN';
        warnCount += 1;
        if (isScanner || status === 401 || status === 403) {
          ipFailureMap.set(ip, (ipFailureMap.get(ip) || 0) + 1);
        }
        const key = `${status} ${method} ${path.split('?')[0]}`;
        alertMap.set(key, {
          title: key,
          category: isScanner ? 'IPs' : 'Warnings',
          tone: isScanner ? 'amber' : 'sky',
          count: (alertMap.get(key)?.count || 0) + 1,
        });
      } else {
        infoCount += 1;
      }

      parsedRows.push({ severity, ip, hour, line, isFailure: is4xx || is5xx });
      continue;
    }

    // Spring Boot / Java Microservice log line (or stack trace continuation)
    const isStackLine = /^\s*at\s+/.test(line) || /^(java|org)\.\S+(Exception|Error):/.test(line.trim());
    const levelMatch = line.match(SPRING_LEVEL_REGEX);
    const serviceMatch = line.match(SPRING_SERVICE_REGEX);
    const ipMatch = line.match(IPV4_REGEX);
    const hourMatch = line.match(TIME_HOUR_REGEX);
    const hour = hourMatch ? Number(hourMatch[1]) : null;
    const ip = ipMatch ? ipMatch[0] : null;
    const service = serviceMatch ? serviceMatch[1] : 'app';

    let severity = levelMatch ? levelMatch[1] : 'INFO';
    const isAuthFailure =
      /Failed password|failed login|Bad credentials|Invalid JWT|Missing bearer token/i.test(line) ||
      (/\/api\/auth\/login/.test(line) && /status=401/.test(line));
    const isForbiddenProbe = /status=403|Access denied|Endpoint restricted|Unauthorized probe/i.test(line);
    const isException = /Exception|Error:|HikariPool - Connection is not available|Timeout/i.test(line);

    if (isStackLine) {
      severity = 'TRACE';
      if (/Exception|Error:/.test(line)) {
        const excName = line.match(/([A-Za-z0-9_]+(?:Exception|Error))/)?.[1] || 'Exception';
        alertMap.set(excName, {
          title: `${excName} in ${service}`,
          category: 'Errors',
          tone: 'rose',
          count: (alertMap.get(excName)?.count || 0) + 1,
        });
      }
      parsedRows.push({ severity: 'ERROR', ip, hour, line, isFailure: true });
      continue;
    }

    if (severity === 'ERROR') {
      errorCount += 1;
      if (isException) {
        detectedFormat = isAuthFailure ? 'Spring Boot' : 'Microservice';
      }
      const excTitle = line.match(/([A-Za-z]+Exception)/)?.[1]
        ? `${line.match(/([A-Za-z]+Exception)/)[1]} in [${service}]`
        : isAuthFailure
          ? `POST /api/auth/login burst [${service}]`
          : `ERROR in [${service}]`;
      alertMap.set(excTitle, {
        title: excTitle,
        category: isAuthFailure ? 'Auth' : 'Errors',
        tone: 'rose',
        count: (alertMap.get(excTitle)?.count || 0) + 1,
      });
    } else if (severity === 'WARN') {
      warnCount += 1;
      const warnTitle = isAuthFailure
        ? `Auth failure warning [${service}]`
        : isForbiddenProbe
          ? `401/403 probe on [${service}]`
          : /HikariPool/.test(line)
            ? 'HikariPool - Connection unavailable'
            : `WARN in [${service}]`;
      alertMap.set(warnTitle, {
        title: warnTitle,
        category: isAuthFailure ? 'Auth' : 'Warnings',
        tone: 'amber',
        count: (alertMap.get(warnTitle)?.count || 0) + 1,
      });
    } else {
      infoCount += 1;
    }

    if (isAuthFailure) {
      failedLogins += 1;
      if (ip) {
        ipFailureMap.set(ip, (ipFailureMap.get(ip) || 0) + 1);
      }
    } else if (isForbiddenProbe && ip) {
      ipFailureMap.set(ip, (ipFailureMap.get(ip) || 0) + 1);
    }

    parsedRows.push({
      severity,
      ip,
      hour,
      line,
      isFailure: isAuthFailure || isForbiddenProbe || severity === 'ERROR',
    });
  }

  // Merge suspicious IPs (prefer auth/probe counts; include 5xx sources if none)
  const combinedIps = new Map();
  for (const [ip, count] of ipFailureMap.entries()) {
    combinedIps.set(ip, { count, kind: 'auth/probe' });
  }
  if (combinedIps.size === 0) {
    for (const [ip, count] of ipErrorMap.entries()) {
      combinedIps.set(ip, { count, kind: '5xx' });
    }
  }

  const ipActivities = [];
  for (const [ipAddress, { count: attemptCount, kind }] of combinedIps.entries()) {
    if (attemptCount >= 4 || (kind === 'auth/probe' && attemptCount > 2)) {
      let riskLevel = 'MEDIUM';
      let recommendation = 'Flag for security monitoring and enforce rate limiting.';
      if (attemptCount > 15) {
        riskLevel = 'CRITICAL';
        recommendation = 'Immediately block IP at firewall level and trigger incident response workflow.';
      } else if (attemptCount > 9) {
        riskLevel = 'HIGH';
        recommendation = 'Block IP address and audit targeted endpoints or accounts.';
      }
      ipActivities.push({
        ipAddress,
        attemptCount,
        riskLevel,
        kind,
        recommendation,
      });
    }
  }

  ipActivities.sort((a, b) => b.attemptCount - a.attemptCount);

  let overallStatus = 'NORMAL';
  if (ipActivities.length > 2 || failedLogins > 15 || errorCount > 15) {
    overallStatus = 'CRITICAL_ALERT';
  } else if (ipActivities.length > 0 || errorCount > 4 || failedLogins > 4) {
    overallStatus = 'ELEVATED_RISK';
  }

  const topAlerts = Array.from(alertMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)
    .map((item) => ({
      ...item,
      share: `${Math.max(1, Math.round((item.count / Math.max(lines.length, 1)) * 100))}% of events`,
    }));

  // Also add top IP rows into event table so the "IPs" tab always has rich data
  const eventRows = [
    ...topAlerts,
    ...ipActivities.slice(0, 4).map((ip) => ({
      title: `${ip.ipAddress} · ${ip.attemptCount} ${ip.kind === '5xx' ? '5xx errors' : 'flagged requests'}`,
      category: 'IPs',
      tone: ip.riskLevel === 'CRITICAL' ? 'rose' : ip.riskLevel === 'HIGH' ? 'amber' : 'sky',
      count: ip.attemptCount,
      share: `${ip.riskLevel} risk`,
    })),
  ];

  const eventSeries = buildBuckets(parsedRows, () => true);
  const failureSeries = buildBuckets(parsedRows, (r) => r.isFailure || r.severity === 'WARN' || r.severity === 'ERROR');

  return {
    id: meta?.id || `local-${Date.now()}`,
    fileName,
    format: detectedFormat,
    fileSize: new Blob([text]).size,
    totalLogs: lines.length,
    infoCount,
    warnCount,
    errorCount,
    failedLogins,
    suspiciousIpCount: ipActivities.length,
    ipActivities,
    topAlerts: topAlerts.slice(0, 4),
    eventRows,
    eventSeries,
    failureSeries,
    overallStatus,
    processedAt: new Date().toISOString(),
    source: meta ? 'sample-file' : 'client-preview',
    rawSample: lines.slice(0, 6),
  };
}

export async function analyzeSampleByMeta(sampleMeta) {
  const text = await loadSampleLog(sampleMeta.path);
  return {
    text,
    report: parseLogTextLocally(text, sampleMeta.filename, sampleMeta),
  };
}

export async function analyzeFileWithApi(file) {
  const text = await file.text();
  if (API_BASE_URL) {
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch(`${API_BASE_URL}/api/logs/analyze`, {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (res.ok && json.success) {
        const localEnriched = parseLogTextLocally(text, file.name);
        return { ...localEnriched, ...json.data, source: 'spring-boot-api' };
      }
    } catch {
      // gracefully fall back to client-side parser
    }
  }
  return parseLogTextLocally(text, file.name);
}

export async function analyzeDefaultSample() {
  return analyzeSampleByMeta(SAMPLE_LOGS[0]);
}
