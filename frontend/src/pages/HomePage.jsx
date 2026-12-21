import { useNavigate } from 'react-router-dom';
import { Hero } from '../components/landing/Hero';
import { DashboardMockup } from '../components/landing/DashboardMockup';
import { EcosystemGrid } from '../components/landing/EcosystemGrid';
import { PipelineExplorer } from '../components/landing/PipelineExplorer';
import { DemoSpotlight } from '../components/landing/DemoSpotlight';
import { IntegrationsStrip } from '../components/landing/IntegrationsStrip';
import { AlertBento } from '../components/landing/AlertBento';
import { ArchitectureGrid } from '../components/landing/ArchitectureGrid';
import { Reveal } from '../components/common/Reveal';
import { useAnalyzer } from '../context/AnalyzerContext';

export function HomePage() {
  const navigate = useNavigate();
  const { activeSampleId, setActiveSampleId, analyzeFile, analyzeSnippet, loadSample } =
    useAnalyzer();

  return (
    <>
      {/* Hero paints immediately above the fold */}
      <Hero
        onAnalyzeFile={async (file) => {
          await analyzeFile(file);
          navigate('/dashboard');
        }}
        onAnalyzeSampleText={(text) => {
          analyzeSnippet(text, 'snippet.log');
          navigate('/dashboard');
        }}
        onLoadSample={async (sample) => {
          await loadSample(sample);
          navigate('/dashboard');
        }}
        onJumpToDemo={() => navigate('/features/live-demo')}
      />

      <Reveal>
        <DashboardMockup
          activeSampleId={activeSampleId}
          onSelectSampleId={setActiveSampleId}
          onInspectReport={async (sample) => {
            await loadSample(sample);
            navigate('/dashboard');
          }}
        />
      </Reveal>

      <Reveal>
        <EcosystemGrid />
      </Reveal>

      <Reveal>
        <PipelineExplorer />
      </Reveal>

      <Reveal>
        <DemoSpotlight
          activeSampleId={activeSampleId}
          onSelectSampleId={setActiveSampleId}
          onOpenSampleReport={async (sample) => {
            await loadSample(sample);
            navigate('/dashboard');
          }}
        />
      </Reveal>

      <Reveal>
        <IntegrationsStrip />
      </Reveal>

      <Reveal>
        <AlertBento onViewRules={() => navigate('/rules/threat-alerts')} />
      </Reveal>

      <Reveal>
        <ArchitectureGrid />
      </Reveal>
    </>
  );
}
