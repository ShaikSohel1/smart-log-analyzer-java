import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useTheme } from '../hooks/useTheme';
import { SAMPLE_LOGS, getSampleById } from '../data/sampleLogs';
import {
  analyzeFileWithApi,
  analyzeSampleByMeta,
  parseLogTextLocally,
} from '../utils/logParserClient';

const AnalyzerContext = createContext(null);

export function AnalyzerProvider({ children }) {
  const { theme, setTheme } = useTheme();
  const [activeSampleId, setActiveSampleId] = useState(SAMPLE_LOGS[0].id);
  const [report, setReport] = useState(null);
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadSample = useCallback(async (sampleOrId) => {
    const meta = typeof sampleOrId === 'string' ? getSampleById(sampleOrId) : sampleOrId || SAMPLE_LOGS[0];
    setActiveSampleId(meta.id);
    setLoading(true);
    setError('');
    try {
      const { text, report: parsed } = await analyzeSampleByMeta(meta);
      setRawText(text);
      setReport(parsed);
      return parsed;
    } catch (err) {
      setError(err?.message || 'Unable to load sample log.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const analyzeFile = useCallback(async (file) => {
    setLoading(true);
    setError('');
    try {
      const text = await file.text();
      const parsed = await analyzeFileWithApi(file);
      setRawText(text);
      setReport(parsed);
      return parsed;
    } catch (err) {
      setError(err?.message || 'Unable to analyze log file.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const analyzeSnippet = useCallback((text, fileName = 'snippet.log') => {
    setError('');
    setRawText(text);
    const parsed = parseLogTextLocally(text, fileName);
    setReport(parsed);
    return parsed;
  }, []);

  // Preload initial sample silently so subpages always have real metrics ready
  useEffect(() => {
    if (!report) {
      loadSample(SAMPLE_LOGS[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AnalyzerContext.Provider
      value={{
        theme,
        setTheme,
        activeSampleId,
        setActiveSampleId,
        report,
        rawText,
        loading,
        error,
        loadSample,
        analyzeFile,
        analyzeSnippet,
      }}
    >
      {children}
    </AnalyzerContext.Provider>
  );
}

export function useAnalyzer() {
  const ctx = useContext(AnalyzerContext);
  if (!ctx) {
    throw new Error('useAnalyzer must be used inside AnalyzerProvider');
  }
  return ctx;
}
