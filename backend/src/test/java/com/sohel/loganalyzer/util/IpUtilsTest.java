package com.sohel.loganalyzer.util;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class IpUtilsTest {

    @Test
    @DisplayName("Should extract IPv4 address from SSH log line")
    void testExtractIpFromSshLog() {
        String line = "Failed password for invalid user admin from 192.168.1.100 port 22 ssh2";
        assertEquals("192.168.1.100", IpUtils.extractIp(line));
    }

    @Test
    @DisplayName("Should extract trailing IP from simple log line")
    void testExtractIpSimple() {
        String line = "Failed password from 10.0.0.5";
        assertEquals("10.0.0.5", IpUtils.extractIp(line));
    }

    @Test
    @DisplayName("Should extract IPv6 address from log line")
    void testExtractIpv6() {
        String line = "2026-08-02 08:01:02 Failed password for root from [2001:db8::42] port 55221 ssh2";
        assertEquals("2001:db8::42", IpUtils.extractIp(line));
    }

    @Test
    @DisplayName("Should return null for line without IP address")
    void testExtractIpNull() {
        String line = "2026-08-02 08:00:00 INFO Application started cleanly";
        assertNull(IpUtils.extractIp(line));
    }

    @Test
    @DisplayName("Should validate valid IPv4 and IPv6 formats")
    void testIsValidIp() {
        assertTrue(IpUtils.isValidIp("192.168.1.1"));
        assertTrue(IpUtils.isValidIp("2001:db8::1"));
        assertFalse(IpUtils.isValidIp("256.300.1.1"));
        assertFalse(IpUtils.isValidIp("invalid_ip"));
    }

    @Test
    @DisplayName("Should extract targeted username and time bucket")
    void testExtractUsernameAndBucket() {
        String line = "2026-08-02 08:04:45 Failed password for invalid user admin from 45.33.32.156 port 38902 ssh2";
        assertEquals("admin", IpUtils.extractUsername(line));
        assertEquals("08:04", IpUtils.extractTimeBucket(line));
    }
}
