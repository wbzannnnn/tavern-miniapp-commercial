package com.tavern.api.admin.dashboard;

import com.tavern.api.common.ApiResponse;
import com.tavern.api.domain.statistics.DailyStatDto;
import com.tavern.api.domain.statistics.DashboardDto;
import com.tavern.api.domain.statistics.StatisticsService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/dashboard")
public class AdminDashboardController {

  private final StatisticsService statisticsService;

  public AdminDashboardController(StatisticsService statisticsService) {
    this.statisticsService = statisticsService;
  }

  @GetMapping
  public ApiResponse<DashboardDto> dashboard() {
    return ApiResponse.ok(statisticsService.getDashboard());
  }

  @GetMapping("/revenue")
  public ApiResponse<List<DailyStatDto>> revenue(
      @RequestParam(required = false) String startDate,
      @RequestParam(required = false) String endDate
  ) {
    return ApiResponse.ok(statisticsService.getDailyStats(startDate, endDate));
  }

  @PostMapping("/refresh-stats")
  public ApiResponse<String> refreshStats(@RequestParam(required = false) String date) {
    statisticsService.refreshDailyStat(date);
    return ApiResponse.ok("统计刷新成功");
  }
}
