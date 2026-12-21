import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SAMPLE_LOGS } from '../data/sampleLogs.js';
import { parseLogTextLocally, bucketsToSvgPaths } from '../utils/logParserClient.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '../../public');

describe('SAMPLE_LOGS registry', () => {
  it('defines 3 valid sample log files with matching line counts', () => {
    assert.equal(SAMPLE_LOGS.length, 3);
    for (const meta of SAMPLE_LOGS) {
      const fullPath = path.join(PUBLIC_DIR, meta.path.replace(/^\//, ''));
      assert.ok(fs.existsSync(fullPath), `Missing sample file: ${fullPath}`);
      const content = fs.readFileSync(fullPath, 'utf8');
      const lines = content.split(/\r?\n/).filter((l) => l.trim().length > 0);
      assert.equal(lines.length, meta.lineCount, `Line count mismatch for ${meta.filename}`);
    }
  });
});

describe('parseLogTextLocally', () => {
  it('detects brute-force burst and suspicious IPs in spring-boot-auth-attack.log', () => {
    const content = fs.readFileSync(
      path.join(PUBLIC_DIR, 'samples/spring-boot-auth-attack.log'),
      'utf8'
    );
    const result = parseLogTextLocally(content, 'spring-boot-auth-attack.log');
    assert.equal(result.totalLogs, 120);
    assert.ok(result.failedLogins >= 18, `Expected >= 18 failed logins, got ${result.failedLogins}`);
    assert.ok(result.suspiciousIpCount >= 2, 'Expected >= 2 suspicious IPs');
    assert.equal(result.overallStatus, 'CRITICAL_ALERT');
    assert.equal(result.ipActivities[0].ipAddress, '203.0.113.42');
  });

  it('detects 5xx spike and scanner hits in nginx-traffic-spike.log', () => {
    const content = fs.readFileSync(
      path.join(PUBLIC_DIR, 'samples/nginx-traffic-spike.log'),
      'utf8'
    );
    const result = parseLogTextLocally(content, 'nginx-traffic-spike.log');
    assert.equal(result.format, 'Nginx');
    assert.equal(result.totalLogs, 120);
    assert.ok(result.errorCount >= 15, `Expected >= 15 5xx errors, got ${result.errorCount}`);
    assert.ok(result.suspiciousIpCount >= 1, 'Expected scanner IPs to be flagged');
  });

  it('detects exceptions and pool warnings in app-errors-mixed.log', () => {
    const content = fs.readFileSync(
      path.join(PUBLIC_DIR, 'samples/app-errors-mixed.log'),
      'utf8'
    );
    const result = parseLogTextLocally(content, 'app-errors-mixed.log');
    assert.equal(result.totalLogs, 101);
    assert.ok(result.errorCount >= 5, `Expected >= 5 errors, got ${result.errorCount}`);
    assert.ok(result.warnCount >= 5, `Expected >= 5 warnings, got ${result.warnCount}`);
  });
});

describe('bucketsToSvgPaths', () => {
  it('returns valid SVG line and closed area paths', () => {
    const { line, area } = bucketsToSvgPaths([1, 4, 2, 6, 3, 5, 2, 4]);
    assert.ok(line.startsWith('M0,'));
    assert.ok(area.endsWith('Z'));
  });
});
