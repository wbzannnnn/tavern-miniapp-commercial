package com.tavern.api.domain.table;

import jakarta.validation.constraints.NotBlank;

public record TableStatusRequest(@NotBlank String status) {
}
