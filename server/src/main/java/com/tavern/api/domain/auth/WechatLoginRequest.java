package com.tavern.api.domain.auth;

import jakarta.validation.constraints.NotBlank;

public record WechatLoginRequest(@NotBlank String code) {}
