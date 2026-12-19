# 📡 REST API Specification

All `/api/logs/*` endpoints return a standardized `ApiResponse<T>` JSON envelope:

```json
{
  "success": true,
  "message": "Operation response description",
  "status": 200,
  "timestamp": "2026-12-18T12:30:00.000",
  "data": {}
}
```

---

## 🚀 Endpoints

### 1. Upload & Analyze Log File
- **Endpoint**: `POST /api/logs/analyze`
- **Consumes**: `multipart/form-data`
- **Parameters**: `file` (required, max 10 MB, `.log` / `.txt` / `.out`, plain-text verified)

### 2. Analyze Inline Log Text
- **Endpoint**: `POST /api/logs/analyze-text`
- **Consumes**: `application/json`
- **Body**:
  ```json
  {
    "fileName": "incident-snippet.log",
    "content": "2026-08-02 09:15:10 ERROR Database deadlock\n..."
  }
  ```

### 3. Analyze Built-In Sample Log
- **Endpoint**: `GET /api/logs/sample`
- **Description**: Parses the embedded `sample.log`, persists the report and IP findings, and returns the full `LogAnalysisResponseDto`.

### 4. Fetch Recent Analysis History
- **Endpoint**: `GET /api/logs/history`
- **Query Params**: `status` (optional), `search` (optional), `limit` (default `10`, max `50`)

### 5. Fetch Paginated Analysis History
- **Endpoint**: `GET /api/logs/history/paged`
- **Query Params**: `page` (default `0`), `size` (default `10`, max `50`), `status`, `search`

### 6. Fetch Full Report Details By ID
- **Endpoint**: `GET /api/logs/history/{id}`
- **Description**: Returns full `LogAnalysisResponseDto` including `ipActivities`, `threatFindings`, `timelineBuckets`, and `topTargetedUsers`.

### 7. Delete Report By ID
- **Endpoint**: `DELETE /api/logs/history/{id}`

### 8. Aggregate Workspace Telemetry
- **Endpoint**: `GET /api/logs/stats`

---

## 📖 Health & OpenAPI Docs

- **Actuator Health**: `/actuator/health`
- **Swagger UI**: `/swagger-ui.html`
- **OpenAPI JSON**: `/v3/api-docs`
