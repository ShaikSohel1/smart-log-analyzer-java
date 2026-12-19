# 🏗️ System Architecture & Component Design

The **Smart Log Analyzer** platform uses a decoupled cloud-native architecture:

```text
                    USER BROWSER
                         │
                         ▼
             ┌──────────────────────┐
             │  Vercel / Nginx SPA  │
             │   React 19 + Vite    │
             └───────────┬──────────┘
                         │
                   HTTPS / REST
                         │
                         ▼
             ┌──────────────────────┐
             │   Render Container   │
             │ Spring Boot 3.4.3 /  │
             │       Java 21        │
             └───────────┬──────────┘
                         │
                   JDBC / HikariCP
                         │
                         ▼
             ┌──────────────────────┐
             │  Supabase PostgreSQL │
             │  log_reports &       │
             │  log_report_ip_      │
             │      findings        │
             └──────────────────────┘
```

---

## 🧩 Backend Package Structure

```text
com.sohel.loganalyzer
├── LoganalyzerApplication.java  # Entry point (@ConfigurationPropertiesScan)
├── config/                      # AnalyzerProperties & OpenApiConfig
├── controller/                  # LogAnalyzerController & RootController
├── dto/                         # ApiResponse, LogAnalysisResponseDto, ThreatFindingDto, TimelineBucketDto, etc.
├── exception/                   # GlobalExceptionHandler (@RestControllerAdvice)
├── model/                       # LogReport, LogReportIpFinding, LogAnalysisResult
├── repository/                  # LogReportRepository (EntityGraph, paginated search, aggregate stats)
├── security/                    # SecurityConfig (CORS, stateless headers) & RateLimitingFilter (429)
├── service/impl/                # StandardLogParserServiceImpl, IpRiskEvaluatorServiceImpl
├── util/                        # IpUtils (IPv4/IPv6, usernames, time buckets) & ByteArrayMultipartFile
└── validation/                  # LogFileValidator (size, extension, binary sniff, filename sanitization)
```

---

## 🛡️ Security & Reliability Controls

- **In-Memory Stream Processing**: Logs are read via `BufferedReader` without writing uploaded payloads to disk.
- **Upload Hardening**: Rejects NUL-byte binary payloads disguised as `.log` files and sanitizes filenames against traversal sequences.
- **Per-IP Rate Limiting**: Sliding-window filter protects `/api/**` endpoints with `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `429 Too Many Requests`.
- **Stateless Security Headers**: Enforces `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `X-Frame-Options: SAMEORIGIN`.
