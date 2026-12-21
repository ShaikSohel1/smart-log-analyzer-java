package com.sohel.loganalyzer.controller;

import java.util.Map;
import com.sohel.loganalyzer.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Hidden;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@Hidden
@RestController
public class RootController {

    @GetMapping("/")
    public ResponseEntity<ApiResponse<Map<String, Object>>> index() {
        Map<String, Object> metadata = Map.of(
                "service", "Smart Log Analyzer Enterprise API",
                "version", "2.0.0",
                "status", "UP",
                "docs", "/swagger-ui.html",
                "health", "/actuator/health",
                "endpoints", Map.of(
                        "analyzeFile", "POST /api/logs/analyze",
                        "analyzeText", "POST /api/logs/analyze-text",
                        "analyzeSample", "GET /api/logs/sample",
                        "history", "GET /api/logs/history",
                        "stats", "GET /api/logs/stats"
                )
        );
        return ResponseEntity.ok(ApiResponse.success("Smart Log Analyzer API is operational.", metadata));
    }
}
