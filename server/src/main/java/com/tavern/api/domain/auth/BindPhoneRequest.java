package com.tavern.api.domain.auth;

import jakarta.validation.constraints.NotBlank;

public record BindPhoneRequest(@NotBlank String code) {}
