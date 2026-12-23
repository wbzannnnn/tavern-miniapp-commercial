package com.tavern.api.domain.member;

import java.time.LocalDateTime;

public record MemberDto(
    Long id,
    String openid,
    String unionid,
    String nickname,
    String avatarUrl,
    String phone,
    int points,
    boolean enabled,
    LocalDateTime lastLoginAt,
    LocalDateTime createdAt
) {}
