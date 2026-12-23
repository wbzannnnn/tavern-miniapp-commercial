package com.tavern.api.app.table;

import com.tavern.api.common.ApiResponse;
import com.tavern.api.domain.table.CreateReservationRequest;
import com.tavern.api.domain.table.ReservationDto;
import com.tavern.api.domain.table.ReservationService;
import com.tavern.api.domain.table.SessionDto;
import com.tavern.api.infrastructure.security.SecurityUtils;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/app/tables")
public class AppReservationController {

  private final ReservationService reservationService;
  private final JdbcTemplate jdbcTemplate;

  public AppReservationController(ReservationService reservationService, JdbcTemplate jdbcTemplate) {
    this.reservationService = reservationService;
    this.jdbcTemplate = jdbcTemplate;
  }

  @GetMapping("/{tableNo}/sessions")
  public ApiResponse<List<SessionDto>> listSessions(@PathVariable String tableNo) {
    var tableId = getTableId(tableNo);
    return ApiResponse.ok(reservationService.listSessions(tableId));
  }

  @PostMapping("/reservations")
  public ApiResponse<ReservationDto> createReservation(@Valid @RequestBody CreateReservationRequest req) {
    return ApiResponse.ok(reservationService.createReservation(
        req.sessionId(), req.seatNo(), req.nickname(), req.phone()));
  }

  @GetMapping("/sessions/{sessionId}/seats")
  public ApiResponse<java.util.Map<String, Object>> sessionSeats(@PathVariable Long sessionId) {
    return ApiResponse.ok(reservationService.getSeatStatus(sessionId));
  }

  @GetMapping("/reservations/my")
  public ApiResponse<List<ReservationDto>> myReservations() {
    return ApiResponse.ok(reservationService.listReservationsByMember(SecurityUtils.getCurrentUserId()));
  }

  @GetMapping("/reservations/{id}")
  public ApiResponse<ReservationDto> getReservation(@PathVariable Long id) {
    var record = reservationService.getReservation(id);
    if (!java.util.Objects.equals(record.memberId(), SecurityUtils.getCurrentUserId())) return ApiResponse.fail("预定不存在");
    return ApiResponse.ok(record);
  }

  @PostMapping("/reservations/{id}/cancel")
  public ApiResponse<ReservationDto> cancelReservation(@PathVariable Long id) {
    return ApiResponse.ok(reservationService.cancelOwnReservation(id, SecurityUtils.getCurrentUserId()));
  }

  private Long getTableId(String tableNo) {
    var ids = jdbcTemplate.queryForList(
        "SELECT id FROM tavern_table WHERE table_no = ?", Long.class, tableNo);
    if (ids.isEmpty()) throw new RuntimeException("桌台不存在: " + tableNo);
    return ids.get(0);
  }
}
