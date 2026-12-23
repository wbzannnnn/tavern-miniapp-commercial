package com.tavern.api.admin.auth;

import com.tavern.api.common.ApiResponse;
import com.tavern.api.domain.auth.AdminAuthService;
import com.tavern.api.domain.auth.AdminLoginRequest;
import com.tavern.api.domain.auth.AdminLoginResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/auth")
public class AdminAuthController {

  private final AdminAuthService adminAuthService;

  public AdminAuthController(AdminAuthService adminAuthService) {
    this.adminAuthService = adminAuthService;
  }

  @PostMapping("/login")
  public ApiResponse<AdminLoginResponse> login(@Valid @RequestBody AdminLoginRequest request) {
    return ApiResponse.ok(adminAuthService.login(request.username(), request.password()));
  }
}
