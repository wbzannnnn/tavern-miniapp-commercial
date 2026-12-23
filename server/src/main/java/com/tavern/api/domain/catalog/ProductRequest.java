package com.tavern.api.domain.catalog;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

public record ProductRequest(
    @NotBlank String category,
    @NotBlank String name,
    String sku,
    String initial,
    @NotNull BigDecimal price,
    BigDecimal originalPrice,
    String unit,
    @Min(0) Integer stock,
    @Min(0) Integer stockWarn,
    String image,
    List<String> gallery,
    List<String> tags,
    String alcohol,
    String description,
    Boolean enabled
) {
}
