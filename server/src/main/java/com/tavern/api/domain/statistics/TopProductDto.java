package com.tavern.api.domain.statistics;

import java.math.BigDecimal;

public record TopProductDto(
    Long productId,
    String name,
    int salesCount,
    BigDecimal revenue
) {}
