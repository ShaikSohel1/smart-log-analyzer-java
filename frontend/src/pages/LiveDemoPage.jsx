import { Link, useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/common/PageHeader';
import { DemoSpotlight } from '../components/landing/DemoSpotlight';
import { useAnalyzer } from '../context/AnalyzerContext';

export function LiveDemoPage() {
  const navigate = useNavigate();
  const { activeSampleId, setActiveSampleId, loadSample } = useAnalyzer();

  return (
    <div>
      <PageHeader
        eyebrow="Features · Live Demo"
        title="Inspect raw .log files alongside structured JSON."
        description="Toggle between Spring Auth Attack, Nginx 5xx Spike, and Java App Errors datasets to see exact parsed severity counts, IP risk tiers, and mitigation recommendations."
        actions={
          <>
            <Link
              to="/upload"
              className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:hover:bg-neutral-900"
            >
              Upload your own log
            </Link>
            <Link
              to="/dashboard"
              className="rounded-full bg-neutral-950 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              Open dashboard
            </Link>
          </>
        }
      />
      <DemoSpotlight
        activeSampleId={activeSampleId}
        onSelectSampleId={setActiveSampleId}
        onOpenSampleReport={async (sample) => {
          await loadSample(sample);
          navigate('/dashboard');
        }}
      />
    </div>
  );
}
