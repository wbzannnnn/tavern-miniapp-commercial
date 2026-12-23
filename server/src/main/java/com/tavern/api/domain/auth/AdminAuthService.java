package com.tavern.api.domain.auth;

import com.tavern.api.infrastructure.security.JwtTokenProvider;
import com.tavern.api.infrastructure.security.CurrentAccountService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AdminAuthService {

  private final JdbcTemplate jdbcTemplate;
  private final JwtTokenProvider jwtTokenProvider;
  private final PasswordEncoder passwordEncoder;
  private final CurrentAccountService currentAccounts;

  public AdminAuthService(JdbcTemplate jdbcTemplate, JwtTokenProvider jwtTokenProvider,
                          PasswordEncoder passwordEncoder, CurrentAccountService currentAccounts) {
    this.jdbcTemplate = jdbcTemplate;
    this.jwtTokenProvider = jwtTokenProvider;
    this.passwordEncoder = passwordEncoder;
    this.currentAccounts = currentAccounts;
  }

  public AdminLoginResponse login(String username, String password) {
    var users = jdbcTemplate.query(
        "SELECT id, username, password_hash, display_name, role FROM tavern_admin_user WHERE username = ? AND enabled = 1",
        (rs, rowNum) -> new Object[]{
            rs.getLong("id"),
            rs.getString("username"),
            rs.getString("password_hash"),
            rs.getString("display_name"),
            rs.getString("role")
        },
        username
    );

    if (users.isEmpty()) {
      throw new RuntimeException("用户名或密码错误");
    }

    Object[] user = users.get(0);
    Long userId = (Long) user[0];
    String passwordHash = (String) user[2];
    String displayName = (String) user[3];
    String role = (String) user[4];

    if (!passwordEncoder.matches(password, passwordHash)) {
      jdbcTemplate.update(
          "INSERT INTO tavern_admin_login_log (admin_user_id, username, success, message) VALUES (?, ?, 0, ?)",
          userId, username, "密码错误");
      throw new RuntimeException("用户名或密码错误");
    }

    var current = currentAccounts.findAdmin(userId, (String) user[1])
        .orElseThrow(() -> new org.springframework.security.authentication.DisabledException("账号或角色已停用"));
    var permissions = current.permissions();
    boolean readonly = current.readonly();
    role = current.role();

    String token = jwtTokenProvider.generateAdminToken(userId, username, role, readonly, permissions);

    jdbcTemplate.update("UPDATE tavern_admin_user SET last_login_at = NOW() WHERE id = ?", userId);
    jdbcTemplate.update(
        "INSERT INTO tavern_admin_login_log (admin_user_id, username, success, message) VALUES (?, ?, 1, '登录成功')",
        userId, username);

    return new AdminLoginResponse(token, userId, username, displayName, role, readonly, permissions);
  }
}
