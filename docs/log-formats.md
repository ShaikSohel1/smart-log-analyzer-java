# 📄 Supported Log Formats & Threat Classification Matrix

The Smart Log Analyzer engine streams UTF-8 text logs line-by-line across multiple formats.

---

## 📑 File & Input Constraints

- **Allowed Extensions**: `.log`, `.txt`, `.out`
- **Max Upload Size**: `10 MB` (inline paste limit: `2 MB`)
- **Content Verification**: Rejects binary payloads containing NUL bytes; sanitizes filenames.

---

## 🔍 Multi-Format Detection Rules

1. **Application Severities**: Tracks `INFO`/`DEBUG`, `WARN`, `ERROR`, and `FATAL`/`CRITICAL`.
2. **Web / HTTP Logs**: Tracks HTTP `401`/`403` auth failures and `5xx` server errors, plus SQL Injection (`UNION SELECT`, `information_schema`), Path Traversal (`../`, `/etc/passwd`), and XSS (`<script`, `onerror=`) probes.
3. **SSH / PAM Auth Logs**: Tracks `Failed password`, `Invalid user`, `authentication failure`, and `Failed publickey`, extracting IPv4/IPv6 addresses and targeted usernames.
4. **Timeline Correlation**: Extracts ISO, Syslog, and Common Log Format timestamps into chronological buckets.

---

## 🛡️ IP Risk Evaluation Matrix

IP addresses exceeding the configurable threshold (default `> 5` failed attempts) are persisted and scored:

| Attempt Count | Risk Level | Mitigation Recommendation |
| :--- | :--- | :--- |
| `> 15` | **CRITICAL** | Immediately block IP at firewall level and trigger incident response workflow. |
| `> 10` | **HIGH** | Block IP address and reset associated user accounts. |
| `> 5` | **MEDIUM** | Flag for security monitoring and enforce CAPTCHA / Rate limiting. |
| `<= 5` | **LOW** | Normal threshold. Monitor login attempts. |

---

## 🚦 Overall System Risk Status

| Condition | System Status |
| :--- | :--- |
| `suspiciousIpCount > 3` OR `failedLogins > 20` | **CRITICAL_ALERT** |
| `suspiciousIpCount > 0` OR `errorCount > 5` OR `failedLogins > 5` | **ELEVATED_RISK** |
| Otherwise | **NORMAL** |
