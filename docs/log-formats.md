# Supported Log Formats & Risk Matrix — Logpulse

Logpulse parses UTF-8 server, access, and application logs line-by-line via `BufferedReader` on the backend (`StandardLogParserServiceImpl`) and supports multi-format parsing client-side (`frontend/src/utils/logParserClient.js`) for the instant demo.

---

## File Constraints & Validation Rules

- **Allowed Extensions**: `.log`, `.txt`, `.out`
- **Max File Size**: `10 MB`
- **Encoding**: UTF-8 text streams

---

## Pattern Matchers

### Backend (`StandardLogParserServiceImpl.java`)
1. **Total Entries**: Every line read from the stream increments `totalLogs`.
2. **System Errors**: Lines containing `ERROR` increment `errorCount`.
3. **Authentication Failures**: Lines containing `Failed password` increment `failedLogins` and extract the originating IPv4 address using `IpUtils.extractIp(line)`.
4. **Suspicious IPs**: Addresses with `> 5` failed password attempts are promoted into `suspiciousOnly`.

### Frontend Client-Side Demo Parser (`logParserClient.js`)
Supports all three built-in sample formats directly in the browser:
- **Spring Boot / SLF4J**: Severity tags (`INFO`, `WARN`, `ERROR`), `Failed password` / `401` auth bursts, and `403` probes.
- **Nginx Combined Access Logs**: `5xx` (`502`/`504`) error spikes, `4xx` warnings, and scanner paths (`/.env`, `/wp-login.php`, `/api/v1/debug`, `.git/`).
- **Mixed Java Microservice Logs**: `NullPointerException`, `DataAccessResourceFailureException`, `TimeoutException`, stack trace lines, and `HikariPool` pool warnings.

---

## Built-In Sample Datasets (`frontend/public/samples/`)

All sample files use RFC 5737 documentation IPs (`192.0.2.x`, `198.51.100.x`, `203.0.113.x`) or private `10.0.x.x` ranges and synthetic usernames:

| File | Format | Lines | Highlights |
| :--- | :--- | ---: | :--- |
| `spring-boot-auth-attack.log` | Spring Boot | 120 | 18-attempt brute-force burst (`203.0.113.42`) & `401`/`403` probes (`198.51.100.17`) |
| `nginx-traffic-spike.log` | Nginx | 120 | `502`/`504` checkout spike & automated scanner `404`/`403` hits |
| `app-errors-mixed.log` | Microservice | 101 | NPEs, `DataAccessResourceFailureException`, `TimeoutException`, `HikariPool` recovery |

---

## IP Risk Evaluation Matrix (`IpRiskEvaluatorServiceImpl.java`)

| Attempt Count | Risk Level | Mitigation Recommendation |
| :--- | :--- | :--- |
| `> 15` | **CRITICAL** | Immediately block IP at firewall level and trigger incident response workflow. |
| `> 10` | **HIGH** | Block IP address and reset associated user accounts. |
| `> 5` | **MEDIUM** | Flag for security monitoring and enforce CAPTCHA / Rate limiting. |
| `<= 5` | **LOW** | Normal threshold. Monitor login attempts. |

---

## Overall System Risk Status

| Condition | System Status |
| :--- | :--- |
| `suspiciousIpCount > 3` OR `failedLogins > 20` | **CRITICAL_ALERT** |
| `suspiciousIpCount > 0` OR `errorCount > 5` OR `failedLogins > 5` | **ELEVATED_RISK** |
| Otherwise | **NORMAL** |
