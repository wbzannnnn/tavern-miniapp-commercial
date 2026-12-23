package com.tavern.api.admin.auth;

import com.tavern.api.common.ApiResponse;
import com.tavern.api.domain.auth.AdminUserDto;
import com.tavern.api.domain.auth.AdminUserService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/users")
public class AdminUserController {

  private final AdminUserService adminUserService;

  public AdminUserController(AdminUserService adminUserService) {
    this.adminUserService = adminUserService;
  }

  @GetMapping
  public ApiResponse<List<AdminUserDto>> list() {
    return ApiResponse.ok(adminUserService.list());
  }

  @GetMapping("/{id}")
  public ApiResponse<AdminUserDto> get(@PathVariable Long id) {
    return ApiResponse.ok(adminUserService.get(id));
  }

  @PostMapping
  public ApiResponse<AdminUserDto> create(@Valid @RequestBody CreateAdminUserRequest request) {
    return ApiResponse.ok(adminUserService.create(
        request.username(), request.password(),
        request.displayName(), request.role(), request.phone()));
  }

  @PutMapping("/{id}")
  public ApiResponse<AdminUserDto> update(@PathVariable Long id,
                                          @Valid @RequestBody UpdateAdminUserRequest request) {
    return ApiResponse.ok(adminUserService.update(
        id, request.displayName(), request.role(), request.phone(), request.enabled()));
  }

  @DeleteMapping("/{id}")
  public ApiResponse<Boolean> delete(@PathVariable Long id) {
    adminUserService.delete(id);
    return ApiResponse.ok(true);
  }

  public record CreateAdminUserRequest(
      @NotBlank String username,
      @NotBlank String password,
      @NotBlank String displayName,
      @NotBlank String role,
      String phone
  ) {}

  public record UpdateAdminUserRequest(
      String displayName,
      String role,
      String phone,
      Boolean enabled
  ) {}
}
