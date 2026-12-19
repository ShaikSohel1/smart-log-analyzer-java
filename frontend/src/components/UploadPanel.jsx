import { useRef, useState } from 'react';
import { CloudUpload, FileCode2, FileText, Play, Upload, X, Zap } from 'lucide-react';
import { formatBytes } from '../utils/formatters';

const SAMPLE_PASTE_PLACEHOLDER = `2026-08-02 09:15:01 INFO [AuthService] Server initialized
2026-08-02 09:15:10 ERROR [DatabasePool] Connection timeout on primary pool
2026-08-02 09:15:12 Failed password for invalid user root from 198.51.100.45 port 44120 ssh2`;

export function UploadPanel({ isLoading, onUploadFile, onAnalyzeText, onRunSample }) {
  const [mode, setMode] = useState('file');
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [pasteName, setPasteName] = useState('pasted-incident.log');
  const [pasteContent, setPasteContent] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChosen = (file) => {
    if (!file) return;
    setSelectedFile(file);
    onUploadFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (isLoading) return;
    const file = e.dataTransfer.files?.[0];
    handleFileChosen(file);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmitText = (e) => {
    e.preventDefault();
    if (!pasteContent.trim() || isLoading) return;
    onAnalyzeText(pasteName.trim() || 'pasted-logs.log', pasteContent);
  };

  return (
    <section className="upload-section">
      <div className="mode-tabs" role="tablist" aria-label="Log input mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'file'}
          className={`mode-tab ${mode === 'file' ? 'active' : ''}`}
          onClick={() => setMode('file')}
        >
          <Upload size={15} />
          Upload Log File
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'paste'}
          className={`mode-tab ${mode === 'paste' ? 'active' : ''}`}
          onClick={() => setMode('paste')}
        >
          <FileCode2 size={15} />
          Paste Raw Logs
        </button>
      </div>

      {mode === 'file' ? (
        <div
          className={`upload-card ${isDragging ? 'dragover' : ''}`}
          onDragEnter={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setIsDragging(false);
          }}
          onDrop={handleDrop}
        >
          <div className="upload-icon-wrapper">
            <CloudUpload size={28} />
          </div>
          <h3>Drag &amp; Drop Log File Here</h3>
          <p className="upload-hint">
            Supports <code>.log</code>, <code>.txt</code>, <code>.out</code> (Max size: 10 MB, plain text verified)
          </p>

          <div className="upload-controls">
            <label htmlFor="logFileInput" className={`btn btn-primary ${isLoading ? 'btn-disabled' : ''}`}>
              <Upload size={15} />
              {isLoading ? 'Analyzing...' : 'Browse File'}
            </label>
            <input
              ref={fileInputRef}
              id="logFileInput"
              type="file"
              accept=".log,.txt,.out"
              disabled={isLoading}
              onChange={(e) => handleFileChosen(e.target.files?.[0])}
            />

            <button
              type="button"
              className="btn btn-secondary"
              disabled={isLoading}
              onClick={onRunSample}
            >
              <Zap size={15} />
              Run Sample Log
            </button>
          </div>

          {selectedFile && (
            <div className="file-preview-bar">
              <FileText size={14} />
              <span>{selectedFile.name}</span>
              <span className="muted-text">({formatBytes(selectedFile.size)})</span>
              <button
                type="button"
                className="btn-clear"
                onClick={handleClearFile}
                aria-label="Clear selected file"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {isLoading && (
            <div className="progress-bar-container" aria-label="Analyzing log file">
              <div className="progress-bar indeterminate" />
            </div>
          )}
        </div>
      ) : (
        <form className="paste-card" onSubmit={handleSubmitText}>
          <div className="paste-header">
            <div className="paste-name-group">
              <label htmlFor="pasteFileName">Report Label</label>
              <input
                id="pasteFileName"
                type="text"
                value={pasteName}
                onChange={(e) => setPasteName(e.target.value)}
                placeholder="incident-snippet.log"
                maxLength={120}
              />
            </div>
            <div className="paste-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={isLoading}
                onClick={onRunSample}
              >
                <Zap size={14} />
                Run Sample Log
              </button>
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={isLoading || !pasteContent.trim()}
              >
                <Play size={14} />
                {isLoading ? 'Analyzing...' : 'Analyze Snippet'}
              </button>
            </div>
          </div>
          <textarea
            className="paste-textarea"
            rows={7}
            value={pasteContent}
            onChange={(e) => setPasteContent(e.target.value)}
            placeholder={SAMPLE_PASTE_PLACEHOLDER}
            disabled={isLoading}
          />
        </form>
      )}
    </section>
  );
}
