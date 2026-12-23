package com.tavern.api.domain.member;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class MemberService {

  private final JdbcTemplate jdbcTemplate;

  public MemberService(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  public List<MemberDto> list() {
    return jdbcTemplate.query(
        "SELECT id, openid, unionid, nickname, avatar_url, phone, points, enabled, "
        + "last_login_at, created_at FROM tavern_member ORDER BY id DESC",
        memberMapper());
  }

  public MemberDto get(Long id) {
    var list = jdbcTemplate.query(
        "SELECT id, openid, unionid, nickname, avatar_url, phone, points, enabled, "
        + "last_login_at, created_at FROM tavern_member WHERE id = ?",
        memberMapper(), id);
    if (list.isEmpty()) {
      throw new RuntimeException("会员不存在");
    }
    return list.get(0);
  }

  public MemberDto updatePoints(Long id, int points) {
    jdbcTemplate.update("UPDATE tavern_member SET points = ? WHERE id = ?", points, id);
    return get(id);
  }

  public void toggleEnabled(Long id, boolean enabled) {
    jdbcTemplate.update("UPDATE tavern_member SET enabled = ? WHERE id = ?",
        enabled ? 1 : 0, id);
  }

  private java.sql.ResultSet memberResultSet(java.sql.ResultSet rs) throws java.sql.SQLException {
    return rs;
  }

  private org.springframework.jdbc.core.RowMapper<MemberDto> memberMapper() {
    return (rs, rowNum) -> new MemberDto(
        rs.getLong("id"),
        rs.getString("openid"),
        rs.getString("unionid"),
        rs.getString("nickname"),
        rs.getString("avatar_url"),
        rs.getString("phone"),
        rs.getInt("points"),
        rs.getInt("enabled") == 1,
        toLocalDateTime(rs.getTimestamp("last_login_at")),
        toLocalDateTime(rs.getTimestamp("created_at"))
    );
  }

  private LocalDateTime toLocalDateTime(Timestamp ts) {
    return ts == null ? null : ts.toLocalDateTime();
  }
}
