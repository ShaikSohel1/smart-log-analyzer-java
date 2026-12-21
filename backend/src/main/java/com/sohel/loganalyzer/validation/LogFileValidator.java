package com.sohel.loganalyzer.validation;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Paths;
import java.util.Set;
import com.sohel.loganalyzer.config.AnalyzerProperties;
import com.sohel.loganalyzer.exception.InvalidLogFileException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

@Component
public class LogFileValidator {

    private static final long DEFAULT_MAX_FILE_SIZE = 10L * 1024 * 1024;
    private static final int BINARY_SNIFF_BYTES = 4096;
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(".log", ".txt", ".out");

    private final long maxFileSizeBytes;

    public LogFileValidator() {
        this.maxFileSizeBytes = DEFAULT_MAX_FILE_SIZE;
    }

    @Autowired
    public LogFileValidator(AnalyzerProperties properties) {
        this.maxFileSizeBytes = properties != null && properties.getMaxFileSizeBytes() > 0
                ? properties.getMaxFileSizeBytes()
                : DEFAULT_MAX_FILE_SIZE;
    }

    public void validate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new InvalidLogFileException("Uploaded log file cannot be null or empty.");
        }

        if (file.getSize() > maxFileSizeBytes) {
            throw new InvalidLogFileException("File size exceeds maximum limit of 10 MB.");
        }

        String originalFilename = file.getOriginalFilename();
        if (originalFilename != null && !originalFilename.trim().isEmpty()) {
            String lower = sanitizeFileName(originalFilename).toLowerCase();
            boolean validExt = ALLOWED_EXTENSIONS.stream().anyMatch(lower::endsWith);
            if (!validExt) {
                throw new InvalidLogFileException("Invalid file extension. Allowed extensions are .log, .txt, .out");
            }
        }

        rejectBinaryContent(file);
    }

    public String sanitizeFileName(String rawName) {
        if (rawName == null || rawName.isBlank()) {
            return "uploaded_log.log";
        }
        String baseName = Paths.get(rawName).getFileName().toString();
        String cleaned = baseName.replaceAll("[^a-zA-Z0-9._-]", "_");
        if (cleaned.isBlank()) {
            return "uploaded_log.log";
        }
        return cleaned.length() > 120 ? cleaned.substring(0, 120) : cleaned;
    }

    private void rejectBinaryContent(MultipartFile file) {
        byte[] buffer = new byte[BINARY_SNIFF_BYTES];
        try (InputStream is = file.getInputStream()) {
            int read = is.read(buffer);
            for (int i = 0; i < read; i++) {
                if (buffer[i] == 0) {
                    throw new InvalidLogFileException("Binary files are not supported. Please upload a plain-text log file.");
                }
            }
        } catch (InvalidLogFileException e) {
            throw e;
        } catch (IOException e) {
            throw new InvalidLogFileException("Unable to inspect uploaded file content.");
        }
    }
}
