package com.tavern.api.config;

import com.tavern.api.infrastructure.security.JwtAuthenticationFilter;
import com.tavern.api.infrastructure.security.JwtTokenProvider;
import com.tavern.api.infrastructure.security.CurrentAccountService;
import java.util.Arrays;
import java.util.List;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

  private final JwtTokenProvider jwtTokenProvider;
  private final CurrentAccountService currentAccounts;

  public SecurityConfig(JwtTokenProvider jwtTokenProvider, CurrentAccountService currentAccounts) {
    this.jwtTokenProvider = jwtTokenProvider;
    this.currentAccounts = currentAccounts;
  }

  @Bean
  public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http
        .cors(cors -> cors.configurationSource(corsConfigurationSource()))
        .csrf(csrf -> csrf.disable())
        .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(auth -> auth
            .requestMatchers(org.springframework.http.HttpMethod.OPTIONS, "/**").permitAll()
            .requestMatchers("/health", "/app/auth/login", "/admin/auth/login", "/app/payments/wechat/notify").permitAll()
            .requestMatchers(org.springframework.http.HttpMethod.GET, "/app/catalog/**", "/app/tables", "/app/tables/*/sessions", "/app/tables/sessions/*/seats", "/uploads/file/**").permitAll()
            .requestMatchers("/uploads/image").hasAuthority("catalog:manage")
            .requestMatchers("/app/**").hasRole("MEMBER")
            .requestMatchers("/admin/**").hasRole("ADMIN")
            .anyRequest().denyAll()
        )
        .exceptionHandling(errors -> errors
            .authenticationEntryPoint((request, response, error) -> {
              response.setStatus(401); response.setContentType("application/json;charset=UTF-8");
              response.getWriter().write("{\"code\":401,\"message\":\"请先登录\",\"data\":null}");
            })
            .accessDeniedHandler((request, response, error) -> {
              response.setStatus(403); response.setContentType("application/json;charset=UTF-8");
              response.getWriter().write("{\"code\":403,\"message\":\"无权访问\",\"data\":null}");
            }))
        .addFilterBefore(
            new JwtAuthenticationFilter(jwtTokenProvider, currentAccounts),
            UsernamePasswordAuthenticationFilter.class
        );

    return http.build();
  }

  @Bean
  public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration config = new CorsConfiguration();
    config.setAllowedOriginPatterns(List.of("*"));
    config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
    config.setAllowedHeaders(List.of("*"));
    config.setAllowCredentials(true);
    config.setMaxAge(3600L);

    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", config);
    return source;
  }

  @Bean
  public PasswordEncoder passwordEncoder() {
    return PasswordEncoderFactories.createDelegatingPasswordEncoder();
  }
}
