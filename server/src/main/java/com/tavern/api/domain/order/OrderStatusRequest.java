package com.tavern.api.domain.order;

import jakarta.validation.constraints.NotBlank;

public record OrderStatusRequest(@NotBlank String status) {
}
