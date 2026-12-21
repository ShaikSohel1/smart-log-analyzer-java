package com.sohel.loganalyzer.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.sohel.loganalyzer.config.AnalyzerProperties;
import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class RateLimitingFilterTest {

    @Test
    @DisplayName("Should allow requests within quota and return 429 once limit exceeded")
    void testRateLimitingEnforced() throws Exception {
        AnalyzerProperties props = new AnalyzerProperties();
        props.setRateLimitEnabled(true);
        props.setRateLimitRequestsPerMinute(2);

        ObjectMapper mapper = new ObjectMapper().registerModule(new JavaTimeModule());
        RateLimitingFilter filter = new RateLimitingFilter(props, mapper);
        FilterChain chain = mock(FilterChain.class);

        for (int i = 0; i < 2; i++) {
            MockHttpServletRequest req = new MockHttpServletRequest("GET", "/api/logs/history");
            req.setRemoteAddr("203.0.113.10");
            MockHttpServletResponse res = new MockHttpServletResponse();
            filter.doFilter(req, res, chain);
            assertEquals(200, res.getStatus());
        }

        MockHttpServletRequest blockedReq = new MockHttpServletRequest("GET", "/api/logs/history");
        blockedReq.setRemoteAddr("203.0.113.10");
        MockHttpServletResponse blockedRes = new MockHttpServletResponse();
        filter.doFilter(blockedReq, blockedRes, chain);

        assertEquals(429, blockedRes.getStatus());
        assertNotNull(blockedRes.getHeader("Retry-After"));
        assertTrue(blockedRes.getContentAsString().contains("Rate limit exceeded"));
        verify(chain, times(2)).doFilter(any(), any());
    }
}
