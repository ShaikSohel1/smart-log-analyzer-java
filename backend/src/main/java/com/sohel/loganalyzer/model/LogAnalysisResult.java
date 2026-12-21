package com.sohel.loganalyzer.model;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import com.sohel.loganalyzer.dto.ThreatFindingDto;
import com.sohel.loganalyzer.dto.TimelineBucketDto;

public class LogAnalysisResult {

    private final int totalLogs;
    private final int errors;
    private final int failedLogins;
    private final Map<String, Integer> suspiciousIPs;
    private final int warnCount;
    private final int criticalCount;
    private final int infoCount;
    private final String logFormatDetected;
    private final Map<String, Integer> topTargetedUsers;
    private final Map<String, List<String>> ipTargetedUsers;
    private final List<ThreatFindingDto> threatFindings;
    private final List<TimelineBucketDto> timelineBuckets;

    public LogAnalysisResult(
            int totalLogs,
            int errors,
            int failedLogins,
            Map<String, Integer> suspiciousIPs) {
        this(totalLogs, errors, failedLogins, suspiciousIPs,
                0, 0, Math.max(0, totalLogs - errors - failedLogins),
                "STANDARD", Collections.emptyMap(), Collections.emptyMap(),
                Collections.emptyList(), Collections.emptyList());
    }

    public LogAnalysisResult(
            int totalLogs,
            int errors,
            int failedLogins,
            Map<String, Integer> suspiciousIPs,
            int warnCount,
            int criticalCount,
            int infoCount,
            String logFormatDetected,
            Map<String, Integer> topTargetedUsers,
            Map<String, List<String>> ipTargetedUsers,
            List<ThreatFindingDto> threatFindings,
            List<TimelineBucketDto> timelineBuckets) {
        this.totalLogs = totalLogs;
        this.errors = errors;
        this.failedLogins = failedLogins;
        this.suspiciousIPs = suspiciousIPs;
        this.warnCount = warnCount;
        this.criticalCount = criticalCount;
        this.infoCount = infoCount;
        this.logFormatDetected = logFormatDetected;
        this.topTargetedUsers = topTargetedUsers;
        this.ipTargetedUsers = ipTargetedUsers;
        this.threatFindings = threatFindings;
        this.timelineBuckets = timelineBuckets;
    }

    public int getTotalLogs() {
        return totalLogs;
    }

    public int getErrors() {
        return errors;
    }

    public int getFailedLogins() {
        return failedLogins;
    }

    public Map<String, Integer> getSuspiciousIPs() {
        return suspiciousIPs;
    }

    public int getWarnCount() {
        return warnCount;
    }

    public int getCriticalCount() {
        return criticalCount;
    }

    public int getInfoCount() {
        return infoCount;
    }

    public String getLogFormatDetected() {
        return logFormatDetected;
    }

    public Map<String, Integer> getTopTargetedUsers() {
        return topTargetedUsers;
    }

    public Map<String, List<String>> getIpTargetedUsers() {
        return ipTargetedUsers;
    }

    public List<ThreatFindingDto> getThreatFindings() {
        return threatFindings;
    }

    public List<TimelineBucketDto> getTimelineBuckets() {
        return timelineBuckets;
    }
}
