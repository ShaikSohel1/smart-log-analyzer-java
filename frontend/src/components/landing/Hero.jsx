import { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  ChevronRight,
  FileText,
  ShieldCheck,
  Terminal,
  Server,
  Globe,
  KeyRound,
  Upload,
  Play,
  Loader2,
} from 'lucide-react';
import { SAMPLE_LOGS, loadSampleLog } from '../../data/sampleLogs';

const STATUS_PHRASES = [
  '0 unreviewed critical spikes.',
  '4 suspicious IPs isolated.',
  'Streaming UTF-8 lines in O(1) RAM.',
];

export function Hero({
  onAnalyzeFile,
  onAnalyzeSampleText,
  onLoadSample,
  onJumpToDemo,
}) {
  const [activeTab, setActiveTab] = useState('upload');
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedPreset, setSelectedPreset] = useState(null);
  const [pasteInput, setPasteInput] = useState('');
  const [presetLoading, setPresetLoading] = useState(false);
  const [presetError, setPresetError] = useState('');
  const [phraseIndex, setPhraseIndex] = useState(0);
  const fileRef = useRef(null);

  useEffect(() => {
    const id = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % STATUS_PHRASES.length);
    }, 3400);
    return () => clearInterval(id);
  }, []);

  const handleSelectPreset = async (sample) => {
    setActiveTab('paste');
    setSelectedPreset(sample);
    setPresetLoading(true);
    setPresetError('');
    try {
      const text = await loadSampleLog(sample.path);
      const preview = text.split(/\r?\n/).filter(Boolean).slice(0, 6).join('\n');
      setPasteInput(preview);
    } catch (err) {
      setPresetError(err?.message || 'Failed to load sample.');
    } finally {
      setPresetLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (activeTab === 'upload') {
      if (selectedFile) {
        onAnalyzeFile(selectedFile);
      } else if (fileRef.current) {
        fileRef.current.click();
      }
      return;
    }

    if (selectedPreset) {
      onLoadSample(selectedPreset);
    } else if (pasteInput.trim()) {
      onAnalyzeSampleText(pasteInput.trim());
    } else {
      onLoadSample(SAMPLE_LOGS[0]);
    }
  };

  return (
    <section id="top" className="relative overflow-hidden bg-white dark:bg-neutral-950">
      {/* Subtle full-bleed architectural hairline grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-[size:80px_80px] opacity-80 [mask-image:radial-gradient(ellipse_90%_85%_at_50%_20%,#000_65%,transparent_100%)] dark:bg-[linear-gradient(to_right,#171717_1px,transparent_1px),linear-gradient(to_bottom,#171717_1px,transparent_1px)] dark:opacity-90"
      />

      <div className="relative mx-auto max-w-[1320px] px-4 pb-8 pt-14 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left column (~65% -> 8/12) */}
          <div className="lg:col-span-8">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              Logpulse · Smart Log Analyzer
            </div>
            <h1 className="max-w-3xl font-['Space_Grotesk','Inter',sans-serif] text-4xl font-medium leading-[1.05] tracking-tight text-neutral-950 sm:text-5xl md:text-6xl dark:text-white">
              Server logs that surface threats before they escalate.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg dark:text-neutral-400">
              Ingest raw application and auth logs in one workspace. Detect error spikes, flag
              failed login bursts, and isolate suspicious IP activity with Spring Boot speed.
            </p>

            {/* Tabbed Quick-Start Box */}
            <div className="mt-8 max-w-xl">
              {/* Top tab strip sitting flush on the rounded card */}
              <div className="flex items-end gap-1 pl-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('upload')}
                  className={`rounded-t-xl border border-b-0 px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                    activeTab === 'upload'
                      ? 'relative z-10 -mb-px border-neutral-200 bg-white text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white'
                      : 'border-transparent bg-transparent text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
                  }`}
                >
                  Upload .log file
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('paste')}
                  className={`flex items-center gap-2 rounded-t-xl border border-b-0 px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                    activeTab === 'paste'
                      ? 'relative z-10 -mb-px border-neutral-200 bg-white text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white'
                      : 'border-transparent bg-transparent text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
                  }`}
                >
                  <span>Paste sample</span>
                  <span className="hidden items-center -space-x-1 sm:inline-flex" aria-hidden="true">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full border border-neutral-200 bg-emerald-50 text-emerald-700 dark:border-neutral-700 dark:bg-emerald-950 dark:text-emerald-300">
                      <Server className="h-2.5 w-2.5" />
                    </span>
                    <span className="flex h-4 w-4 items-center justify-center rounded-full border border-neutral-200 bg-sky-50 text-sky-700 dark:border-neutral-700 dark:bg-sky-950 dark:text-sky-300">
                      <Globe className="h-2.5 w-2.5" />
                    </span>
                    <span className="flex h-4 w-4 items-center justify-center rounded-full border border-neutral-200 bg-amber-50 text-amber-700 dark:border-neutral-700 dark:bg-amber-950 dark:text-amber-300">
                      <KeyRound className="h-2.5 w-2.5" />
                    </span>
                  </span>
                </button>
              </div>

              {/* Card Body */}
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl rounded-tl-none border border-neutral-200 bg-white p-2.5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
              >
                {activeTab === 'upload' ? (
                  <div className="flex items-center gap-2 rounded-xl border border-neutral-200/80 bg-neutral-50/60 p-1.5 pl-3 dark:border-neutral-800 dark:bg-neutral-950/60">
                    <FileText className="h-4 w-4 shrink-0 text-neutral-400" />
                    <input
                      ref={fileRef}
                      type="file"
                      accept=".log,.txt,.out"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setSelectedFile(f);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="flex min-w-0 flex-1 items-center gap-2 py-1.5 text-left text-sm text-neutral-500 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                    >
                      <span className="truncate font-mono text-xs sm:text-[13px]">
                        {selectedFile
                          ? `${selectedFile.name} (${(selectedFile.size / 1024).toFixed(1)} KB)`
                          : 'Choose .log, .txt, or .out (max 10 MB)'}
                      </span>
                    </button>
                    {!selectedFile && (
                      <Upload className="mr-1 hidden h-3.5 w-3.5 text-neutral-400 sm:block" />
                    )}
                    <button
                      type="submit"
                      aria-label="Analyze selected log file"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition-colors hover:bg-blue-700"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-end gap-2 rounded-xl border border-neutral-200/80 bg-neutral-50/60 p-2 pl-3 dark:border-neutral-800 dark:bg-neutral-950/60">
                      <textarea
                        rows={pasteInput ? 3 : 1}
                        value={pasteInput}
                        onChange={(e) => {
                          setPasteInput(e.target.value);
                          setSelectedPreset(null);
                        }}
                        placeholder="Paste raw log lines or pick a preset below..."
                        className="min-w-0 flex-1 resize-none bg-transparent py-1 font-mono text-[11px] leading-relaxed text-neutral-900 placeholder:text-neutral-400 focus:outline-none sm:text-xs dark:text-neutral-100 dark:placeholder:text-neutral-500"
                      />
                      <button
                        type="submit"
                        disabled={presetLoading}
                        aria-label="Analyze sample log"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
                      >
                        {presetLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    {presetError && (
                      <p className="px-1 text-[11px] text-rose-600 dark:text-rose-400">
                        {presetError}
                      </p>
                    )}
                    {selectedPreset && (
                      <div className="flex items-center justify-between px-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                        <span>
                          Loaded preview from{' '}
                          <span className="font-mono text-neutral-700 dark:text-neutral-200">
                            {selectedPreset.filename}
                          </span>{' '}
                          ({selectedPreset.lineCount} lines total)
                        </span>
                        <span className="text-blue-600 dark:text-blue-400">Press → to analyze</span>
                      </div>
                    )}
                  </div>
                )}

                {/* 3 Clickable Preset Pills */}
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-neutral-100 pt-2.5 dark:border-neutral-800">
                  <span className="px-1 text-[11px] font-medium text-neutral-400">Presets:</span>
                  {SAMPLE_LOGS.map((sample) => {
                    const active = activeTab === 'paste' && selectedPreset?.id === sample.id;
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => handleSelectPreset(sample)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          active
                            ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                            : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:border-neutral-600'
                        }`}
                      >
                        {sample.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </form>

              <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 pl-1">
                <button
                  type="button"
                  onClick={() => handleSelectPreset(SAMPLE_LOGS[0])}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                >
                  Or try with sample server logs
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Right column (~35% -> 4/12): Floating live monitor badge */}
          <div className="flex flex-col items-center justify-center lg:col-span-4">
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border border-neutral-200 bg-gradient-to-b from-white to-neutral-100 shadow-sm dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950">
                  <ShieldCheck className="h-9 w-9 text-neutral-900 dark:text-neutral-100" strokeWidth={1.6} />
                </div>
                <span className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-neutral-700 text-white shadow-sm dark:border-neutral-950 dark:bg-neutral-800">
                  <Terminal className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <span>Analyzer Online</span>
              </div>

              <p className="mt-1.5 min-h-[28px] font-['Space_Grotesk','Inter',sans-serif] text-xl font-medium tracking-tight text-neutral-950 sm:text-2xl dark:text-white">
                {STATUS_PHRASES[phraseIndex]}
              </p>
            </div>
          </div>
        </div>

        {/* Floating Bottom-Right Preview Chip seated on top of Dashboard Mockup */}
        <div className="mt-10 flex justify-end lg:mt-12 lg:pr-8">
          <button
            type="button"
            onClick={onJumpToDemo}
            className="group relative z-20 -mb-5 flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-2.5 pr-4 text-left shadow-sm transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700"
          >
            <div className="relative flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-neutral-950 text-white dark:bg-neutral-800">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(59,130,246,0.45),transparent_70%)]" />
              <Terminal className="relative h-4 w-4 text-blue-300" />
              <span className="absolute bottom-1 left-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-neutral-950">
                <Play className="ml-0.5 h-2 w-2 fill-current" />
              </span>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                <span>Detection rule</span>
                <span className="text-neutral-300 dark:text-neutral-600">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Live
                </span>
              </div>
              <div className="mt-0.5 text-xs font-semibold text-neutral-950 group-hover:text-blue-600 sm:text-[13px] dark:text-white dark:group-hover:text-blue-400">
                Brute-force filter: 5+ failed logins / min
              </div>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
