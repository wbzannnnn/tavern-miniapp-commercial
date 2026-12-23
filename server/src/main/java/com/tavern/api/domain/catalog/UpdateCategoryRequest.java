package com.tavern.api.domain.catalog;

import jakarta.validation.constraints.NotBlank;

public record UpdateCategoryRequest(
    @NotBlank String name,
    Integer sortNo,
    Boolean enabled
) {
}
