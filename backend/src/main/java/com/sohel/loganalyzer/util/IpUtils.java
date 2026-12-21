package com.sohel.loganalyzer.util;

import java.net.InetAddress;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class IpUtils {

    private static final Pattern IPV4_PATTERN = Pattern.compile(
            "\\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\b"
    );

    // Matches bracketed or standalone IPv6 candidates (with optional %zone)
    private static final Pattern IPV6_CANDIDATE_PATTERN = Pattern.compile(
            "(?:\\[([0-9a-fA-F:]{2,39})\\]|(?<![0-9a-fA-F:])([0-9a-fA-F]{0,4}:[0-9a-fA-F:]{2,38})(?![0-9a-fA-F:]))"
    );

    private static final Pattern SSH_USER_PATTERN = Pattern.compile(
            "(?:Failed password for (?:invalid user )?|Invalid user |Accepted (?:password|publickey) for |user[=\\s'\"]+)([a-zA-Z0-9._-]{1,64})",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern ISO_TIMESTAMP_PATTERN = Pattern.compile(
            "^(\\d{4}-\\d{2}-\\d{2})[T\\s](\\d{2}):(\\d{2})"
    );

    private static final Pattern SYSLOG_TIMESTAMP_PATTERN = Pattern.compile(
            "^([A-Z][a-z]{2}\\s+\\d{1,2}\\s+\\d{2}):(\\d{2}):\\d{2}"
    );

    private static final Pattern CLF_TIMESTAMP_PATTERN = Pattern.compile(
            "\\[(\\d{2}/[A-Za-z]{3}/\\d{4}:\\d{2}):(\\d{2}):\\d{2}"
    );

    private IpUtils() {
    }

    public static String extractIp(String line) {
        if (line == null || line.isBlank()) {
            return null;
        }

        Matcher v4Matcher = IPV4_PATTERN.matcher(line);
        if (v4Matcher.find()) {
            return v4Matcher.group();
        }

        Matcher v6Matcher = IPV6_CANDIDATE_PATTERN.matcher(line);
        while (v6Matcher.find()) {
            String candidate = v6Matcher.group(1) != null ? v6Matcher.group(1) : v6Matcher.group(2);
            if (candidate != null && candidate.contains(":") && isValidIpv6(candidate)) {
                return candidate.toLowerCase();
            }
        }

        String[] parts = line.trim().split("\\s+");
        if (parts.length > 0) {
            String candidate = parts[parts.length - 1];
            if (candidate.matches(".*\\d+\\.\\d+\\.\\d+\\.\\d+.*")) {
                String cleaned = candidate.replaceAll("[^0-9.]", "");
                if (isValidIp(cleaned)) {
                    return cleaned;
                }
            }
        }

        return null;
    }

    public static boolean isValidIp(String ip) {
        if (ip == null || ip.isBlank()) {
            return false;
        }
        return IPV4_PATTERN.matcher(ip).matches() || isValidIpv6(ip);
    }

    private static boolean isValidIpv6(String candidate) {
        if (candidate == null || !candidate.contains(":") || candidate.matches("^\\d{1,2}:\\d{2}(:\\d{2})?$")) {
            // Avoid mistaking HH:mm or HH:mm:ss timestamps for IPv6
            return false;
        }
        long colonCount = candidate.chars().filter(c -> c == ':').count();
        if (colonCount < 2) {
            return false;
        }
        try {
            InetAddress addr = InetAddress.getByName(candidate);
            return addr.getAddress().length == 16;
        } catch (Exception e) {
            return false;
        }
    }

    public static String extractUsername(String line) {
        if (line == null || line.isBlank()) {
            return null;
        }
        Matcher matcher = SSH_USER_PATTERN.matcher(line);
        if (matcher.find()) {
            String user = matcher.group(1);
            if (user != null && !user.equalsIgnoreCase("from") && !user.equalsIgnoreCase("port")) {
                return user;
            }
        }
        return null;
    }

    public static String extractTimeBucket(String line) {
        if (line == null || line.isBlank()) {
            return null;
        }
        Matcher iso = ISO_TIMESTAMP_PATTERN.matcher(line);
        if (iso.find()) {
            return iso.group(2) + ":" + iso.group(3);
        }
        Matcher syslog = SYSLOG_TIMESTAMP_PATTERN.matcher(line);
        if (syslog.find()) {
            return syslog.group(1) + ":" + syslog.group(2);
        }
        Matcher clf = CLF_TIMESTAMP_PATTERN.matcher(line);
        if (clf.find()) {
            return clf.group(1).substring(clf.group(1).indexOf(':') + 1) + ":" + clf.group(2);
        }
        return null;
    }
}
