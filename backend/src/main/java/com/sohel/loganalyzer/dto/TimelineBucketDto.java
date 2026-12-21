package com.sohel.loganalyzer.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TimelineBucketDto {
    private String label;
    private int totalEvents;
    private int errorEvents;
    private int authFailures;
}
