package com.tavern.api.domain.auth;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AdminUserService {

  private final JdbcTemplate jdbcTemplate;
  private final PasswordEncoder passwordEncoder;

  public AdminUserService(JdbcTemplate jdbcTemplate, PasswordEncoder passwordEncoder) {
    this.jdbcTemplate = jdbcTemplate;
    this.passwordEncoder = passwordEncoder;
  }

  public List<AdminUserDto> list() {
    return jdbcTemplate.query(
        "SELECT id, username, display_name, role, phone, enabled, last_login_at, created_at "
        + "FROM tavern_admin_user ORDER BY id",
        adminUserMapper());
  }

  public AdminUserDto get(Long id) {
    var list = jdbcTemplate.query(
        "SELECT id, username, display_name, role, phone, enabled, last_login_at, created_at "
        + "FROM tavern_admin_user WHERE id = ?",
        adminUserMapper(), id);
    if (list.isEmpty()) {
      throw new RuntimeException("管理员不存在");
    }
    return list.get(0);
  }

  public AdminUserDto create(String username, String password, String displayName,
                             String role, String phone) {
    requireActiveRole(role);
    String hash = passwordEncoder.encode(password);
    var keyHolder = new GeneratedKeyHolder();
    jdbcTemplate.update(connection -> {
      var statement = connection.prepareStatement("""
          INSERT INTO tavern_admin_user (username, password_hash, display_name, role, phone)
          VALUES (?, ?, ?, ?, ?)
          """, new String[]{"id"});
      statement.setString(1, username);
      statement.setString(2, hash);
      statement.setString(3, displayName);
      statement.setString(4, role);
      statement.setString(5, phone == null ? "" : phone);
      return statement;
    }, keyHolder);
    return get(java.util.Objects.requireNonNull(keyHolder.getKey(), "账号创建失败").longValue());
  }

  public AdminUserDto update(Long id, String displayName, String role, String phone,
                             Boolean enabled) {
    get(id);
    if (role != null) requireActiveRole(role);
    jdbcTemplate.update("""
        UPDATE tavern_admin_user
        SET display_name = COALESCE(?, display_name), role = COALESCE(?, role),
            phone = COALESCE(?, phone), enabled = COALESCE(?, enabled)
        WHERE id = ?
        """, displayName, role, phone, enabled == null ? null : (enabled ? 1 : 0), id);
    return get(id);
  }

  public void delete(Long id) {
    jdbcTemplate.update("DELETE FROM tavern_admin_user WHERE id = ?", id);
  }

  private void requireActiveRole(String role) {
    Integer count = jdbcTemplate.queryForObject(
        "SELECT COUNT(*) FROM tavern_admin_role WHERE role_key = ? AND enabled = 1", Integer.class, role);
    if (count == null || count == 0) throw new IllegalArgumentException("请选择有效的商家角色");
  }

  private RowMapper<AdminUserDto> adminUserMapper() {
    return (rs, rowNum) -> new AdminUserDto(
        rs.getLong("id"),
        rs.getString("username"),
        rs.getString("display_name"),
        rs.getString("role"),
        rs.getString("phone"),
        rs.getInt("enabled") == 1,
        toLocalDateTime(rs.getTimestamp("last_login_at")),
        toLocalDateTime(rs.getTimestamp("created_at"))
    );
  }

  private LocalDateTime toLocalDateTime(Timestamp ts) {
    return ts == null ? null : ts.toLocalDateTime();
  }
}
