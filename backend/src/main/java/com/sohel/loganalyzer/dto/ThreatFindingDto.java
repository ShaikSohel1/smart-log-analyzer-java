package com.sohel.loganalyzer.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ThreatFindingDto {
    private String category;
    private String severity;
    private int occurrences;
    private String title;
    private String description;
    private String recommendation;
}
