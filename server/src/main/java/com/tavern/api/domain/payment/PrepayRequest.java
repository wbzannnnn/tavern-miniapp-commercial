package com.tavern.api.domain.payment;

import jakarta.validation.constraints.NotBlank;

public record PrepayRequest(@NotBlank String orderId) {}
