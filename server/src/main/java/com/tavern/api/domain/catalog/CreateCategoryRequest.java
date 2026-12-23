package com.tavern.api.domain.catalog;

import jakarta.validation.constraints.NotBlank;

public record CreateCategoryRequest(
    @NotBlank String key,
    @NotBlank String name,
    Integer sortNo
) {
}
