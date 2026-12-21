package com.sohel.loganalyzer.service;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import jakarta.persistence.criteria.Predicate;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sohel.loganalyzer.dto.DashboardStatsDto;
import com.sohel.loganalyzer.dto.IpActivityDto;
import com.sohel.loganalyzer.dto.LogAnalysisResponseDto;
import com.sohel.loganalyzer.dto.LogReportSummaryDto;
import com.sohel.loganalyzer.dto.PagedResponseDto;
import com.sohel.loganalyzer.dto.ThreatFindingDto;
import com.sohel.loganalyzer.dto.TimelineBucketDto;
import com.sohel.loganalyzer.exception.LogProcessingException;
import com.sohel.loganalyzer.exception.ResourceNotFoundException;
import com.sohel.loganalyzer.model.LogAnalysisResult;
import com.sohel.loganalyzer.model.LogReport;
import com.sohel.loganalyzer.model.LogReportIpFinding;
import com.sohel.loganalyzer.repository.LogReportRepository;
import com.sohel.loganalyzer.util.ByteArrayMultipartFile;
import com.sohel.loganalyzer.validation.LogFileValidator;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class LogAnalyzerService {

    private static final Logger log = LoggerFactory.getLogger(LogAnalyzerService.class);

    private final LogParserService parserService;
    private final IpRiskEvaluatorService riskEvaluatorService;
    private final LogFileValidator validator;
    private final LogReportRepository reportRepository;
    private final ObjectMapper objectMapper;

    @Autowired
    public LogAnalyzerService(
            LogParserService parserService,
            IpRiskEvaluatorService riskEvaluatorService,
            LogFileValidator validator,
            LogReportRepository reportRepository,
            ObjectMapper objectMapper) {
        this.parserService = parserService;
        this.riskEvaluatorService = riskEvaluatorService;
        this.validator = validator;
        this.reportRepository = reportRepository;
        this.objectMapper = objectMapper;
    }

    public LogAnalysisResult analyze(java.io.InputStream inputStream) {
        log.info("Executing stream-level log analysis");
        return parserService.parse(inputStream);
    }

    @Transactional
    public LogAnalysisResponseDto analyzeText(String rawFileName, String content) {
        String safeName = validator.sanitizeFileName(
                rawFileName != null && !rawFileName.isBlank() ? rawFileName : "pasted_logs.log"
        );
        if (!safeName.endsWith(".log") && !safeName.endsWith(".txt") && !safeName.endsWith(".out")) {
            safeName = safeName + ".log";
        }
        byte[] bytes = content.getBytes(StandardCharsets.UTF_8);
        MultipartFile virtualFile = new ByteArrayMultipartFile("file", safeName, "text/plain", bytes);
        return analyzeFile(virtualFile);
    }

    @Transactional
    public LogAnalysisResponseDto analyzeFile(MultipartFile file) {
        long startNanos = System.nanoTime();
        validator.validate(file);

        String fileName = validator.sanitizeFileName(file.getOriginalFilename());
        long fileSize = file.getSize();
        log.info("Starting log analysis for file: '{}', size: {} bytes", fileName, fileSize);

        LogAnalysisResult result;
        try {
            result = parserService.parse(file.getInputStream());
        } catch (LogProcessingException e) {
            throw e;
        } catch (Exception e) {
            log.error("Failed to read input stream from file: {}", fileName, e);
            throw new LogProcessingException("Could not read file input stream: " + e.getMessage(), e);
        }

        List<IpActivityDto> ipActivities = riskEvaluatorService.evaluateAll(
                result.getSuspiciousIPs(), result.getIpTargetedUsers());
        int suspiciousCount = result.getSuspiciousIPs() != null ? result.getSuspiciousIPs().size() : 0;
        String overallStatus = riskEvaluatorService.determineOverallStatus(
                result.getErrors(), result.getFailedLogins(), suspiciousCount);

        long processingTimeMs = Math.max(1L, (System.nanoTime() - startNanos) / 1_000_000L);
        String payloadJson = serializeAnalyticsPayload(
                result.getThreatFindings(), result.getTimelineBuckets(), result.getTopTargetedUsers());

        LogReport report = LogReport.builder()
                .fileName(fileName)
                .fileSize(fileSize)
                .totalLogs(result.getTotalLogs())
                .errorCount(result.getErrors())
                .warnCount(result.getWarnCount())
                .criticalCount(result.getCriticalCount())
                .infoCount(result.getInfoCount())
                .failedLogins(result.getFailedLogins())
                .suspiciousIpCount(suspiciousCount)
                .logFormat(result.getLogFormatDetected())
                .processingTimeMs(processingTimeMs)
                .overallStatus(overallStatus)
                .analyticsPayloadJson(payloadJson)
                .createdAt(LocalDateTime.now())
                .build();

        for (IpActivityDto activity : ipActivities) {
            String usersCsv = activity.getTargetedUsers() != null && !activity.getTargetedUsers().isEmpty()
                    ? String.join(",", activity.getTargetedUsers())
                    : null;
            report.addIpFinding(LogReportIpFinding.builder()
                    .ipAddress(activity.getIpAddress())
                    .attemptCount(activity.getAttemptCount())
                    .riskLevel(activity.getRiskLevel())
                    .recommendation(activity.getRecommendation())
                    .targetedUsersCsv(usersCsv)
                    .build());
        }

        LogReport savedEntity = reportRepository.save(report);

        log.info("Successfully analyzed file '{}'. Report ID: {}, Total Logs: {}, Errors: {}, Suspicious IPs: {}, Elapsed: {}ms",
                fileName, savedEntity.getId(), result.getTotalLogs(), result.getErrors(), suspiciousCount, processingTimeMs);

        return LogAnalysisResponseDto.builder()
                .id(savedEntity.getId())
                .fileName(fileName)
                .fileSize(fileSize)
                .totalLogs(result.getTotalLogs())
                .errors(result.getErrors())
                .errorCount(result.getErrors())
                .warnCount(result.getWarnCount())
                .criticalCount(result.getCriticalCount())
                .infoCount(result.getInfoCount())
                .failedLogins(result.getFailedLogins())
                .suspiciousIpCount(suspiciousCount)
                .suspiciousIPs(result.getSuspiciousIPs())
                .ipActivities(ipActivities)
                .threatFindings(result.getThreatFindings())
                .timelineBuckets(result.getTimelineBuckets())
                .topTargetedUsers(result.getTopTargetedUsers())
                .logFormat(result.getLogFormatDetected())
                .processingTimeMs(processingTimeMs)
                .overallStatus(overallStatus)
                .processedAt(savedEntity.getCreatedAt())
                .build();
    }

    @Transactional(readOnly = true)
    public List<LogReportSummaryDto> getRecentReports(String status, String search, int limit) {
        int clampedLimit = Math.max(1, Math.min(limit, 50));
        if ((status == null || status.isBlank()) && (search == null || search.isBlank()) && clampedLimit == 10) {
            return reportRepository.findTop10ByOrderByCreatedAtDesc().stream()
                    .map(this::toSummaryDto)
                    .toList();
        }
        PageRequest pageable = PageRequest.of(0, clampedLimit, Sort.by(Sort.Direction.DESC, "createdAt"));
        return reportRepository.findAll(buildSearchSpec(status, search), pageable)
                .getContent()
                .stream()
                .map(this::toSummaryDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public PagedResponseDto<LogReportSummaryDto> getPagedReports(int page, int size, String status, String search) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 50));
        PageRequest pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<LogReport> reportPage = reportRepository.findAll(buildSearchSpec(status, search), pageable);
        return PagedResponseDto.<LogReportSummaryDto>builder()
                .content(reportPage.getContent().stream().map(this::toSummaryDto).toList())
                .page(reportPage.getNumber())
                .size(reportPage.getSize())
                .totalElements(reportPage.getTotalElements())
                .totalPages(reportPage.getTotalPages())
                .last(reportPage.isLast())
                .build();
    }

    private Specification<LogReport> buildSearchSpec(String status, String search) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (status != null && !status.isBlank()) {
                predicates.add(cb.equal(cb.upper(root.get("overallStatus")), status.trim().toUpperCase(Locale.ROOT)));
            }
            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(cb.like(cb.lower(root.get("fileName")), pattern));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    @Transactional(readOnly = true)
    public LogAnalysisResponseDto getReportDetailsById(Long id) {
        LogReport report = reportRepository.findWithFindingsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Log analysis report not found with id: " + id));
        return toDetailedResponseDto(report);
    }

    @Transactional
    public void deleteReport(Long id) {
        LogReport report = reportRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Log analysis report not found with id: " + id));
        reportRepository.delete(report);
        log.info("Deleted log analysis report ID: {}", id);
    }

    @Transactional(readOnly = true)
    public DashboardStatsDto getDashboardStats() {
        long totalReports = reportRepository.count();
        if (totalReports == 0) {
            return DashboardStatsDto.builder().build();
        }
        List<Object[]> rows = reportRepository.aggregateStats();
        Object[] row = rows.isEmpty() ? new Object[]{0L, 0L, 0L, 0L, 0L, 0L} : rows.get(0);
        return DashboardStatsDto.builder()
                .totalReports(totalReports)
                .totalLogsAnalyzed(toLong(row[0]))
                .totalErrorsFound(toLong(row[1]))
                .totalFailedLogins(toLong(row[2]))
                .criticalAlertsCount(toLong(row[3]))
                .elevatedRiskCount(toLong(row[4]))
                .normalCount(toLong(row[5]))
                .build();
    }

    private long toLong(Object value) {
        return value instanceof Number num ? num.longValue() : 0L;
    }

    private LogReportSummaryDto toSummaryDto(LogReport r) {
        return LogReportSummaryDto.builder()
                .id(r.getId())
                .fileName(r.getFileName())
                .fileSize(r.getFileSize())
                .totalLogs(r.getTotalLogs())
                .errorCount(r.getErrorCount())
                .warnCount(r.getWarnCount())
                .failedLogins(r.getFailedLogins())
                .suspiciousIpCount(r.getSuspiciousIpCount())
                .logFormat(r.getLogFormat())
                .processingTimeMs(r.getProcessingTimeMs())
                .overallStatus(r.getOverallStatus())
                .createdAt(r.getCreatedAt())
                .build();
    }

    private LogAnalysisResponseDto toDetailedResponseDto(LogReport report) {
        Map<String, Integer> suspiciousIPs = new LinkedHashMap<>();
        List<IpActivityDto> ipActivities = report.getIpFindings().stream()
                .sorted((a, b) -> Integer.compare(b.getAttemptCount(), a.getAttemptCount()))
                .map(f -> {
                    suspiciousIPs.put(f.getIpAddress(), f.getAttemptCount());
                    List<String> users = (f.getTargetedUsersCsv() != null && !f.getTargetedUsersCsv().isBlank())
                            ? Arrays.asList(f.getTargetedUsersCsv().split(","))
                            : Collections.emptyList();
                    return IpActivityDto.builder()
                            .ipAddress(f.getIpAddress())
                            .attemptCount(f.getAttemptCount())
                            .riskLevel(f.getRiskLevel())
                            .recommendation(f.getRecommendation())
                            .targetedUsers(users)
                            .build();
                })
                .toList();

        AnalyticsPayload payload = deserializeAnalyticsPayload(report.getAnalyticsPayloadJson());

        return LogAnalysisResponseDto.builder()
                .id(report.getId())
                .fileName(report.getFileName())
                .fileSize(report.getFileSize())
                .totalLogs(report.getTotalLogs())
                .errors(report.getErrorCount())
                .errorCount(report.getErrorCount())
                .warnCount(report.getWarnCount())
                .criticalCount(report.getCriticalCount())
                .infoCount(report.getInfoCount())
                .failedLogins(report.getFailedLogins())
                .suspiciousIpCount(report.getSuspiciousIpCount())
                .suspiciousIPs(suspiciousIPs)
                .ipActivities(ipActivities)
                .threatFindings(payload.getThreatFindings())
                .timelineBuckets(payload.getTimelineBuckets())
                .topTargetedUsers(payload.getTopTargetedUsers())
                .logFormat(report.getLogFormat())
                .processingTimeMs(report.getProcessingTimeMs())
                .overallStatus(report.getOverallStatus())
                .processedAt(report.getCreatedAt())
                .build();
    }

    private String serializeAnalyticsPayload(
            List<ThreatFindingDto> findings,
            List<TimelineBucketDto> timeline,
            Map<String, Integer> topUsers) {
        try {
            return objectMapper.writeValueAsString(new AnalyticsPayload(findings, timeline, topUsers));
        } catch (JsonProcessingException e) {
            log.warn("Unable to serialize analytics payload: {}", e.getMessage());
            return null;
        }
    }

    private AnalyticsPayload deserializeAnalyticsPayload(String json) {
        if (json == null || json.isBlank()) {
            return new AnalyticsPayload(Collections.emptyList(), Collections.emptyList(), Collections.emptyMap());
        }
        try {
            AnalyticsPayload payload = objectMapper.readValue(json, AnalyticsPayload.class);
            if (payload.getThreatFindings() == null) payload.setThreatFindings(Collections.emptyList());
            if (payload.getTimelineBuckets() == null) payload.setTimelineBuckets(Collections.emptyList());
            if (payload.getTopTargetedUsers() == null) payload.setTopTargetedUsers(Collections.emptyMap());
            return payload;
        } catch (Exception e) {
            log.warn("Unable to deserialize stored analytics payload: {}", e.getMessage());
            return new AnalyticsPayload(Collections.emptyList(), Collections.emptyList(), Collections.emptyMap());
        }
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    private static class AnalyticsPayload {
        private List<ThreatFindingDto> threatFindings;
        private List<TimelineBucketDto> timelineBuckets;
        private Map<String, Integer> topTargetedUsers;
    }
}
