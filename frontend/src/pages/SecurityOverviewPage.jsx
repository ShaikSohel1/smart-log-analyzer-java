import { Link, useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/common/PageHeader';
import { DashboardMockup } from '../components/landing/DashboardMockup';
import { useAnalyzer } from '../context/AnalyzerContext';

export function SecurityOverviewPage() {
  const navigate = useNavigate();
  const { activeSampleId, setActiveSampleId, loadSample } = useAnalyzer();

  return (
    <div>
      <PageHeader
        eyebrow="Features · Security Overview"
        title="Live KPIs, anomaly curves, and flagged events."
        description="Switch between real server, Nginx, and Java microservice logs to inspect severity breakdowns, failed login spikes, and suspicious IP activity in real time."
        actions={
          <>
            <Link
              to="/upload"
              className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:hover:bg-neutral-900"
            >
              Upload log
            </Link>
            <Link
              to="/dashboard"
              className="rounded-full bg-neutral-950 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              Open full workspace
            </Link>
          </>
        }
      />
      <div className="pt-12">
        <DashboardMockup
          activeSampleId={activeSampleId}
          onSelectSampleId={setActiveSampleId}
          onInspectReport={async (sample) => {
            await loadSample(sample);
            navigate('/dashboard');
          }}
        />
      </div>
    </div>
  );
}
