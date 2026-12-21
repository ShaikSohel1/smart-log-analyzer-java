package com.sohel.loganalyzer.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Getter
@Setter
@ConfigurationProperties(prefix = "app.analyzer")
public class AnalyzerProperties {

    /**
     * Minimum failed login attempts above which an IP is flagged as suspicious (default > 5).
     */
    private int suspiciousIpThreshold = 5;

    /**
     * Maximum permitted upload size in bytes (default 10 MB).
     */
    private long maxFileSizeBytes = 10L * 1024 * 1024;

    /**
     * Enable/disable per-IP API rate limiting.
     */
    private boolean rateLimitEnabled = true;

    /**
     * Maximum API requests allowed per minute per client IP.
     */
    private int rateLimitRequestsPerMinute = 60;
}
