# 🛡️ Smart Log Analyzer (Enterprise SOC v2.0)

[![Java 21](https://img.shields.io/badge/Java-21-orange.svg)](https://www.oracle.com/java/)
[![Spring Boot 3.4.3](https://img.shields.io/badge/Spring%20Boot-3.4.3-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![React 19](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/Database-Supabase%20PostgreSQL-blue.svg)](https://supabase.com/)
[![Render](https://img.shields.io/badge/Backend-Render-black.svg)](https://render.com/)
[![Vercel](https://img.shields.io/badge/Frontend-Vercel-black.svg)](https://vercel.com/)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)

A production-ready enterprise security log parsing and threat intelligence platform built with **Java 21**, **Spring Boot 3.4.3**, **Spring Security** (stateless headers + per-IP rate limiting), **Spring Data JPA**, **Spring Boot Actuator**, **Supabase PostgreSQL**, **OpenAPI 3**, **Docker Compose**, and a **React 19 + Vite** Security Operations Dashboard.

---

## 🏗️ Project Architecture

- **Frontend (`frontend/`)**: React 19 + Vite single-page SOC dashboard deployed on **Vercel** (or served via Nginx in Docker).
- **Backend (`backend/`)**: Java 21 Spring Boot 3.4.3 REST API deployed on **Render** via multi-stage Docker build.
- **Database**: **Supabase PostgreSQL** in production (`log_reports` & `log_report_ip_findings`), local PostgreSQL in Docker Compose, and isolated **H2** in-memory DB for `dev` / `test` profiles.

```text
loganalyzer/
├── frontend/                 # React 19 + Vite SOC Dashboard (Vercel / Nginx)
│   ├── src/
│   │   ├── api/client.js
│   │   ├── components/       # Navbar, UploadPanel, KpiGrid, AnalyticsCharts, ThreatInsights, SuspiciousIpTable, HistoryPanel
│   │   ├── styles/app.css
│   │   └── utils/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── vercel.json
├── backend/                  # Spring Boot 3.4.3 REST Engine (Render)
│   ├── src/main/java/com/sohel/loganalyzer/
│   ├── src/main/resources/
│   ├── src/test/java/
│   ├── Dockerfile
│   ├── mvnw
│   └── pom.xml
├── docs/                     # API, Architecture, Deployment & Log Format Specs
├── .github/workflows/ci.yml  # Automated Backend + Frontend CI Pipeline
├── docker-compose.yml        # Full-stack Postgres + Backend + Frontend Compose
└── render.yaml               # Render Blueprint
```

---

## 🌟 Key Capabilities

- **Multi-Format Threat Detection**: Parses SSH/PAM auth logs, application severity logs (`INFO`, `WARN`, `ERROR`, `FATAL`/`CRITICAL`), and HTTP/web access logs (`401`/`403`/`5xx`), detecting SQL injection, path traversal, XSS probes, and privileged account targeting.
- **IPv4 & IPv6 Risk Engine**: Extracts IPv4 and IPv6 addresses, correlates targeted usernames, and classifies suspicious sources (`> 5` failed attempts) into **CRITICAL**, **HIGH**, **MEDIUM**, and **LOW** risk tiers with mitigation guidance.
- **Persisted Full-Detail Reports**: Stores report metadata, serialized threat findings/timeline buckets, and per-IP findings (`log_report_ip_findings`) so historical reports reload with full charts and threat tables.
- **Production Hardening**: Binary file rejection (NUL-byte inspection), filename sanitization, per-IP sliding-window API rate limiting (`X-RateLimit-*`, `429`), security headers, graceful shutdown, and `/actuator/health` probes.
- **Interactive React Dashboard**: Drag-and-drop upload, inline raw log paste mode, live API health indicator, Chart.js severity/risk/timeline charts, searchable/sortable IP threat table, JSON & formula-safe CSV export, and paginated/searchable history management.

---

## 📡 REST API Overview

All `/api/logs/*` endpoints return a standardized `ApiResponse<T>` envelope:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/logs/analyze` | Upload `.log`, `.txt`, `.out` multipart file (max 10 MB) |
| `POST` | `/api/logs/analyze-text` | Analyze inline JSON log snippet (`{ fileName, content }`) |
| `GET` | `/api/logs/sample` | Run analysis on built-in `sample.log` |
| `GET` | `/api/logs/history` | Recent reports (`?status=&search=&limit=10`) |
| `GET` | `/api/logs/history/paged` | Paginated history (`?page=0&size=10&status=&search=`) |
| `GET` | `/api/logs/history/{id}` | Full report details with IP findings, timeline & threat insights |
| `DELETE` | `/api/logs/history/{id}` | Delete a stored report and its findings |
| `GET` | `/api/logs/stats` | Aggregate workspace telemetry across all stored reports |
| `GET` | `/actuator/health` | Spring Boot liveness & readiness health probe |

---

## 🚀 Local Quick Start

### Option A: Local Dev (H2 + Vite Hot Reload)
1. **Start Backend** (`dev` profile uses H2 in-memory DB with no external credentials):
   ```bash
   cd backend
   ./mvnw test
   ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
   ```
2. **Start Frontend** (proxies `/api` and `/actuator` to `http://localhost:8080`):
   ```bash
   cd frontend
   npm install
   npm test
   npm run dev
   ```
   Open `http://localhost:5173`.

### Option B: Full-Stack Docker Compose (PostgreSQL + Backend + Frontend)
```bash
docker compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API & Swagger UI: `http://localhost:8080/swagger-ui.html`

---

## 🌐 Cloud Deployment

See [`docs/deployment.md`](file:///Users/shaiksohel/Downloads/loganalyzer/docs/deployment.md) for Vercel (Frontend) + Render (Backend) + Supabase (PostgreSQL) configuration.
