import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AnalyzerProvider } from './context/AnalyzerContext';
import { Layout } from './components/layout/Layout';
import { HomePage } from './pages/HomePage';
import { DocsPage } from './pages/DocsPage';
import { SecurityOverviewPage } from './pages/SecurityOverviewPage';
import { PipelinePage } from './pages/PipelinePage';
import { LiveDemoPage } from './pages/LiveDemoPage';
import { ThreatAlertsPage } from './pages/ThreatAlertsPage';
import { IpRiskMatrixPage } from './pages/IpRiskMatrixPage';
import { ApiReferencePage } from './pages/ApiReferencePage';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { UploadPage } from './pages/UploadPage';
import { DashboardPage } from './pages/DashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <BrowserRouter>
      <AnalyzerProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/docs" element={<DocsPage />} />
            <Route path="/features/security-overview" element={<SecurityOverviewPage />} />
            <Route path="/features/pipeline" element={<PipelinePage />} />
            <Route path="/features/live-demo" element={<LiveDemoPage />} />
            <Route path="/rules/threat-alerts" element={<ThreatAlertsPage />} />
            <Route path="/rules/ip-risk-matrix" element={<IpRiskMatrixPage />} />
            <Route path="/rules/api-docs" element={<ApiReferencePage />} />
            <Route path="/architecture" element={<ArchitecturePage />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </AnalyzerProvider>
    </BrowserRouter>
  );
}
