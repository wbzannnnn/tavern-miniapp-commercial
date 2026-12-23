package com.tavern.api.domain.auth;

import java.time.LocalDateTime;

public record AdminUserDto(
    Long id,
    String username,
    String displayName,
    String role,
    String phone,
    boolean enabled,
    LocalDateTime lastLoginAt,
    LocalDateTime createdAt
) {}
