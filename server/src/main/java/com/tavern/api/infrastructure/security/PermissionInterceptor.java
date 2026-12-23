package com.tavern.api.infrastructure.security;

import com.tavern.api.common.ApiResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.servlet.HandlerInterceptor;

public class PermissionInterceptor implements HandlerInterceptor {

  private static final Map<String, String> PATH_PERMISSION_MAP = Map.ofEntries(
      Map.entry("/admin/catalog", "catalog:view"),
      Map.entry("/admin/catalog/create", "catalog:manage"),
      Map.entry("/admin/orders", "order:view"),
      Map.entry("/admin/orders/status", "order:manage"),
      Map.entry("/admin/tables", "table:view"),
      Map.entry("/admin/tables/create", "table:manage"),
      Map.entry("/admin/dashboard", "dashboard:view"),
      Map.entry("/admin/payments", "payment:view"),
      Map.entry("/admin/members", "member:view"),
      Map.entry("/admin/users", "admin:manage")
  );

  private final ObjectMapper objectMapper = new ObjectMapper();

  @Override
  public boolean preHandle(HttpServletRequest request, HttpServletResponse response,
                           Object handler) throws Exception {
    String method = request.getMethod();
    String uri = request.getRequestURI();
    String tokenType = (String) request.getAttribute("tokenType");

    if (uri.endsWith("/admin/auth/login")) return true;
    if (!"admin".equals(tokenType)) { response.setStatus(403); return false; }

    @SuppressWarnings("unchecked")
    var permissions = (List<String>) request.getAttribute("permissions");
    if (permissions == null || permissions.isEmpty()) {
      response.setStatus(403);
      return false;
    }

    // Determine required permission based on URI and method
    String requiredPermission = determineRequiredPermission(uri, method);
    if (requiredPermission == null) {
      response.setStatus(403); return false;
    }

    if (!permissions.contains(requiredPermission) && !(requiredPermission.endsWith(":view") && permissions.contains(requiredPermission.replace(":view", ":manage")))) {
      response.setStatus(HttpStatus.FORBIDDEN.value());
      response.setContentType("application/json;charset=UTF-8");
      ApiResponse<Void> body = ApiResponse.fail(403, "无权限: 需要 " + requiredPermission);
      objectMapper.writeValue(response.getWriter(), body);
      return false;
    }

    return true;
  }

  private String determineRequiredPermission(String uri, String method) {
    boolean isWrite = "POST".equalsIgnoreCase(method)
        || "PUT".equalsIgnoreCase(method)
        || "PATCH".equalsIgnoreCase(method)
        || "DELETE".equalsIgnoreCase(method);

    if (uri.contains("/admin/catalog")) {
      return isWrite ? "catalog:manage" : "catalog:view";
    }
    if (uri.contains("/admin/orders")) {
      return isWrite ? "order:manage" : "order:view";
    }
    if (uri.contains("/admin/tables")) {
      return isWrite ? "table:manage" : "table:view";
    }
    if (uri.contains("/admin/dashboard")) {
      return "dashboard:view";
    }
    if (uri.contains("/admin/payments")) {
      return isWrite ? "payment:manage" : "payment:view";
    }
    if (uri.contains("/admin/members")) {
      return isWrite ? "member:manage" : "member:view";
    }
    if (uri.contains("/admin/users")) {
      return "admin:manage";
    }
    return null;
  }
}
