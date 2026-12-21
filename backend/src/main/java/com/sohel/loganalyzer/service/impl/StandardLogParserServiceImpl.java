package com.sohel.loganalyzer.service.impl;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;
import com.sohel.loganalyzer.config.AnalyzerProperties;
import com.sohel.loganalyzer.dto.ThreatFindingDto;
import com.sohel.loganalyzer.dto.TimelineBucketDto;
import com.sohel.loganalyzer.exception.LogProcessingException;
import com.sohel.loganalyzer.model.LogAnalysisResult;
import com.sohel.loganalyzer.service.LogParserService;
import com.sohel.loganalyzer.util.IpUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class StandardLogParserServiceImpl implements LogParserService {

    private static final Logger log = LoggerFactory.getLogger(StandardLogParserServiceImpl.class);

    private static final int DEFAULT_SUSPICIOUS_THRESHOLD = 5;
    private static final Set<String> PRIVILEGED_USERS = Set.of(
            "root", "admin", "administrator", "postgres", "oracle", "sysadmin", "ubuntu", "mysql", "sa"
    );

    private static final Pattern HTTP_5XX_PATTERN = Pattern.compile("\\s50[0-9]\\s");
    private static final Pattern HTTP_401_403_PATTERN = Pattern.compile("\\s(401|403)\\s");
    private static final Pattern HTTP_METHOD_PATTERN = Pattern.compile("\"(GET|POST|PUT|DELETE|PATCH|HEAD|OPTIONS)\\s+/");
    private static final Pattern SQLI_PATTERN = Pattern.compile(
            "(union\\s+select|information_schema|drop\\s+table|'\\s*or\\s*'1'='1|sleep\\(\\d+\\))",
            Pattern.CASE_INSENSITIVE
    );
    private static final Pattern PATH_TRAVERSAL_PATTERN = Pattern.compile(
            "(\\.\\./|\\.\\.\\\\|/etc/passwd|/etc/shadow)",
            Pattern.CASE_INSENSITIVE
    );
    private static final Pattern XSS_PATTERN = Pattern.compile(
            "(<script|javascript:|onerror=|onload=)",
            Pattern.CASE_INSENSITIVE
    );

    private final int suspiciousIpThreshold;

    public StandardLogParserServiceImpl() {
        this.suspiciousIpThreshold = DEFAULT_SUSPICIOUS_THRESHOLD;
    }

    @Autowired
    public StandardLogParserServiceImpl(AnalyzerProperties properties) {
        this.suspiciousIpThreshold = properties != null && properties.getSuspiciousIpThreshold() >= 0
                ? properties.getSuspiciousIpThreshold()
                : DEFAULT_SUSPICIOUS_THRESHOLD;
    }

    @Override
    public LogAnalysisResult parse(InputStream inputStream) {
        if (inputStream == null) {
            throw new LogProcessingException("InputStream cannot be null for log parsing.");
        }

        int totalLogs = 0;
        int errorCount = 0;
        int warnCount = 0;
        int criticalCount = 0;
        int infoCount = 0;
        int failedLogins = 0;

        int sshLines = 0;
        int webLines = 0;
        int appLines = 0;

        int sqliHits = 0;
        int traversalHits = 0;
        int xssHits = 0;
        int infraFailureHits = 0;
        int privilegedTargetHits = 0;

        Map<String, Integer> ipAttempts = new HashMap<>();
        Map<String, Set<String>> ipUsers = new HashMap<>();
        Map<String, Integer> targetedUsers = new HashMap<>();
        Map<String, int[]> timelineCounts = new LinkedHashMap<>();

        try (BufferedReader br = new BufferedReader(new InputStreamReader(inputStream, StandardCharsets.UTF_8))) {
            String line;
            while ((line = br.readLine()) != null) {
                totalLogs++;
                String lower = line.toLowerCase(Locale.ROOT);

                boolean isError = false;
                boolean isCritical = line.contains("FATAL") || line.contains("CRITICAL");
                if (isCritical) {
                    criticalCount++;
                    errorCount++;
                    isError = true;
                    appLines++;
                } else if (line.contains("ERROR") || HTTP_5XX_PATTERN.matcher(line).find()) {
                    errorCount++;
                    isError = true;
                    if (HTTP_5XX_PATTERN.matcher(line).find()) {
                        webLines++;
                    } else {
                        appLines++;
                    }
                } else if (line.contains("WARN")) {
                    warnCount++;
                    appLines++;
                } else if (line.contains("INFO") || line.contains("DEBUG")) {
                    infoCount++;
                    appLines++;
                }

                if (HTTP_METHOD_PATTERN.matcher(line).find()) {
                    webLines++;
                }

                boolean isFailedAuth = line.contains("Failed password")
                        || lower.contains("invalid user")
                        || lower.contains("authentication failure")
                        || lower.contains("failed publickey")
                        || HTTP_401_403_PATTERN.matcher(line).find();

                if (isFailedAuth) {
                    failedLogins++;
                    if (line.contains("sshd") || line.contains("ssh2") || line.contains("Failed password")) {
                        sshLines++;
                    }

                    String ip = IpUtils.extractIp(line);
                    String username = IpUtils.extractUsername(line);

                    if (ip != null) {
                        ipAttempts.merge(ip, 1, Integer::sum);
                        if (username != null) {
                            ipUsers.computeIfAbsent(ip, k -> new LinkedHashSet<>()).add(username);
                        }
                    }

                    if (username != null) {
                        targetedUsers.merge(username, 1, Integer::sum);
                        if (PRIVILEGED_USERS.contains(username.toLowerCase(Locale.ROOT))) {
                            privilegedTargetHits++;
                        }
                    }
                }

                if (SQLI_PATTERN.matcher(line).find()) {
                    sqliHits++;
                }
                if (PATH_TRAVERSAL_PATTERN.matcher(line).find()) {
                    traversalHits++;
                }
                if (XSS_PATTERN.matcher(line).find()) {
                    xssHits++;
                }
                if (lower.contains("outofmemoryerror") || lower.contains("deadlock")
                        || lower.contains("connection timeout") || lower.contains("gateway timeout")
                        || lower.contains("connection failed")) {
                    infraFailureHits++;
                }

                String bucket = IpUtils.extractTimeBucket(line);
                if (bucket != null) {
                    int[] counts = timelineCounts.computeIfAbsent(bucket, k -> new int[3]);
                    counts[0]++;
                    if (isError) {
                        counts[1]++;
                    }
                    if (isFailedAuth) {
                        counts[2]++;
                    }
                }
            }
        } catch (Exception e) {
            log.error("Failed to read log stream: {}", e.getMessage(), e);
            throw new LogProcessingException("Error reading log content stream: " + e.getMessage(), e);
        }

        Map<String, Integer> suspiciousOnly = new LinkedHashMap<>();
        ipAttempts.entrySet().stream()
                .filter(e -> e.getValue() > suspiciousIpThreshold)
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .forEach(e -> suspiciousOnly.put(e.getKey(), e.getValue()));

        Map<String, List<String>> ipTargetedUsersList = new HashMap<>();
        for (String ip : suspiciousOnly.keySet()) {
            Set<String> users = ipUsers.get(ip);
            if (users != null && !users.isEmpty()) {
                ipTargetedUsersList.put(ip, new ArrayList<>(users).subList(0, Math.min(users.size(), 8)));
            }
        }

        Map<String, Integer> topTargetedUsers = new LinkedHashMap<>();
        targetedUsers.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(10)
                .forEach(e -> topTargetedUsers.put(e.getKey(), e.getValue()));

        List<ThreatFindingDto> findings = buildThreatFindings(
                suspiciousOnly.size(), failedLogins, privilegedTargetHits,
                sqliHits, traversalHits, xssHits, infraFailureHits, errorCount
        );

        List<TimelineBucketDto> timelineBuckets = timelineCounts.entrySet().stream()
                .limit(40)
                .map(e -> TimelineBucketDto.builder()
                        .label(e.getKey())
                        .totalEvents(e.getValue()[0])
                        .errorEvents(e.getValue()[1])
                        .authFailures(e.getValue()[2])
                        .build())
                .toList();

        String detectedFormat = detectLogFormat(sshLines, webLines, appLines);

        log.debug("Parsed {} log lines (format={}): errors={}, warn={}, failedLogins={}, suspiciousIPs={}",
                totalLogs, detectedFormat, errorCount, warnCount, failedLogins, suspiciousOnly.size());

        return new LogAnalysisResult(
                totalLogs,
                errorCount,
                failedLogins,
                suspiciousOnly,
                warnCount,
                criticalCount,
                infoCount,
                detectedFormat,
                topTargetedUsers,
                ipTargetedUsersList,
                findings,
                timelineBuckets
        );
    }

    private String detectLogFormat(int sshLines, int webLines, int appLines) {
        int active = (sshLines > 0 ? 1 : 0) + (webLines > 0 ? 1 : 0) + (appLines > 0 ? 1 : 0);
        if (active > 1) {
            return "MIXED";
        }
        if (sshLines > 0) {
            return "SSH_AUTH";
        }
        if (webLines > 0) {
            return "WEB_ACCESS";
        }
        return "APPLICATION";
    }

    private List<ThreatFindingDto> buildThreatFindings(
            int suspiciousIpCount,
            int failedLogins,
            int privilegedTargetHits,
            int sqliHits,
            int traversalHits,
            int xssHits,
            int infraFailureHits,
            int errorCount) {

        List<ThreatFindingDto> findings = new ArrayList<>();

        if (suspiciousIpCount > 0) {
            findings.add(ThreatFindingDto.builder()
                    .category("BRUTE_FORCE")
                    .severity(suspiciousIpCount > 3 || failedLogins > 20 ? "CRITICAL" : "HIGH")
                    .occurrences(failedLogins)
                    .title("Credential Brute-Force Activity")
                    .description(suspiciousIpCount + " source IP(s) exceeded the " + suspiciousIpThreshold
                            + "-attempt threshold across " + failedLogins + " failed authentication events.")
                    .recommendation("Enforce fail2ban / WAF rate limiting and block high-risk IPs at edge firewall.")
                    .build());
        }

        if (privilegedTargetHits > 0) {
            findings.add(ThreatFindingDto.builder()
                    .category("PRIVILEGED_TARGETING")
                    .severity(privilegedTargetHits > 10 ? "HIGH" : "MEDIUM")
                    .occurrences(privilegedTargetHits)
                    .title("Privileged Account Probing")
                    .description("Authentication failures targeted built-in or administrative accounts (e.g., root, admin, postgres).")
                    .recommendation("Disable root SSH password login, enforce SSH keys + MFA, and rename default service accounts.")
                    .build());
        }

        if (sqliHits > 0) {
            findings.add(ThreatFindingDto.builder()
                    .category("SQL_INJECTION")
                    .severity("CRITICAL")
                    .occurrences(sqliHits)
                    .title("SQL Injection Signatures Detected")
                    .description("Detected " + sqliHits + " log entries containing SQL injection patterns (UNION SELECT / boolean bypass / schema probing).")
                    .recommendation("Verify parameterized queries across API endpoints and enable WAF SQLi ruleset.")
                    .build());
        }

        if (traversalHits > 0) {
            findings.add(ThreatFindingDto.builder()
                    .category("PATH_TRAVERSAL")
                    .severity("HIGH")
                    .occurrences(traversalHits)
                    .title("Directory / Path Traversal Probes")
                    .description("Detected " + traversalHits + " attempts probing relative paths or sensitive OS files (/etc/passwd).")
                    .recommendation("Normalize and sanitize file path inputs and block traversal patterns at reverse proxy.")
                    .build());
        }

        if (xssHits > 0) {
            findings.add(ThreatFindingDto.builder()
                    .category("XSS_PROBE")
                    .severity("MEDIUM")
                    .occurrences(xssHits)
                    .title("Cross-Site Scripting (XSS) Probes")
                    .description("Detected " + xssHits + " requests containing script injection payloads.")
                    .recommendation("Ensure strict output encoding and enforce Content-Security-Policy headers.")
                    .build());
        }

        if (infraFailureHits > 0 || errorCount > 5) {
            findings.add(ThreatFindingDto.builder()
                    .category("SYSTEM_RELIABILITY")
                    .severity(infraFailureHits > 0 ? "HIGH" : "MEDIUM")
                    .occurrences(Math.max(infraFailureHits, errorCount))
                    .title("Service & Infrastructure Faults")
                    .description("Identified " + errorCount + " operational errors including "
                            + infraFailureHits + " critical infrastructure/timeout signals.")
                    .recommendation("Inspect database connection pools, downstream timeouts, and heap allocation limits.")
                    .build());
        }

        findings.sort(Comparator.comparingInt(f -> severityRank(f.getSeverity())));
        return findings;
    }

    private int severityRank(String severity) {
        return switch (severity) {
            case "CRITICAL" -> 0;
            case "HIGH" -> 1;
            case "MEDIUM" -> 2;
            default -> 3;
        };
    }
}
