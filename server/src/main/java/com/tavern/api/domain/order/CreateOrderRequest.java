package com.tavern.api.domain.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record CreateOrderRequest(
    @NotBlank String contactName,
    @NotBlank String phone,
    String tableNo,
    String remark,
    @Valid @NotEmpty List<OrderItemRequest> items
) {
}
