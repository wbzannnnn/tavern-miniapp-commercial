package com.tavern.api.domain.auth;

import java.util.List;

public record AdminLoginResponse(
    String token,
    Long userId,
    String username,
    String displayName,
    String role,
    boolean readonly,
    List<String> permissions
) {}
