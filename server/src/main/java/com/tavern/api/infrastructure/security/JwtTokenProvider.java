package com.tavern.api.infrastructure.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.util.Date;
import java.util.List;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class JwtTokenProvider {

  private final SecretKey secretKey;
  private final long adminExpiration;
  private final long appExpiration;

  public JwtTokenProvider(
      @Value("${tavern.jwt.secret}") String secret,
      @Value("${tavern.jwt.admin-expiration}") long adminExpiration,
      @Value("${tavern.jwt.app-expiration}") long appExpiration) {
    this.secretKey = Keys.hmacShaKeyFor(secret.getBytes());
    this.adminExpiration = adminExpiration;
    this.appExpiration = appExpiration;
  }

  public String generateAdminToken(Long userId, String username, String role,
                                   boolean readonly, List<String> permissions) {
    Date now = new Date();
    Date expiry = new Date(now.getTime() + adminExpiration * 1000);

    return Jwts.builder()
        .subject(String.valueOf(userId))
        .claim("username", username)
        .claim("role", role)
        .claim("readonly", readonly)
        .claim("permissions", permissions)
        .claim("type", "admin")
        .issuedAt(now)
        .expiration(expiry)
        .signWith(secretKey)
        .compact();
  }

  public String generateMemberToken(Long memberId, String openid) {
    Date now = new Date();
    Date expiry = new Date(now.getTime() + appExpiration * 1000);

    return Jwts.builder()
        .subject(String.valueOf(memberId))
        .claim("openid", openid)
        .claim("type", "member")
        .issuedAt(now)
        .expiration(expiry)
        .signWith(secretKey)
        .compact();
  }

  public boolean validateToken(String token) {
    try {
      Jwts.parser().verifyWith(secretKey).build().parseSignedClaims(token);
      return true;
    } catch (JwtException e) {
      return false;
    }
  }

  public Claims parseClaims(String token) {
    return Jwts.parser().verifyWith(secretKey).build()
        .parseSignedClaims(token).getPayload();
  }

  public String getUserId(String token) {
    return parseClaims(token).getSubject();
  }

  public String getTokenType(String token) {
    return parseClaims(token).get("type", String.class);
  }

  public String getRole(String token) {
    return parseClaims(token).get("role", String.class);
  }

  public boolean isReadonly(String token) {
    Boolean ro = parseClaims(token).get("readonly", Boolean.class);
    return ro != null && ro;
  }

  @SuppressWarnings("unchecked")
  public List<String> getPermissions(String token) {
    return parseClaims(token).get("permissions", List.class);
  }

  public String getUsername(String token) {
    return parseClaims(token).get("username", String.class);
  }

  public String getOpenid(String token) {
    return parseClaims(token).get("openid", String.class);
  }
}
