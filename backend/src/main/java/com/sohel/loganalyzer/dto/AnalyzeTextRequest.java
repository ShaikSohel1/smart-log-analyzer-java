package com.sohel.loganalyzer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AnalyzeTextRequest {

    @Size(max = 120, message = "File name must not exceed 120 characters.")
    private String fileName;

    @NotBlank(message = "Log content cannot be blank.")
    @Size(max = 2_000_000, message = "Log text content exceeds 2MB inline limit. Upload a file for larger logs.")
    private String content;
}
