import { useEffect, useRef } from 'react';
import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  DoughnutController,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { BarChart3, Clock3, PieChart } from 'lucide-react';

Chart.register(
  BarController,
  BarElement,
  DoughnutController,
  ArcElement,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Filler,
  Tooltip,
  Legend
);

export function AnalyticsCharts({ report, theme }) {
  const barRef = useRef(null);
  const doughnutRef = useRef(null);
  const lineRef = useRef(null);

  const isDark = theme !== 'light';
  const textColor = isDark ? '#94a3b8' : '#475569';
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.06)';
  const borderBg = isDark ? '#111827' : '#ffffff';

  useEffect(() => {
    if (!report || !barRef.current) return;
    const ctx = barRef.current.getContext('2d');
    if (!ctx) return;

    const errors = report.errorCount ?? report.errors ?? 0;
    const warn = report.warnCount ?? 0;
    const failedLogins = report.failedLogins ?? 0;

    const chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Total Logs', 'Warnings', 'Errors', 'Failed Logins'],
        datasets: [
          {
            label: 'Count',
            data: [report.totalLogs, warn, errors, failedLogins],
            backgroundColor: [
              'rgba(59, 130, 246, 0.78)',
              'rgba(168, 85, 247, 0.78)',
              'rgba(239, 68, 68, 0.78)',
              'rgba(245, 158, 11, 0.78)',
            ],
            borderColor: ['#3b82f6', '#a855f7', '#ef4444', '#f59e0b'],
            borderWidth: 1.5,
            borderRadius: 8,
            maxBarThickness: 48,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, ticks: { color: textColor }, grid: { color: gridColor } },
          x: { ticks: { color: textColor }, grid: { display: false } },
        },
      },
    });

    return () => chart.destroy();
  }, [report, textColor, gridColor]);

  useEffect(() => {
    if (!report || !doughnutRef.current) return;
    const ctx = doughnutRef.current.getContext('2d');
    if (!ctx) return;

    const errors = report.errorCount ?? report.errors ?? 0;
    const failedLogins = report.failedLogins ?? 0;
    const warn = report.warnCount ?? 0;
    const normal = Math.max(0, report.totalLogs - errors - failedLogins - warn);

    const chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Normal Events', 'Warnings', 'System Errors', 'Auth Failures'],
        datasets: [
          {
            data: [normal, warn, errors, failedLogins],
            backgroundColor: [
              'rgba(16, 185, 129, 0.85)',
              'rgba(168, 85, 247, 0.85)',
              'rgba(239, 68, 68, 0.85)',
              'rgba(245, 158, 11, 0.85)',
            ],
            borderColor: borderBg,
            borderWidth: 2,
            hoverOffset: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: textColor, padding: 14, usePointStyle: true },
          },
        },
      },
    });

    return () => chart.destroy();
  }, [report, textColor, borderBg]);

  useEffect(() => {
    if (!report || !lineRef.current || !report.timelineBuckets?.length) return;
    const ctx = lineRef.current.getContext('2d');
    if (!ctx) return;

    const chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: report.timelineBuckets.map((b) => b.label),
        datasets: [
          {
            label: 'Total Events',
            data: report.timelineBuckets.map((b) => b.totalEvents),
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.14)',
            fill: true,
            tension: 0.3,
          },
          {
            label: 'Auth Failures',
            data: report.timelineBuckets.map((b) => b.authFailures),
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245, 158, 11, 0.12)',
            fill: true,
            tension: 0.3,
          },
          {
            label: 'Errors',
            data: report.timelineBuckets.map((b) => b.errorEvents),
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239, 68, 68, 0.12)',
            fill: true,
            tension: 0.3,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: textColor, usePointStyle: true, padding: 14 },
          },
        },
        scales: {
          y: { beginAtZero: true, ticks: { color: textColor }, grid: { color: gridColor } },
          x: { ticks: { color: textColor, maxRotation: 0 }, grid: { display: false } },
        },
      },
    });

    return () => chart.destroy();
  }, [report, textColor, gridColor]);

  if (!report) {
    return (
      <section className="charts-grid">
        <div className="chart-card chart-empty">
          <BarChart3 size={28} />
          <p>Run the sample log or upload a file to view event breakdowns and security telemetry.</p>
        </div>
        <div className="chart-card chart-empty">
          <PieChart size={28} />
          <p>Risk distribution charts will appear here once log analysis completes.</p>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="charts-grid">
        <div className="chart-card">
          <div className="chart-header">
            <h3>
              <BarChart3 size={17} />
              Log Event Breakdown
            </h3>
          </div>
          <div className="chart-wrapper">
            <canvas ref={barRef} />
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <h3>
              <PieChart size={17} />
              Severity &amp; Risk Distribution
            </h3>
          </div>
          <div className="chart-wrapper">
            <canvas ref={doughnutRef} />
          </div>
        </div>
      </section>

      {report.timelineBuckets && report.timelineBuckets.length > 1 && (
        <section className="chart-card">
          <div className="chart-header">
            <h3>
              <Clock3 size={17} />
              Event &amp; Attack Timeline
            </h3>
          </div>
          <div className="chart-wrapper timeline-wrapper">
            <canvas ref={lineRef} />
          </div>
        </section>
      )}
    </>
  );
}
