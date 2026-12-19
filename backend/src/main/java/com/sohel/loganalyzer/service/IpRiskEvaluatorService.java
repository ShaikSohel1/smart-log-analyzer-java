package com.sohel.loganalyzer.service;

import java.util.List;
import java.util.Map;
import com.sohel.loganalyzer.dto.IpActivityDto;

public interface IpRiskEvaluatorService {

    IpActivityDto evaluateRisk(String ip, int attemptCount);

    List<IpActivityDto> evaluateAll(Map<String, Integer> suspiciousIpMap);

    default List<IpActivityDto> evaluateAll(Map<String, Integer> suspiciousIpMap, Map<String, List<String>> ipTargetedUsers) {
        return evaluateAll(suspiciousIpMap);
    }

    String determineOverallStatus(int errorCount, int failedLogins, int suspiciousIpCount);
}
