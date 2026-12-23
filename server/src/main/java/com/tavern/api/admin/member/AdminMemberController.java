package com.tavern.api.admin.member;

import com.tavern.api.common.ApiResponse;
import com.tavern.api.domain.member.MemberDto;
import com.tavern.api.domain.member.MemberService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/members")
public class AdminMemberController {

  private final MemberService memberService;

  public AdminMemberController(MemberService memberService) {
    this.memberService = memberService;
  }

  @GetMapping
  public ApiResponse<List<MemberDto>> list() {
    return ApiResponse.ok(memberService.list());
  }

  @GetMapping("/{id}")
  public ApiResponse<MemberDto> get(@PathVariable Long id) {
    return ApiResponse.ok(memberService.get(id));
  }

  @PutMapping("/{id}/points")
  public ApiResponse<MemberDto> updatePoints(@PathVariable Long id, @RequestParam int points) {
    return ApiResponse.ok(memberService.updatePoints(id, points));
  }

  @PutMapping("/{id}/toggle")
  public ApiResponse<String> toggleEnabled(@PathVariable Long id, @RequestParam boolean enabled) {
    memberService.toggleEnabled(id, enabled);
    return ApiResponse.ok(enabled ? "已启用" : "已禁用");
  }
}
