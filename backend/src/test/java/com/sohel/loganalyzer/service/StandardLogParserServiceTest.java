package com.sohel.loganalyzer.service;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import com.sohel.loganalyzer.exception.LogProcessingException;
import com.sohel.loganalyzer.model.LogAnalysisResult;
import com.sohel.loganalyzer.service.impl.StandardLogParserServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class StandardLogParserServiceTest {

    private LogParserService parserService;

    @BeforeEach
    void setUp() {
        parserService = new StandardLogParserServiceImpl();
    }

    @Test
    @DisplayName("Should correctly parse log lines and identify suspicious IPs (>5 failed attempts)")
    void testParseLogStream() {
        String logData = """
                INFO User logged in
                ERROR Database connection failed
                Failed password from 192.168.1.10
                Failed password from 192.168.1.10
                Failed password from 192.168.1.10
                Failed password from 192.168.1.10
                Failed password from 192.168.1.10
                Failed password from 192.168.1.10
                Failed password from 10.0.0.5
                ERROR Service unavailable
                """;

        InputStream inputStream = new ByteArrayInputStream(logData.getBytes(StandardCharsets.UTF_8));
        LogAnalysisResult result = parserService.parse(inputStream);

        assertEquals(10, result.getTotalLogs());
        assertEquals(2, result.getErrors());
        assertEquals(7, result.getFailedLogins());
        assertEquals(1, result.getSuspiciousIPs().size());
        assertEquals(6, result.getSuspiciousIPs().get("192.168.1.10"));
        assertNull(result.getSuspiciousIPs().get("10.0.0.5"));
    }

    @Test
    @DisplayName("Should detect web injection probes, timeline buckets, and targeted usernames")
    void testMultiFormatThreatDetection() {
        String logData = """
                2026-08-02 09:10:01 WARN Rate limit approaching
                2026-08-02 09:10:05 198.51.100.7 "GET /api/users?id=1 UNION SELECT password FROM users HTTP/1.1" 403 1024
                2026-08-02 09:10:08 198.51.100.7 "GET /../../etc/passwd HTTP/1.1" 403 512
                2026-08-02 09:11:01 Failed password for invalid user root from 203.0.113.50 port 50001 ssh2
                """;

        LogAnalysisResult result = parserService.parse(new ByteArrayInputStream(logData.getBytes(StandardCharsets.UTF_8)));

        assertEquals(4, result.getTotalLogs());
        assertEquals(1, result.getWarnCount());
        assertEquals(3, result.getFailedLogins());
        assertEquals("MIXED", result.getLogFormatDetected());
        assertEquals(2, result.getTimelineBuckets().size());
        assertEquals(1, result.getTopTargetedUsers().get("root"));
        assertTrue(result.getThreatFindings().stream().anyMatch(f -> "SQL_INJECTION".equals(f.getCategory())));
        assertTrue(result.getThreatFindings().stream().anyMatch(f -> "PATH_TRAVERSAL".equals(f.getCategory())));
    }

    @Test
    @DisplayName("Should throw LogProcessingException when input stream is null")
    void testNullStreamThrows() {
        assertThrows(LogProcessingException.class, () -> parserService.parse(null));
    }
}
