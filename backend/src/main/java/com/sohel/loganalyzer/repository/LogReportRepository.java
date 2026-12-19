package com.sohel.loganalyzer.repository;

import java.util.List;
import java.util.Optional;
import com.sohel.loganalyzer.model.LogReport;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface LogReportRepository extends JpaRepository<LogReport, Long>, JpaSpecificationExecutor<LogReport> {

    List<LogReport> findTop10ByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = "ipFindings")
    Optional<LogReport> findWithFindingsById(Long id);

    @Query("""
            SELECT COALESCE(SUM(r.totalLogs), 0),
                   COALESCE(SUM(r.errorCount), 0),
                   COALESCE(SUM(r.failedLogins), 0),
                   SUM(CASE WHEN r.overallStatus = 'CRITICAL_ALERT' THEN 1 ELSE 0 END),
                   SUM(CASE WHEN r.overallStatus = 'ELEVATED_RISK' THEN 1 ELSE 0 END),
                   SUM(CASE WHEN r.overallStatus = 'NORMAL' THEN 1 ELSE 0 END)
            FROM LogReport r
            """)
    List<Object[]> aggregateStats();
}
