package com.sohel.loganalyzer.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Entity
@Table(
    name = "log_report_ip_findings",
    indexes = {
        @Index(name = "idx_ip_findings_report_id", columnList = "report_id"),
        @Index(name = "idx_ip_findings_risk_level", columnList = "riskLevel")
    }
)
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LogReportIpFinding {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "report_id", nullable = false)
    private LogReport report;

    @Column(nullable = false, length = 64)
    private String ipAddress;

    private int attemptCount;

    @Column(nullable = false, length = 24)
    private String riskLevel;

    @Column(length = 512)
    private String recommendation;

    @Column(length = 512)
    private String targetedUsersCsv;
}
