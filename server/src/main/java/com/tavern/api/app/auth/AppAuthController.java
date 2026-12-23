package com.tavern.api.app.auth;

import com.tavern.api.common.ApiResponse;
import com.tavern.api.domain.auth.BindPhoneRequest;
import com.tavern.api.domain.auth.MemberAuthService;
import com.tavern.api.domain.auth.MemberLoginResponse;
import com.tavern.api.domain.auth.WechatLoginRequest;
import com.tavern.api.infrastructure.security.SecurityUtils;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/app/auth")
public class AppAuthController {

  private final MemberAuthService memberAuthService;

  public AppAuthController(MemberAuthService memberAuthService) {
    this.memberAuthService = memberAuthService;
  }

  @PostMapping("/login")
  public ApiResponse<MemberLoginResponse> login(@Valid @RequestBody WechatLoginRequest request) {
    return ApiResponse.ok(memberAuthService.wechatLogin(request.code()));
  }

  @PostMapping("/bind-phone")
  public ApiResponse<MemberLoginResponse> bindPhone(@Valid @RequestBody BindPhoneRequest request) {
    return ApiResponse.ok(memberAuthService.bindPhone(
        SecurityUtils.getCurrentOpenid(),
        request.code()
    ));
  }
}
