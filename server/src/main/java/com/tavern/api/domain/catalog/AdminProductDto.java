package com.tavern.api.domain.catalog;

import java.math.BigDecimal;
import java.util.List;

public record AdminProductDto(
    Long id,
    String sku,
    String name,
    String initial,
    String category,
    String categoryName,
    BigDecimal price,
    BigDecimal originalPrice,
    String unit,
    Integer stock,
    Integer stockWarn,
    Integer salesCount,
    String image,
    List<String> gallery,
    List<String> tags,
    String alcohol,
    String description,
    Boolean enabled
) {
}
