import { Activity, Code2, Moon, ShieldCheck, Sun } from 'lucide-react';
import { API_BASE_URL } from '../api/client';
import { getSwaggerDocsUrl } from '../utils/formatters';

export function Navbar({ theme, onToggleTheme, backendStatus }) {
  const swaggerUrl = getSwaggerDocsUrl(API_BASE_URL);

  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <ShieldCheck size={22} />
          </div>
          <div className="brand-text">
            <h1>Smart Log Analyzer</h1>
            <span className="badge-enterprise">ENTERPRISE SOC v2.0</span>
          </div>
        </div>

        <div className="nav-actions">
          <div
            className={`health-pill ${
              backendStatus === 'UP' ? 'health-up' : backendStatus === 'DOWN' ? 'health-down' : 'health-checking'
            }`}
            title="Live Spring Boot Actuator Health"
          >
            <Activity size={14} />
            <span>
              API: {backendStatus === 'UP' ? 'Operational' : backendStatus === 'DOWN' ? 'Offline' : 'Checking...'}
            </span>
          </div>

          <a href={swaggerUrl} target="_blank" rel="noreferrer" className="nav-link">
            <Code2 size={15} />
            <span>API Docs</span>
          </a>

          <button
            type="button"
            className="btn-icon"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title="Toggle Theme"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>
    </nav>
  );
}
