package com.tavern.api.app.member;

import com.tavern.api.common.ApiResponse;
import com.tavern.api.domain.member.MemberService;
import com.tavern.api.infrastructure.security.SecurityUtils;
import java.util.Map;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/app/member")
public class AppMemberController {
  private final MemberService members;
  public AppMemberController(MemberService members) { this.members = members; }
  @GetMapping("/me")
  public ApiResponse<Map<String, Object>> me() {
    if (!"member".equals(SecurityUtils.getCurrentTokenType())) throw new AccessDeniedException("请先登录会员账号");
    var member = members.get(SecurityUtils.getCurrentUserId());
    return ApiResponse.ok(Map.of("id", member.id(), "nickname", member.nickname() == null ? "" : member.nickname(), "points", member.points()));
  }
}
