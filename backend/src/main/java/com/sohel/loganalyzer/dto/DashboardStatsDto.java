package com.sohel.loganalyzer.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsDto {
    private long totalReports;
    private long totalLogsAnalyzed;
    private long totalErrorsFound;
    private long totalFailedLogins;
    private long criticalAlertsCount;
    private long elevatedRiskCount;
    private long normalCount;
}
