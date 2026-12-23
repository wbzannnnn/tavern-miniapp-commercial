package com.tavern.api.domain.order;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record OrderItemRequest(
    @NotNull Long productId,
    @NotBlank String name,
    @NotNull BigDecimal price,
    @Min(1) int quantity
) {
}
