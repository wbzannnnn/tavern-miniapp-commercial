package com.tavern.api.domain.auth;

public record MemberLoginResponse(
    String token,
    Long memberId,
    String openid,
    boolean newMember,
    String nickname,
    String avatarUrl,
    String phone
) {}
