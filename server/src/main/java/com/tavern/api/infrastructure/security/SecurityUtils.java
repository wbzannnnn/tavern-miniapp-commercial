package com.tavern.api.infrastructure.security;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

public final class SecurityUtils {

  private SecurityUtils() {}

  public static boolean hasAuthentication() {
    var authentication = SecurityContextHolder.getContext().getAuthentication();
    return authentication != null && authentication.isAuthenticated()
        && authentication.getPrincipal() != null
        && !"anonymousUser".equals(authentication.getPrincipal());
  }

  public static Long getCurrentUserId() {
    return (Long) getRequest().getAttribute("userId");
  }

  public static String getCurrentRole() {
    return (String) getRequest().getAttribute("role");
  }

  public static String getCurrentUsername() {
    return (String) getRequest().getAttribute("username");
  }

  public static boolean isReadonly() {
    Boolean ro = (Boolean) getRequest().getAttribute("readonly");
    return ro != null && ro;
  }

  @SuppressWarnings("unchecked")
  public static java.util.List<String> getCurrentPermissions() {
    return (java.util.List<String>) getRequest().getAttribute("permissions");
  }

  public static String getCurrentOpenid() {
    return (String) getRequest().getAttribute("openid");
  }

  public static String getCurrentTokenType() {
    return (String) getRequest().getAttribute("tokenType");
  }

  private static HttpServletRequest getRequest() {
    ServletRequestAttributes attrs =
        (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
    if (attrs == null) {
      throw new IllegalStateException("No current request context");
    }
    return attrs.getRequest();
  }
}
