package com.tavern.api.domain.auth;

import cn.binarywang.wx.miniapp.api.WxMaService;
import cn.binarywang.wx.miniapp.bean.WxMaJscode2SessionResult;
import cn.binarywang.wx.miniapp.bean.WxMaPhoneNumberInfo;
import com.tavern.api.infrastructure.security.JwtTokenProvider;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.security.authentication.DisabledException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MemberAuthService {

  private final JdbcTemplate jdbcTemplate;
  private final JwtTokenProvider jwtTokenProvider;
  private final WxMaService wxMaService;

  public MemberAuthService(JdbcTemplate jdbcTemplate, JwtTokenProvider jwtTokenProvider,
                           WxMaService wxMaService) {
    this.jdbcTemplate = jdbcTemplate;
    this.jwtTokenProvider = jwtTokenProvider;
    this.wxMaService = wxMaService;
  }

  @Transactional
  public MemberLoginResponse wechatLogin(String code) {
    WxMaJscode2SessionResult session;
    try {
      session = wxMaService.getUserService().getSessionInfo(code);
    } catch (Exception e) {
      throw new RuntimeException("微信登录失败: " + e.getMessage());
    }

    String openid = session.getOpenid();
    if (openid == null || openid.isBlank()) {
      throw new IllegalArgumentException("微信登录未返回有效用户身份");
    }

    var members = jdbcTemplate.query(
        "SELECT id, nickname, avatar_url, phone, enabled FROM tavern_member WHERE openid = ?",
        (rs, rowNum) -> new Object[]{
            rs.getLong("id"),
            rs.getString("nickname"),
            rs.getString("avatar_url"),
            rs.getString("phone"),
            rs.getBoolean("enabled")
        },
        openid
    );

    boolean newMember = false;
    Long memberId;
    String nickname;
    String avatarUrl;
    String phone;

    if (members.isEmpty()) {
      var keyHolder = new GeneratedKeyHolder();
      jdbcTemplate.update(connection -> {
        var statement = connection.prepareStatement(
            "INSERT INTO tavern_member (openid, last_login_at) VALUES (?, CURRENT_TIMESTAMP)", new String[]{"id"});
        statement.setString(1, openid);
        return statement;
      }, keyHolder);
      memberId = java.util.Objects.requireNonNull(keyHolder.getKey(), "会员创建失败").longValue();
      nickname = "";
      avatarUrl = "";
      phone = "";
      newMember = true;
    } else {
      Object[] member = members.get(0);
      if (!Boolean.TRUE.equals(member[4])) throw new DisabledException("会员账号已停用");
      memberId = (Long) member[0];
      nickname = (String) member[1];
      avatarUrl = (String) member[2];
      phone = (String) member[3];
      jdbcTemplate.update(
          "UPDATE tavern_member SET last_login_at = NOW() WHERE id = ?", memberId);
    }

    String token = jwtTokenProvider.generateMemberToken(memberId, openid);

    jdbcTemplate.update(
        "INSERT INTO tavern_member_login_log (member_id, openid) VALUES (?, ?)",
        memberId, openid);

    return new MemberLoginResponse(token, memberId, openid, newMember, nickname, avatarUrl, phone);
  }

  public MemberLoginResponse bindPhone(String openid, String code) {
    var members = jdbcTemplate.query(
        "SELECT id, nickname, avatar_url, enabled FROM tavern_member WHERE openid = ?",
        (rs, rowNum) -> new Object[]{
            rs.getLong("id"),
            rs.getString("nickname"),
            rs.getString("avatar_url"),
            rs.getBoolean("enabled")
        },
        openid
    );

    if (members.isEmpty()) {
      throw new RuntimeException("会员不存在");
    }

    Object[] member = members.get(0);
    if (!Boolean.TRUE.equals(member[3])) throw new DisabledException("会员账号已停用");
    Long memberId = (Long) member[0];
    String nickname = (String) member[1];
    String avatarUrl = (String) member[2];

    String phone = "";
    try {
      WxMaPhoneNumberInfo phoneInfo = wxMaService.getUserService()
          .getNewPhoneNoInfo(code);
      phone = phoneInfo.getPhoneNumber();
    } catch (Exception e) {
      throw new RuntimeException("手机号获取失败: " + e.getMessage());
    }

    jdbcTemplate.update("UPDATE tavern_member SET phone = ? WHERE id = ?", phone, memberId);

    String token = jwtTokenProvider.generateMemberToken(memberId, openid);
    return new MemberLoginResponse(token, memberId, openid, false, nickname, avatarUrl, phone);
  }
}
