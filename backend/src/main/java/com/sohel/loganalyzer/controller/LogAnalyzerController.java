package com.sohel.loganalyzer.controller;

import java.io.InputStream;
import java.util.List;
import com.sohel.loganalyzer.dto.AnalyzeTextRequest;
import com.sohel.loganalyzer.dto.ApiResponse;
import com.sohel.loganalyzer.dto.DashboardStatsDto;
import com.sohel.loganalyzer.dto.LogAnalysisResponseDto;
import com.sohel.loganalyzer.dto.LogReportSummaryDto;
import com.sohel.loganalyzer.dto.PagedResponseDto;
import com.sohel.loganalyzer.exception.LogProcessingException;
import com.sohel.loganalyzer.service.LogAnalyzerService;
import com.sohel.loganalyzer.util.ByteArrayMultipartFile;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/logs")
@Tag(name = "Log Analyzer API", description = "Endpoints for analyzing log files, evaluating security risks, and managing threat reports.")
public class LogAnalyzerController {

    private final LogAnalyzerService service;

    @Autowired
    public LogAnalyzerController(LogAnalyzerService service) {
        this.service = service;
    }

    @Operation(summary = "Analyze Log File", description = "Upload a log file (.log, .txt, .out) to parse log entries, detect threats, and flag suspicious IP addresses.")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Successfully analyzed log file",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid or empty log file provided"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "413", description = "File size exceeds 10MB limit"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "429", description = "Rate limit exceeded"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "Server error processing log file")
    })
    @PostMapping(value = "/analyze", consumes = MediaType.MULTIPART_FORM_DATA_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<LogAnalysisResponseDto>> analyzeLog(
            @Parameter(description = "Log file to analyze", required = true)
            @RequestParam("file") MultipartFile file) {
        LogAnalysisResponseDto response = service.analyzeFile(file);
        return ResponseEntity.ok(ApiResponse.success("Log file analyzed successfully.", response));
    }

    @Operation(summary = "Analyze Inline Log Text", description = "Submit raw log text directly in JSON for instant parsing and threat evaluation.")
    @PostMapping(value = "/analyze-text", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<LogAnalysisResponseDto>> analyzeRawText(
            @Valid @RequestBody AnalyzeTextRequest request) {
        LogAnalysisResponseDto response = service.analyzeText(request.getFileName(), request.getContent());
        return ResponseEntity.ok(ApiResponse.success("Log text analyzed successfully.", response));
    }

    @Operation(summary = "Analyze Built-In Sample Log", description = "Runs analysis on the system's built-in sample log file for instant demonstration.")
    @GetMapping(value = "/sample", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<LogAnalysisResponseDto>> analyzeSampleLog() {
        try {
            ClassPathResource sampleResource = new ClassPathResource("sample.log");
            byte[] content;
            if (sampleResource.exists()) {
                try (InputStream is = sampleResource.getInputStream()) {
                    content = is.readAllBytes();
                }
            } else {
                java.io.File file = new java.io.File("sample.log");
                if (!file.exists()) {
                    throw new LogProcessingException("sample.log not found in classpath or project root.");
                }
                try (InputStream is = new java.io.FileInputStream(file)) {
                    content = is.readAllBytes();
                }
            }

            MultipartFile mockFile = new ByteArrayMultipartFile("sample.log", "sample.log", "text/plain", content);
            LogAnalysisResponseDto response = service.analyzeFile(mockFile);
            return ResponseEntity.ok(ApiResponse.success("Sample log analyzed successfully.", response));
        } catch (LogProcessingException e) {
            throw e;
        } catch (Exception e) {
            throw new LogProcessingException("Failed to analyze sample log file: " + e.getMessage(), e);
        }
    }

    @Operation(summary = "Get Recent Analysis History", description = "Retrieves recent log analysis report summaries stored in the database, with optional status and search filters.")
    @GetMapping(value = "/history", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<List<LogReportSummaryDto>>> getRecentHistory(
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "search", required = false) String search,
            @RequestParam(value = "limit", defaultValue = "10") int limit) {
        List<LogReportSummaryDto> history = service.getRecentReports(status, search, limit);
        return ResponseEntity.ok(ApiResponse.success("Fetched recent log analysis history.", history));
    }

    @Operation(summary = "Get Paginated Analysis History", description = "Retrieves paginated log analysis report summaries with optional status and filename search filters.")
    @GetMapping(value = "/history/paged", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<PagedResponseDto<LogReportSummaryDto>>> getPagedHistory(
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "10") int size,
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "search", required = false) String search) {
        PagedResponseDto<LogReportSummaryDto> paged = service.getPagedReports(page, size, status, search);
        return ResponseEntity.ok(ApiResponse.success("Fetched paginated log analysis history.", paged));
    }

    @Operation(summary = "Get Report Details By ID", description = "Fetch complete log report details including flagged IP activities, timeline buckets, and threat findings.")
    @GetMapping(value = "/history/{id}", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<LogAnalysisResponseDto>> getReportById(@PathVariable("id") Long id) {
        LogAnalysisResponseDto report = service.getReportDetailsById(id);
        return ResponseEntity.ok(ApiResponse.success("Fetched log report details.", report));
    }

    @Operation(summary = "Delete Report By ID", description = "Delete a stored log analysis report and its associated findings.")
    @DeleteMapping(value = "/history/{id}", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<Void>> deleteReportById(@PathVariable("id") Long id) {
        service.deleteReport(id);
        return ResponseEntity.ok(ApiResponse.success("Deleted log analysis report.", null));
    }

    @Operation(summary = "Get Aggregate Telemetry Stats", description = "Fetch aggregate statistics across all persisted log analysis reports.")
    @GetMapping(value = "/stats", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<DashboardStatsDto>> getStats() {
        return ResponseEntity.ok(ApiResponse.success("Fetched aggregate dashboard statistics.", service.getDashboardStats()));
    }
}
