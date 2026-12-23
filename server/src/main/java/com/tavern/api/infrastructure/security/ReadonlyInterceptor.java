package com.tavern.api.infrastructure.security;

import com.tavern.api.common.ApiResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.servlet.HandlerInterceptor;

public class ReadonlyInterceptor implements HandlerInterceptor {

  private final ObjectMapper objectMapper = new ObjectMapper();

  @Override
  public boolean preHandle(HttpServletRequest request, HttpServletResponse response,
                           Object handler) throws Exception {
    String method = request.getMethod();

    if ("GET".equalsIgnoreCase(method) || "HEAD".equalsIgnoreCase(method)
        || "OPTIONS".equalsIgnoreCase(method)) {
      return true;
    }

    Boolean readonly = (Boolean) request.getAttribute("readonly");
    if (readonly != null && readonly) {
      response.setStatus(HttpStatus.FORBIDDEN.value());
      response.setContentType("application/json;charset=UTF-8");
      ApiResponse<Void> body = ApiResponse.fail(403, "股东账号为只读权限，不能修改业务数据");
      objectMapper.writeValue(response.getWriter(), body);
      return false;
    }

    return true;
  }
}
