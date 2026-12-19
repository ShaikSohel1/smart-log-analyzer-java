export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function formatDateTime(iso) {
  if (!iso) return 'N/A';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatStatusLabel(status) {
  switch (status) {
    case 'CRITICAL_ALERT':
      return 'CRITICAL ALERT';
    case 'ELEVATED_RISK':
      return 'ELEVATED RISK';
    case 'NORMAL':
      return 'NORMAL';
    default:
      return status || 'READY';
  }
}

export function getSwaggerDocsUrl(apiBaseUrl) {
  return apiBaseUrl ? `${apiBaseUrl}/swagger-ui.html` : '/swagger-ui.html';
}
