package com.tavern.api.infrastructure.health;

import com.tavern.api.common.ApiResponse;
import java.time.LocalDateTime;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {

  @GetMapping("/health")
  public ApiResponse<Map<String, Object>> health() {
    return ApiResponse.ok(Map.of(
        "status", "UP",
        "service", "tavern-api",
        "time", LocalDateTime.now().toString()
    ));
  }
}
