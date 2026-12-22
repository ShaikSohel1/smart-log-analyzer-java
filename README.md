# Logpulse — Smart Log Analyzer

[![Java 21](https://img.shields.io/badge/Java-21-orange.svg)](https://www.oracle.com/java/)
[![Spring Boot 3.4.3](https://img.shields.io/badge/Spring%20Boot-3.4.3-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![React 18](https://img.shields.io/badge/React-18-61dafb.svg)](https://react.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8.svg)](https://tailwindcss.com/)
[![Neon PostgreSQL](https://img.shields.io/badge/Database-Neon%20PostgreSQL-blue.svg)](https://neon.tech/)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://github.com/ShaikSohel1/smart-log-analyzer-java)

**Smart log analyzer for catching errors and threats fast.**

Logpulse pairs a layered **Java 21 + Spring Boot 3.4.3** REST backend with a multi-page **React (Vite + Tailwind CSS v4)** editorial frontend. Upload raw server logs (`.log`, `.txt`, `.out`) or explore immediately with **no login wall** using three realistic, RFC 5737 documentation-safe sample datasets.

---

## Key Features

- **No-Login-Wall Demo Flow** — Explore live KPIs, severity breakdowns, anomaly trends, raw-vs-JSON previews, and suspicious IP tables immediately on first visit. When the backend is unreachable, the frontend parses logs cleanly client-side with zero external API dependencies.
- **Line-by-Line Streaming Parser** — Spring Boot reads uploaded UTF-8 streams through `BufferedReader` with zero temporary disk writes (`StandardLogParserServiceImpl`).
- **Deterministic Threat Scoring** — Flags suspicious IPv4 addresses exceeding threshold rules (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`) and computes overall system health (`NORMAL`, `ELEVATED_RISK`, `CRITICAL_ALERT`).
- **Multi-Format Sample Datasets** — Three built-in datasets served from `frontend/public/samples/` covering Spring Boot auth attacks, Nginx 5xx spikes, and mixed Java microservice exceptions.
- **Multi-Page Editorial UI** — Plain React (`.jsx`/`.js`) + `react-router-dom` + Tailwind CSS utility classes with a **Light / Dark / System** segmented theme toggle persisted in `localStorage` (`sla-theme`), waterfall route transitions, and scroll-reveal fade animations respecting `prefers-reduced-motion`.
- **PostgreSQL Persistence & OpenAPI 3** — Stores report history via Spring Data JPA (**Neon PostgreSQL** pooled DB in production, H2 in tests/dev) with interactive Swagger UI at `/swagger-ui.html`.

---

## Repository Structure

```text
smart-log-analyzer-java/
├── frontend/                         # React + Vite + Tailwind CSS v4 (Vercel)
│   ├── public/
│   │   ├── favicon.svg / .ico / .png # Logpulse brand favicons
│   │   └── samples/                  # Downloadable sample .log datasets
│   │       ├── spring-boot-auth-attack.log   (120 lines)
│   │       ├── nginx-traffic-spike.log       (120 lines)
│   │       └── app-errors-mixed.log          (101 lines)
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/               # Logo, PageHeader, Reveal
│   │   │   ├── landing/              # Navbar, Hero, DashboardMockup, ThemeToggle, etc.
│   │   │   └── layout/               # Layout, PageTransition, ReverseWaterfallTransition
│   │   ├── context/AnalyzerContext.jsx
│   │   ├── data/                     # landingData.js, sampleLogs.js
│   │   ├── hooks/useTheme.js
│   │   ├── pages/                    # 12 dedicated route pages
│   │   ├── utils/logParserClient.js  # Multi-format client parser & API bridge
│   │   ├── App.jsx
│   │   ├── index.css                 # Tailwind v4 directives only
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json                   # SPA rewrite rules
│   └── vite.config.js                # Proxies /api, /swagger-ui.html, /v3/api-docs
├── backend/                          # Java 17 + Spring Boot 3.4 (Render Docker)
│   ├── src/main/java/com/sohel/loganalyzer/
│   │   ├── config/                   # OpenAPI configuration
│   │   ├── controller/               # LogAnalyzerController
│   │   ├── dto/                      # ApiResponse<T>, DTOs
│   │   ├── exception/                # GlobalExceptionHandler & custom exceptions
│   │   ├── model/                    # LogReport entity & LogAnalysisResult
│   │   ├── repository/               # LogReportRepository (JPA)
│   │   ├── security/                 # SecurityConfig (CORS, permitAll rules)
│   │   ├── service/impl/             # StandardLogParserServiceImpl, IpRiskEvaluatorServiceImpl
│   │   ├── util/                     # IpUtils, ByteArrayMultipartFile
│   │   └── validation/               # LogFileValidator
│   ├── src/main/resources/application.properties
│   ├── Dockerfile
│   ├── pom.xml
│   ├── mvnw
│   └── .env.example
├── docs/
│   ├── api.md
│   ├── architecture.md
│   ├── deployment.md
│   └── log-formats.md
├── legacy/                           # Original standalone console prototype (kept for reference)
├── docker-compose.yml
├── render.yaml
└── sample.log                        # Built-in backend sample for GET /api/logs/sample
```

---

## Frontend Route Map

| Route | Page | Description |
| :--- | :--- | :--- |
| `/` | `HomePage.jsx` | Editorial landing page, interactive hero, dashboard preview, pipeline, demo, CTA |
| `/docs` | `DocsPage.jsx` | Sticky-sidebar docs: Quick Start, log formats, REST API summary, sample downloads |
| `/features/security-overview` | `SecurityOverviewPage.jsx` | Live KPIs, severity bar, anomaly area charts, and suspicious IP list |
| `/features/pipeline` | `PipelinePage.jsx` | 4-stage pipeline explorer (`Ingest`, `Detect`, `Visualize`, `Secure`) with real excerpts |
| `/features/live-demo` | `LiveDemoPage.jsx` | Switch between all 3 `.log` datasets (`Raw .log` / `Parsed JSON`) |
| `/rules/threat-alerts` | `ThreatAlertsPage.jsx` | Brute-force & probe rules with interactive `Dismiss` / `Flag IP` triage |
| `/rules/ip-risk-matrix` | `IpRiskMatrixPage.jsx` | `LOW`, `MEDIUM`, `HIGH`, and `CRITICAL` scoring tiers & sample records |
| `/rules/api-docs` | `ApiReferencePage.jsx` | OpenAPI-style endpoint reference with copyable `curl` requests & responses |
| `/architecture` | `ArchitecturePage.jsx` | Layered Spring Boot backend flow & decoupled frontend overview |
| `/upload` | `UploadPage.jsx` | Drag-and-drop `.log`/`.txt`/`.out` upload page + 1-click sample loaders |
| `/dashboard` | `DashboardPage.jsx` | Full interactive dashboard workspace with dark icon rail & searchable IP table |
| `*` | `NotFoundPage.jsx` | Minimal 404 page |

---

## REST API Overview

All responses use the `ApiResponse<T>` envelope:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/logs/analyze` | Upload `.log`, `.txt`, or `.out` (max 10 MB) as `multipart/form-data` (`file`) |
| `GET` | `/api/logs/sample` | Analyze the built-in `sample.log` |
| `GET` | `/api/logs/history` | Retrieve the 10 most recent persisted report summaries |
| `GET` | `/api/logs/history/{id}` | Fetch detailed report by database ID |

---

## Local Setup

### 1. Frontend (`frontend/`)
```bash
cd frontend
cp .env.example .env       # Optional: leave VITE_API_BASE_URL empty to use Vite dev proxy
npm install
npm run dev                # http://localhost:5173
npm run build              # Production bundle -> frontend/dist/
```

### 2. Backend (`backend/`)
Requires **Java 21+** and a PostgreSQL database (**Neon PostgreSQL** pooled endpoint or local Postgres):

```bash
cd backend
cp .env.example .env       # Fill in SPRING_DATASOURCE_URL, SPRING_DATASOURCE_USERNAME, SPRING_DATASOURCE_PASSWORD
set -a && source .env && set +a
mvn test                   # Run unit tests (uses H2 in-memory DB)
mvn spring-boot:run        # http://localhost:8080 (Swagger UI: /swagger-ui.html)
```

*(For local development with zero external database, run `mvn spring-boot:run -Dspring-boot.run.profiles=dev` to use H2 in-memory DB.)*

### Environment Variables

**Frontend (`frontend/.env`):**
- `VITE_API_BASE_URL` — Base URL of your Spring Boot API (leave empty or `http://localhost:8080` in local dev; set to your Render/Railway backend URL on Vercel).

**Backend (`backend/src/main/resources/application.properties`):**
- `PORT` — HTTP port (default `8080`)
- `FRONTEND_URL` — Allowed CORS origin (e.g. your Vercel deployment URL)
- `SPRING_DATASOURCE_URL` — Neon pooled JDBC URL (`jdbc:postgresql://ep-your-project-pooler.region.aws.neon.tech/neondb?sslmode=require`)
- `SPRING_DATASOURCE_USERNAME` — Neon database username
- `SPRING_DATASOURCE_PASSWORD` — Neon database password (single-quote if it contains special shell characters)
- `SPRING_JPA_DDL_AUTO` — Hibernate schema mode (`update` for initial sync, switch to `validate` for production once schema is verified)

*(Do not include `channel_binding=require` in the JDBC URL if your PostgreSQL driver rejects it. See [`docs/deployment.md`](docs/deployment.md) for Vercel + Render/Railway setup.)*
