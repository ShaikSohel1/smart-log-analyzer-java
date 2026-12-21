import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, Download, Loader2, ArrowRight } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';
import { Reveal } from '../components/common/Reveal';
import { SAMPLE_LOGS } from '../data/sampleLogs';
import { useAnalyzer } from '../context/AnalyzerContext';

export function UploadPage() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const { analyzeFile, loadSample, loading, error } = useAnalyzer();
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    const result = await analyzeFile(file);
    if (result) navigate('/dashboard');
  };

  const handleLoadSample = async (sample) => {
    const result = await loadSample(sample);
    if (result) navigate('/dashboard');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Ingest · Upload Log"
        title="Upload a server log to surface threats."
        description="Drop any .log, .txt, or .out file (up to 10 MB) or launch directly with one of our realistic documentation-safe sample datasets."
      />

      <div className="mx-auto max-w-[1000px] px-4 py-14 sm:px-6 lg:px-8">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFile(e.dataTransfer?.files?.[0]);
          }}
          className={`flex flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-16 text-center transition-colors ${
            dragging
              ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20'
              : 'border-neutral-300 bg-neutral-50/70 dark:border-neutral-700 dark:bg-neutral-900/40'
          }`}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-neutral-200 bg-white text-neutral-800 shadow-sm dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100">
            {loading ? (
              <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
            ) : (
              <Upload className="h-6 w-6" />
            )}
          </div>
          <h2 className="mt-5 font-['Space_Grotesk','Inter',sans-serif] text-xl font-medium text-neutral-950 dark:text-white">
            {loading ? 'Analyzing log stream...' : 'Drag & drop your log file here'}
          </h2>
          <p className="mt-1.5 text-sm text-neutral-500 dark:text-neutral-400">
            Supports Spring Boot, Nginx combined, and Java microservice logs (`.log`, `.txt`, `.out`, max 10 MB)
          </p>

          <input
            ref={inputRef}
            type="file"
            accept=".log,.txt,.out"
            className="sr-only"
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-6 rounded-full bg-neutral-950 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          >
            Browse file
          </button>

          {error && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </div>
          )}
        </div>

        {/* 1-Click Sample File Loaders */}
        <Reveal>
        <div className="mt-12">
          <div className="mb-4 flex items-baseline justify-between">
            <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
              Or try a realistic sample file
            </h3>
            <span className="font-mono text-[11px] text-neutral-400">public/samples/</span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {SAMPLE_LOGS.map((sample) => (
              <div
                key={sample.id}
                className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5 transition-colors duration-150 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900/40 dark:hover:border-neutral-700"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-neutral-500">
                      <FileText className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                      {sample.format}
                    </span>
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5 font-mono text-[10px] tabular-nums text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                      {sample.lineCount} lines
                    </span>
                  </div>
                  <h4 className="mt-3 text-sm font-semibold text-neutral-950 dark:text-white">
                    {sample.title}
                  </h4>
                  <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                    {sample.summary}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleLoadSample(sample)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-neutral-950 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
                  >
                    Analyze
                    <ArrowRight className="h-3 w-3" />
                  </button>
                  <a
                    href={sample.path}
                    download={sample.filename}
                    aria-label={`Download ${sample.filename}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
        </Reveal>
      </div>
    </div>
  );
}
