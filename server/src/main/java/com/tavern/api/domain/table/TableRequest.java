package com.tavern.api.domain.table;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record TableRequest(
    @NotBlank String tableNo,
    @NotBlank String name,
    String tableType,
    @Min(1) Integer seats,
    String area,
    String status,
    Boolean enabled
) {
}
