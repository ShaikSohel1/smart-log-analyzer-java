import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import {
  analyzeLogFile,
  analyzeLogText,
  analyzeSampleLog,
  checkBackendHealth,
  deleteReportById,
  fetchDashboardStats,
  fetchHistoryPaged,
  fetchReportById,
} from './api/client';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { HistoryPanel } from './components/HistoryPanel';
import { KpiGrid } from './components/KpiGrid';
import { Navbar } from './components/Navbar';
import { SuspiciousIpTable } from './components/SuspiciousIpTable';
import { ThreatInsights } from './components/ThreatInsights';
import { UploadPanel } from './components/UploadPanel';
import { formatStatusLabel } from './utils/formatters';

export function App() {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [backendStatus, setBackendStatus] = useState('CHECKING');
  const [currentReport, setCurrentReport] = useState(null);
  const [stats, setStats] = useState(null);

  const [historyItems, setHistoryItems] = useState([]);
  const [historyPage, setHistoryPage] = useState(0);
  const [historyTotalPages, setHistoryTotalPages] = useState(0);
  const [historyTotalElements, setHistoryTotalElements] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const showToast = useCallback((message, type) => {
    setToast({ message, type });
  }, []);

  const loadWorkspaceData = useCallback(async () => {
    setIsHistoryLoading(true);
    try {
      const [paged, globalStats] = await Promise.all([
        fetchHistoryPaged({
          page: historyPage,
          size: 8,
          status: statusFilter,
          search: debouncedSearch,
        }),
        fetchDashboardStats(),
      ]);
      setHistoryItems(paged.content);
      setHistoryTotalPages(paged.totalPages);
      setHistoryTotalElements(paged.totalElements);
      setStats(globalStats);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load analysis history.';
      showToast(msg, 'error');
    } finally {
      setIsHistoryLoading(false);
    }
  }, [historyPage, statusFilter, debouncedSearch, showToast]);

  useEffect(() => {
    checkBackendHealth().then(setBackendStatus);
  }, []);

  useEffect(() => {
    loadWorkspaceData();
  }, [loadWorkspaceData]);

  const handleAnalysisSuccess = useCallback(
    async (data, successMsg) => {
      setCurrentReport(data);
      setBackendStatus('UP');
      showToast(successMsg, 'success');
      setHistoryPage(0);
      await loadWorkspaceData();
    },
    [loadWorkspaceData, showToast]
  );

  const handleUploadFile = async (file) => {
    setIsAnalyzing(true);
    showToast(`Analyzing "${file.name}"...`, 'info');
    try {
      const data = await analyzeLogFile(file);
      await handleAnalysisSuccess(data, `Completed analysis for ${data.fileName}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to analyze file.', 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyzeText = async (fileName, content) => {
    setIsAnalyzing(true);
    showToast('Analyzing inline log snippet...', 'info');
    try {
      const data = await analyzeLogText(fileName, content);
      await handleAnalysisSuccess(data, `Completed snippet analysis (${data.totalLogs} lines).`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to analyze text snippet.', 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRunSample = async () => {
    setIsAnalyzing(true);
    showToast('Running built-in enterprise sample log...', 'info');
    try {
      const data = await analyzeSampleLog();
      await handleAnalysisSuccess(data, 'Sample log analyzed successfully.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to run sample log.', 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectReport = async (id) => {
    try {
      const details = await fetchReportById(id);
      setCurrentReport(details);
      showToast(`Loaded report #${id} (${details.fileName}).`, 'info');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to fetch report details.', 'error');
    }
  };

  const handleDeleteReport = async (id) => {
    try {
      await deleteReportById(id);
      if (currentReport?.id === id) {
        setCurrentReport(null);
      }
      showToast(`Deleted report #${id}.`, 'success');
      await loadWorkspaceData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete report.', 'error');
    }
  };

  const statusColor =
    currentReport?.overallStatus === 'CRITICAL_ALERT'
      ? 'var(--accent-red)'
      : currentReport?.overallStatus === 'ELEVATED_RISK'
      ? 'var(--accent-amber)'
      : 'var(--accent-green)';

  return (
    <div className="app-shell">
      <Navbar
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        backendStatus={backendStatus}
      />

      <main className="main-container">
        <header className="dashboard-header">
          <div className="header-content">
            <h2>Security &amp; Operational Intelligence</h2>
            <p>
              Stream system, SSH, and web logs to detect brute-force attacks, injection probes, infrastructure faults,
              and high-risk IP sources in real time.
            </p>
          </div>
          <div className="header-status-card">
            <span className="status-label">Overall Risk Status</span>
            <div className="status-indicator">
              <span className="dot pulse" style={{ backgroundColor: statusColor }} />
              <span>{formatStatusLabel(currentReport?.overallStatus)}</span>
            </div>
          </div>
        </header>

        <UploadPanel
          isLoading={isAnalyzing}
          onUploadFile={handleUploadFile}
          onAnalyzeText={handleAnalyzeText}
          onRunSample={handleRunSample}
        />

        {toast && (
          <div className={`status-toast toast-${toast.type}`} role="status">
            {toast.type === 'error' ? (
              <AlertCircle size={16} />
            ) : toast.type === 'success' ? (
              <CheckCircle2 size={16} />
            ) : (
              <Info size={16} />
            )}
            <span>{toast.message}</span>
          </div>
        )}

        <KpiGrid report={currentReport} stats={stats} />

        <AnalyticsCharts report={currentReport} theme={theme} />

        <ThreatInsights report={currentReport} />

        <SuspiciousIpTable report={currentReport} onNotify={showToast} />

        <HistoryPanel
          items={historyItems}
          selectedReportId={currentReport?.id ?? null}
          page={historyPage}
          totalPages={historyTotalPages}
          totalElements={historyTotalElements}
          statusFilter={statusFilter}
          searchQuery={searchQuery}
          isLoading={isHistoryLoading}
          onSearchChange={(val) => {
            setSearchQuery(val);
            setHistoryPage(0);
          }}
          onStatusFilterChange={(val) => {
            setStatusFilter(val);
            setHistoryPage(0);
          }}
          onPageChange={setHistoryPage}
          onRefresh={loadWorkspaceData}
          onSelectReport={handleSelectReport}
          onDeleteReport={handleDeleteReport}
        />
      </main>

      <footer className="footer">
        <p>
          &copy; {new Date().getFullYear()} Smart Log Analyzer Enterprise · Spring Boot 3.4 &amp; React 19
        </p>
      </footer>
    </div>
  );
}

export default App;
