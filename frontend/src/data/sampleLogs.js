export const SAMPLE_LOGS = [
  {
    id: 'spring-auth-attack',
    title: 'Spring Auth Attack',
    shortLabel: 'Spring Auth Attack',
    filename: 'spring-boot-auth-attack.log',
    path: '/samples/spring-boot-auth-attack.log',
    format: 'Spring Boot',
    summary: 'Brute-force login burst & 401/403 probes',
    lineCount: 120,
    highlightTag: 'Brute-force',
  },
  {
    id: 'nginx-traffic-spike',
    title: 'Nginx 5xx Spike',
    shortLabel: 'Nginx 5xx Spike',
    filename: 'nginx-traffic-spike.log',
    path: '/samples/nginx-traffic-spike.log',
    format: 'Nginx',
    summary: 'Checkout 502/504 surge & scanner 404/403 hits',
    lineCount: 120,
    highlightTag: '5xx Spike',
  },
  {
    id: 'app-errors-mixed',
    title: 'Java App Errors',
    shortLabel: 'Java App Errors',
    filename: 'app-errors-mixed.log',
    path: '/samples/app-errors-mixed.log',
    format: 'Microservice',
    summary: 'NPEs, HikariPool exhaustion & timeouts',
    lineCount: 101,
    highlightTag: 'Exceptions',
  },
];

const contentCache = new Map();

export async function loadSampleLog(path) {
  const cached = contentCache.get(path);
  if (cached !== undefined) {
    return cached;
  }

  try {
    const response = await fetch(path, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`Failed to fetch sample log (${response.status} ${response.statusText})`);
    }
    const text = await response.text();
    if (!text.trim()) {
      throw new Error('Sample log file is empty.');
    }
    contentCache.set(path, text);
    return text;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to load sample log file.';
    throw new Error(message);
  }
}

export function getSampleById(id) {
  return SAMPLE_LOGS.find((s) => s.id === id) || SAMPLE_LOGS[0];
}
