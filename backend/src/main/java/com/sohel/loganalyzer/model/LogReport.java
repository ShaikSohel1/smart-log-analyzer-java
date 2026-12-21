package com.sohel.loganalyzer.model;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(
    name = "log_reports",
    indexes = {
        @Index(name = "idx_log_reports_created_at", columnList = "createdAt"),
        @Index(name = "idx_log_reports_overall_status", columnList = "overallStatus")
    }
)
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LogReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 255)
    private String fileName;

    private long fileSize;

    private int totalLogs;

    private int errorCount;

    private int warnCount;

    private int criticalCount;

    private int infoCount;

    private int failedLogins;

    private int suspiciousIpCount;

    @Column(length = 64)
    private String logFormat;

    private long processingTimeMs;

    @Column(length = 32)
    private String overallStatus;

    @Column(columnDefinition = "TEXT")
    private String analyticsPayloadJson;

    @Builder.Default
    @OneToMany(mappedBy = "report", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<LogReportIpFinding> ipFindings = new ArrayList<>();

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
    }

    public void addIpFinding(LogReportIpFinding finding) {
        if (this.ipFindings == null) {
            this.ipFindings = new ArrayList<>();
        }
        finding.setReport(this);
        this.ipFindings.add(finding);
    }
}
