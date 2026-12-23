package com.tavern.api.infrastructure.security;

import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

/** Resolves current account state instead of trusting authorization snapshots in a JWT. */
@Service
public class CurrentAccountService {
  private final JdbcTemplate jdbc;

  public CurrentAccountService(JdbcTemplate jdbc) {
    this.jdbc = jdbc;
  }

  public Optional<AdminUserDetails> findAdmin(Long id, String username) {
    if (id == null || username == null || username.isBlank()) return Optional.empty();
    var accounts = jdbc.query("""
        SELECT u.id, u.username, u.role, r.readonly
        FROM tavern_admin_user u
        JOIN tavern_admin_role r ON r.role_key = u.role
        WHERE u.id = ? AND u.username = ? AND u.enabled = 1 AND r.enabled = 1
        """, (rs, row) -> new AdminUserDetails(rs.getLong("id"), rs.getString("username"),
            rs.getString("role"), rs.getBoolean("readonly"), List.of()), id, username);
    if (accounts.isEmpty()) return Optional.empty();

    var account = accounts.get(0);
    var permissions = jdbc.queryForList("""
        SELECT p.permission_key FROM tavern_admin_permission p
        JOIN tavern_admin_role_permission rp ON rp.permission_key = p.permission_key
        WHERE rp.role_key = ? ORDER BY p.permission_key
        """, String.class, account.role());
    return Optional.of(new AdminUserDetails(account.userId(), account.username(), account.role(),
        account.readonly(), List.copyOf(permissions)));
  }

  public Optional<String> findMemberOpenid(Long id, String openid) {
    if (id == null || openid == null || openid.isBlank()) return Optional.empty();
    return jdbc.queryForList("""
        SELECT openid FROM tavern_member WHERE id = ? AND openid = ? AND enabled = 1
        """, String.class, id, openid).stream().findFirst();
  }
}
