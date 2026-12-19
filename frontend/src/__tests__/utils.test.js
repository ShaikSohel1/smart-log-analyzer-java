import { describe, expect, it } from 'vitest';
import { buildIpActivityCsv } from '../utils/export';
import { formatBytes, formatStatusLabel, getSwaggerDocsUrl } from '../utils/formatters';

describe('formatters', () => {
  it('formats byte sizes cleanly', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2.0 KB');
    expect(formatBytes(1048576)).toBe('1.00 MB');
  });

  it('formats risk status labels', () => {
    expect(formatStatusLabel('CRITICAL_ALERT')).toBe('CRITICAL ALERT');
    expect(formatStatusLabel('ELEVATED_RISK')).toBe('ELEVATED RISK');
    expect(formatStatusLabel('NORMAL')).toBe('NORMAL');
    expect(formatStatusLabel(undefined)).toBe('READY');
  });

  it('resolves swagger docs URL from API base URL', () => {
    expect(getSwaggerDocsUrl('https://api.example.com')).toBe('https://api.example.com/swagger-ui.html');
    expect(getSwaggerDocsUrl('')).toBe('/swagger-ui.html');
  });
});

describe('CSV export', () => {
  it('escapes formula injection and commas safely', () => {
    const csv = buildIpActivityCsv([
      {
        ipAddress: '198.51.100.45',
        attemptCount: 18,
        riskLevel: 'CRITICAL',
        targetedUsers: ['root', 'admin'],
        recommendation: '=CMD(), block immediately',
      },
    ]);

    const lines = csv.split('\n');
    expect(lines).toHaveLength(2);
    expect(lines[1]).toContain('198.51.100.45,18,CRITICAL,root; admin,"\'=CMD(), block immediately"');
  });
});
