package com.tavern.api.admin.table;

import com.tavern.api.common.ApiResponse;
import com.tavern.api.domain.table.ReservationDto;
import com.tavern.api.domain.table.ReservationService;
import com.tavern.api.domain.table.SessionDto;
import com.tavern.api.domain.table.TimerBoardDto;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/tables")
public class AdminReservationController {

  private final ReservationService reservationService;
  private final JdbcTemplate jdbcTemplate;

  public AdminReservationController(ReservationService reservationService, JdbcTemplate jdbcTemplate) {
    this.reservationService = reservationService;
    this.jdbcTemplate = jdbcTemplate;
  }

  // ------ 时段管理 ------

  @GetMapping("/{tableNo}/sessions")
  public ApiResponse<List<SessionDto>> listSessions(@PathVariable String tableNo) {
    var tableId = getTableId(tableNo);
    return ApiResponse.ok(reservationService.listSessions(tableId));
  }

  @PostMapping("/{tableNo}/sessions")
  public ApiResponse<SessionDto> createSession(@PathVariable String tableNo,
                                                @RequestBody Map<String, Object> body) {
    var tableId = getTableId(tableNo);
    var s = reservationService.createSession(
        tableId,
        (String) body.getOrDefault("sessionName", ""),
        (String) body.get("startTime"),
        (String) body.get("endTime"),
        new BigDecimal(body.get("price").toString()),
        (Integer) body.get("availableSeats"));
    return ApiResponse.ok(s);
  }

  @DeleteMapping("/{tableNo}/sessions/{sessionId}")
  public ApiResponse<String> deleteSession(@PathVariable String tableNo, @PathVariable Long sessionId) {
    reservationService.deleteSession(sessionId);
    return ApiResponse.ok("ok");
  }

  // ------ 预定管理 ------

  @GetMapping("/sessions/{sessionId}/reservations")
  public ApiResponse<List<ReservationDto>> sessionReservations(@PathVariable Long sessionId) {
    return ApiResponse.ok(reservationService.listReservationsBySession(sessionId));
  }

  @GetMapping("/reservations")
  public ApiResponse<List<ReservationDto>> allReservations() {
    return ApiResponse.ok(reservationService.listAllReservations());
  }

  @PostMapping("/reservations/{id}/check-in")
  public ApiResponse<ReservationDto> checkIn(@PathVariable Long id) {
    return ApiResponse.ok(reservationService.checkIn(id));
  }

  @PostMapping("/reservations/{id}/extend")
  public ApiResponse<ReservationDto> extend(@PathVariable Long id,
                                             @RequestParam(defaultValue = "30") int addMinutes) {
    return ApiResponse.ok(reservationService.extendReservation(id, addMinutes));
  }

  @PostMapping("/reservations/{id}/clear")
  public ApiResponse<String> clear(@PathVariable Long id) {
    reservationService.clearReservation(id);
    return ApiResponse.ok("ok");
  }

  @PostMapping("/reservations/{id}/cancel")
  public ApiResponse<ReservationDto> cancel(@PathVariable Long id) {
    return ApiResponse.ok(reservationService.cancelReservation(id));
  }

  // ------ 投屏 ------

  @GetMapping("/timer-board")
  public ApiResponse<TimerBoardDto> timerBoard() {
    return ApiResponse.ok(reservationService.getTimerBoard());
  }

  // ------ helper ------

  private Long getTableId(String tableNo) {
    var ids = jdbcTemplate.queryForList(
        "SELECT id FROM tavern_table WHERE table_no = ?", Long.class, tableNo);
    if (ids.isEmpty()) throw new RuntimeException("桌台不存在: " + tableNo);
    return ids.get(0);
  }
}
