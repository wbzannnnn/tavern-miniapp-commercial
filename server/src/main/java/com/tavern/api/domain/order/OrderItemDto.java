package com.tavern.api.domain.order;

import java.math.BigDecimal;

public record OrderItemDto(
    Long productId,
    String name,
    BigDecimal price,
    int quantity
) {
}
