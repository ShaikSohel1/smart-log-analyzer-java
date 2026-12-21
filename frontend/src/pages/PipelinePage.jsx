import { Link } from 'react-router-dom';
import { PageHeader } from '../components/common/PageHeader';
import { Reveal } from '../components/common/Reveal';
import { PipelineExplorer } from '../components/landing/PipelineExplorer';
import { EcosystemGrid } from '../components/landing/EcosystemGrid';

export function PipelinePage() {
  return (
    <div>
      <PageHeader
        eyebrow="Features · Analysis Pipeline"
        title="From raw UTF-8 stream to actionable security insight."
        description="Explore all four stages of the Spring Boot processing engine — Ingest, Detect, Visualize, and Secure — paired with live excerpts from our sample auth attack log."
        actions={
          <>
            <Link
              to="/architecture"
              className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:hover:bg-neutral-900"
            >
              Architecture
            </Link>
            <Link
              to="/features/live-demo"
              className="rounded-full bg-neutral-950 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              Try live demo
            </Link>
          </>
        }
      />
      <PipelineExplorer />
      <Reveal>
        <EcosystemGrid />
      </Reveal>
    </div>
  );
}
