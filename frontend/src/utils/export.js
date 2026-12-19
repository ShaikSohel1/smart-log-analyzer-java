function escapeCsvCell(value) {
  const str = String(value ?? '');
  const needsQuotes = /[",\n\r]/.test(str);
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  const escaped = safe.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

export function buildIpActivityCsv(activities) {
  const header = ['IP Address', 'Failed Attempts', 'Risk Level', 'Targeted Users', 'Mitigation Recommendation'];
  const rows = activities.map((item) => [
    escapeCsvCell(item.ipAddress),
    escapeCsvCell(item.attemptCount),
    escapeCsvCell(item.riskLevel),
    escapeCsvCell((item.targetedUsers || []).join('; ')),
    escapeCsvCell(item.recommendation),
  ]);
  return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export function downloadBlob(content, fileName, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function exportReportAsJson(report) {
  const baseName = (report.fileName || 'log_report').replace(/\.[^.]+$/, '');
  downloadBlob(
    JSON.stringify(report, null, 2),
    `${baseName}_report_${report.id ?? Date.now()}.json`,
    'application/json;charset=utf-8'
  );
}

export function exportReportAsCsv(report) {
  const baseName = (report.fileName || 'log_report').replace(/\.[^.]+$/, '');
  const csv = buildIpActivityCsv(report.ipActivities || []);
  downloadBlob(
    csv,
    `${baseName}_threats_${report.id ?? Date.now()}.csv`,
    'text/csv;charset=utf-8'
  );
}
