package com.tavern.api.infrastructure.security;

import java.util.List;

public record AdminUserDetails(
    Long userId,
    String username,
    String role,
    boolean readonly,
    List<String> permissions
) {}
