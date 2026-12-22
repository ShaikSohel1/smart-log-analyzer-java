# System Architecture — Logpulse

**Logpulse** (`Logpulse — Smart Log Analyzer`) uses a decoupled architecture pairing a **Java 21 + Spring Boot 3.4.3** backend with a multi-page **React (Vite + Tailwind CSS v4)** frontend.

---

## Deployment Architecture

```text
                    USER BROWSER
                         │
                         ▼
             ┌───────────────────────┐
             │     Vercel Hosting    │
             │ React + Vite + TW v4  │
             └───────────┬───────────┘
                         │
                     HTTPS REST
                 (VITE_API_BASE_URL)
                         │
                         ▼
             ┌───────────────────────┐
             │ Render / Docker Host  │
             │  Spring Boot 3.4 API  │
             └───────────┬───────────┘
                         │
                   JDBC Protocol
                         │
                         ▼
             ┌───────────────────────┐
             │  PostgreSQL Database  │
             │   Neon PostgreSQL     │
             └───────────────────────┘
```

---

## Backend Component Layering

```text
com.sohel.loganalyzer
├── LoganalyzerApplication.java  # Entry point
├── config/                      # OpenAPI / Swagger configuration
├── controller/                  # LogAnalyzerController (/api/logs/*)
├── dto/                         # ApiResponse<T> envelope & DTOs
├── exception/                   # GlobalExceptionHandler & custom exceptions
├── model/                       # LogReport entity & LogAnalysisResult
├── repository/                  # LogReportRepository (Spring Data JPA)
├── security/                    # SecurityConfig (CORS, CSRF disabled, permitAll)
├── service/impl/                # StandardLogParserServiceImpl, IpRiskEvaluatorServiceImpl
├── util/                        # IpUtils IPv4 extractor & ByteArrayMultipartFile
└── validation/                  # LogFileValidator (extension & 10 MB limits)
```

---

## Frontend Structure & Routes

- **Stack**: Plain React 18 (`.jsx` / `.js`, no TypeScript), Vite 6, `react-router-dom`, `lucide-react`, Tailwind CSS v4 (zero custom CSS files).
- **Shared State**: `src/context/AnalyzerContext.jsx` persists theme, active sample ID, parsed reports, and raw log text across route transitions.
- **Theme System**: `src/hooks/useTheme.js` supports `light`, `dark`, and `system` modes persisted in `localStorage` (`sla-theme`), paired with a no-flash script in `index.html`.
- **Transitions**: `Layout.jsx` keeps `Navbar` and `Footer` static while `ReverseWaterfallTransition.jsx` (6-column downward left-to-right waterfall curtain, `pointer-events-none`, respects `prefers-reduced-motion`) and `PageTransition.jsx` animate `<main>` content. Scroll sections use `Reveal.jsx` (`IntersectionObserver`).
- **Routes**:
  - `/` (`HomePage`), `/docs` (`DocsPage`), `/architecture` (`ArchitecturePage`)
  - `/features/security-overview`, `/features/pipeline`, `/features/live-demo`
  - `/rules/threat-alerts`, `/rules/ip-risk-matrix`, `/rules/api-docs`
  - `/upload` (`UploadPage`), `/dashboard` (`DashboardPage`), `*` (`NotFoundPage`)

---

## End-to-End Log Analysis Pipeline

1. **Upload / Select**: Client uploads a `.log`/`.txt`/`.out` file to `POST /api/logs/analyze` or picks a sample from `frontend/public/samples/`.
2. **Validate**: `LogFileValidator` enforces allowed extensions and a 10 MB limit.
3. **Stream Parse**: `StandardLogParserServiceImpl` streams UTF-8 lines via `BufferedReader` directly from the `InputStream` (no temp disk writes).
4. **Score**: `IpRiskEvaluatorServiceImpl` assigns `LOW` / `MEDIUM` / `HIGH` / `CRITICAL` risk tiers and computes `NORMAL` / `ELEVATED_RISK` / `CRITICAL_ALERT`.
5. **Persist**: `LogReportRepository` saves summaries to PostgreSQL (`log_reports` table); tests run on H2 in-memory DB.
6. **Client Fallback**: When `VITE_API_BASE_URL` is unset or offline, `frontend/src/utils/logParserClient.js` parses Spring Boot, Nginx combined, and mixed Java stack traces locally for a seamless no-login-wall demo.
