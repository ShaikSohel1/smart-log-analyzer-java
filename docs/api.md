# REST API Specification — Logpulse

The Logpulse backend (`LogAnalyzerController`) exposes REST endpoints wrapped in a standardized `ApiResponse<T>` envelope:

```json
{
  "success": true,
  "message": "Operation response description",
  "status": 200,
  "timestamp": "2026-12-21T15:15:10.301",
  "data": { ... }
}
```

---

## Endpoints

### 1. Upload & Analyze Log File
- **Endpoint**: `POST /api/logs/analyze`
- **Consumes**: `multipart/form-data`
- **Produces**: `application/json`
- **Parameters**: `file` (required, max 10 MB, allowed extensions: `.log`, `.txt`, `.out`)

```json
{
  "success": true,
  "message": "Log file analyzed successfully.",
  "status": 200,
  "timestamp": "2026-12-21T15:15:10.301",
  "data": {
    "id": 14,
    "fileName": "spring-boot-auth-attack.log",
    "fileSize": 15074,
    "totalLogs": 120,
    "errors": 16,
    "errorCount": 16,
    "failedLogins": 24,
    "suspiciousIpCount": 3,
    "suspiciousIPs": {
      "203.0.113.42": 18,
      "198.51.100.17": 16
    },
    "ipActivities": [
      {
        "ipAddress": "203.0.113.42",
        "attemptCount": 18,
        "riskLevel": "CRITICAL",
        "recommendation": "Immediately block IP at firewall level and trigger incident response workflow."
      }
    ],
    "overallStatus": "CRITICAL_ALERT",
    "processedAt": "2026-12-21T15:15:10.298"
  }
}
```

Error response (`400 Bad Request` / `413 Payload Too Large`):
```json
{
  "success": false,
  "message": "Invalid file extension. Allowed extensions are .log, .txt, .out",
  "status": 400,
  "timestamp": "2026-12-21T15:15:10.301",
  "data": null
}
```

---

### 2. Analyze Built-In Sample Log
- **Endpoint**: `GET /api/logs/sample`
- **Produces**: `application/json`
- **Description**: Analyzes the repository's built-in `sample.log` file on the backend.

---

### 3. Fetch Recent Analysis History
- **Endpoint**: `GET /api/logs/history`
- **Produces**: `application/json`
- **Description**: Returns the 10 most recent persisted `LogReport` summaries ordered newest first.

---

### 4. Fetch Report Details by ID
- **Endpoint**: `GET /api/logs/history/{id}`
- **Produces**: `application/json`
- **Path Parameter**: `id` (`Long`, required)

---

## Interactive API Docs

- **Swagger UI**: `/swagger-ui.html`
- **OpenAPI 3 Spec**: `/v3/api-docs`
- **Frontend Reference Page**: `/rules/api-docs`
