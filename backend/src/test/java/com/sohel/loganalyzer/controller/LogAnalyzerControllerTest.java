package com.sohel.loganalyzer.controller;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class LogAnalyzerControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @DisplayName("POST /api/logs/analyze - should analyze valid log file successfully")
    void testAnalyzeLogEndpointSuccess() throws Exception {
        String content = "2026-08-02 08:00:01 INFO System started\n2026-08-02 08:00:02 ERROR Out of memory\n2026-08-02 08:00:03 Failed password from 192.168.1.1\n";
        MockMultipartFile file = new MockMultipartFile(
                "file", "server.log", "text/plain", content.getBytes()
        );

        mockMvc.perform(multipart("/api/logs/analyze").file(file))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.totalLogs").value(3))
                .andExpect(jsonPath("$.data.errors").value(1))
                .andExpect(jsonPath("$.data.failedLogins").value(1))
                .andExpect(jsonPath("$.data.timelineBuckets").isArray());
    }

    @Test
    @DisplayName("POST /api/logs/analyze-text - should analyze inline text and support validation")
    void testAnalyzeTextEndpoint() throws Exception {
        String payload = """
                {
                  "fileName": "inline.log",
                  "content": "2026-08-02 10:00:01 ERROR Database deadlock\\n2026-08-02 10:00:02 Failed password for root from 10.0.0.99"
                }
                """;

        mockMvc.perform(post("/api/logs/analyze-text")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.fileName").value("inline.log"))
                .andExpect(jsonPath("$.data.totalLogs").value(2))
                .andExpect(jsonPath("$.data.errors").value(1));

        mockMvc.perform(post("/api/logs/analyze-text")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fileName\":\"empty.log\",\"content\":\"   \"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @DisplayName("GET /api/logs/sample & history lifecycle - should persist findings and allow detail fetch + delete")
    void testSampleHistoryDetailAndDeleteLifecycle() throws Exception {
        MvcResult sampleResult = mockMvc.perform(get("/api/logs/sample"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.fileName").value("sample.log"))
                .andExpect(jsonPath("$.data.ipActivities").isArray())
                .andExpect(jsonPath("$.data.ipActivities.length()").value(4))
                .andReturn();

        Number reportIdNum = JsonPath.read(sampleResult.getResponse().getContentAsString(), "$.data.id");
        long reportId = reportIdNum.longValue();

        mockMvc.perform(get("/api/logs/history/{id}", reportId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(reportId))
                .andExpect(jsonPath("$.data.ipActivities.length()").value(4))
                .andExpect(jsonPath("$.data.threatFindings").isNotEmpty());

        mockMvc.perform(get("/api/logs/history/paged").param("page", "0").param("size", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content").isArray())
                .andExpect(jsonPath("$.data.totalElements").isNumber());

        mockMvc.perform(get("/api/logs/history/paged")
                        .param("status", "CRITICAL_ALERT")
                        .param("search", "sample"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content.length()").value(1));

        mockMvc.perform(get("/api/logs/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalReports").isNumber());

        mockMvc.perform(delete("/api/logs/history/{id}", reportId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        mockMvc.perform(get("/api/logs/history/{id}", reportId))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @DisplayName("GET /api/logs/history - should fetch recent history reports list")
    void testHistoryEndpoint() throws Exception {
        mockMvc.perform(get("/api/logs/history"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @DisplayName("POST /api/logs/analyze - should return 400 when file is empty")
    void testAnalyzeLogEmptyFile() throws Exception {
        MockMultipartFile emptyFile = new MockMultipartFile("file", "empty.log", "text/plain", new byte[0]);

        mockMvc.perform(multipart("/api/logs/analyze").file(emptyFile))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @DisplayName("GET / and /actuator/health - should expose operational metadata and health")
    void testRootAndActuatorHealth() throws Exception {
        mockMvc.perform(get("/"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("UP"));

        mockMvc.perform(get("/actuator/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }
}
