package com.tavern.api.infrastructure.security;

import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

public class JwtAuthenticationFilter extends OncePerRequestFilter {

  private final JwtTokenProvider jwtTokenProvider;
  private final CurrentAccountService currentAccounts;

  public JwtAuthenticationFilter(JwtTokenProvider jwtTokenProvider, CurrentAccountService currentAccounts) {
    this.jwtTokenProvider = jwtTokenProvider;
    this.currentAccounts = currentAccounts;
  }

  @Override
  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                  FilterChain chain) throws ServletException, IOException {
    String header = request.getHeader("Authorization");

    if (header != null && header.startsWith("Bearer ")) {
      String token = header.substring(7);
      try {
        var claims = jwtTokenProvider.parseClaims(token);
        String type = claims.get("type", String.class);
        Long userId = Long.valueOf(claims.getSubject());
        if ("admin".equals(type)) {
          currentAccounts.findAdmin(userId, claims.get("username", String.class)).ifPresent(account -> {
            request.setAttribute("role", account.role());
            request.setAttribute("username", account.username());
            request.setAttribute("readonly", account.readonly());
            request.setAttribute("permissions", account.permissions());
            var authorities = java.util.stream.Stream.concat(account.permissions().stream(),
                    java.util.stream.Stream.of("ROLE_ADMIN"))
                .map(SimpleGrantedAuthority::new).toList();
            authenticate(request, userId, type, authorities);
          });
        } else if ("member".equals(type)) {
          currentAccounts.findMemberOpenid(userId, claims.get("openid", String.class)).ifPresent(openid -> {
            request.setAttribute("openid", openid);
            authenticate(request, userId, type, List.of(new SimpleGrantedAuthority("ROLE_MEMBER")));
          });
        }
      } catch (JwtException | IllegalArgumentException e) {
        SecurityContextHolder.clearContext();
      }
    }
    chain.doFilter(request, response);
  }

  private void authenticate(HttpServletRequest request, Long userId, String type,
                            List<SimpleGrantedAuthority> authorities) {
    request.setAttribute("userId", userId);
    request.setAttribute("tokenType", type);
    // Member and merchant numeric IDs belong to separate namespaces.
    var auth = new UsernamePasswordAuthenticationToken(type + ":" + userId, null, authorities);
    SecurityContextHolder.getContext().setAuthentication(auth);
  }
}
