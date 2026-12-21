package com.sohel.loganalyzer.validation;

import com.sohel.loganalyzer.exception.InvalidLogFileException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import static org.junit.jupiter.api.Assertions.*;

class LogFileValidatorTest {

    private LogFileValidator validator;

    @BeforeEach
    void setUp() {
        validator = new LogFileValidator();
    }

    @Test
    @DisplayName("Should throw exception when file is null or empty")
    void testValidateEmptyFile() {
        MockMultipartFile emptyFile = new MockMultipartFile("file", "test.log", "text/plain", new byte[0]);
        assertThrows(InvalidLogFileException.class, () -> validator.validate(emptyFile));
    }

    @Test
    @DisplayName("Should throw exception for unsupported file extension")
    void testValidateUnsupportedExtension() {
        MockMultipartFile invalidExt = new MockMultipartFile("file", "test.exe", "application/octet-stream", "content".getBytes());
        assertThrows(InvalidLogFileException.class, () -> validator.validate(invalidExt));
    }

    @Test
    @DisplayName("Should reject binary content disguised with .log extension")
    void testRejectBinaryFile() {
        byte[] binaryBytes = new byte[]{0x7f, 0x45, 0x4c, 0x46, 0x00, 0x01};
        MockMultipartFile binaryFile = new MockMultipartFile("file", "fake.log", "text/plain", binaryBytes);
        assertThrows(InvalidLogFileException.class, () -> validator.validate(binaryFile));
    }

    @Test
    @DisplayName("Should sanitize filenames containing path traversal characters")
    void testSanitizeFilename() {
        assertEquals("evil.log", validator.sanitizeFileName("../../etc/evil.log"));
        assertEquals("my_app_1_.log", validator.sanitizeFileName("my app(1).log"));
    }

    @Test
    @DisplayName("Should pass validation for valid .log file")
    void testValidateSuccess() {
        MockMultipartFile validFile = new MockMultipartFile("file", "app.log", "text/plain", "INFO Log content".getBytes());
        assertDoesNotThrow(() -> validator.validate(validFile));
    }
}
