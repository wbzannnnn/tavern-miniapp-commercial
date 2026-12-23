package com.tavern.api.domain.table;

import com.tavern.api.infrastructure.security.SecurityUtils;
import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Objects;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReservationService {

  // Historical 'paid' records were created before payment was implemented. Keep
  // them occupied, but do not create any new payment claim from a reservation.
  private static final String ACTIVE_STATUSES = "('confirmed','paid','checked')";
  private final JdbcTemplate jdbcTemplate;

  public ReservationService(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  // ═══════════════════ 时段管理 ═══════════════════

  public List<SessionDto> listSessions(Long tableId) {
    var sql = "SELECT * FROM tavern_table_session WHERE table_id = ? ORDER BY start_time";
    return jdbcTemplate.query(sql, sessionMapper(), tableId);
  }

  @Transactional
  public SessionDto createSession(Long tableId, String sessionName, String startTime,
                                  String endTime, BigDecimal price, int availableSeats) {
    var capacities = jdbcTemplate.queryForList(
        "SELECT seats FROM tavern_table WHERE id = ? AND enabled = 1", Integer.class, tableId);
    if (capacities.isEmpty()) throw new IllegalArgumentException("桌台不存在或已停用");
    if (availableSeats < 1 || availableSeats > capacities.get(0)) {
      throw new IllegalArgumentException("时段座位数必须在桌台容量范围内");
    }
    if (price == null || price.signum() < 0) throw new IllegalArgumentException("时段费用不可小于零");
    if (sessionName != null && sessionName.length() > 64) throw new IllegalArgumentException("时段名称过长");
    try {
      if (LocalTime.parse(startTime).equals(LocalTime.parse(endTime))) {
        throw new IllegalArgumentException("时段开始和结束时间不能相同");
      }
    } catch (java.time.DateTimeException | NullPointerException ex) {
      throw new IllegalArgumentException("请填写有效的开始和结束时间");
    }
    var keys = new GeneratedKeyHolder();
    jdbcTemplate.update(connection -> {
      var statement = connection.prepareStatement("""
        INSERT INTO tavern_table_session (table_id, session_name, start_time, end_time, price, available_seats)
        VALUES (?, ?, ?, ?, ?, ?)
        """, new String[]{"id"});
      statement.setLong(1, tableId);
      statement.setString(2, sessionName == null ? "" : sessionName.trim());
      statement.setString(3, startTime);
      statement.setString(4, endTime);
      statement.setBigDecimal(5, price);
      statement.setInt(6, availableSeats);
      return statement;
    }, keys);
    return getSession(Objects.requireNonNull(keys.getKey()).longValue());
  }

  @Transactional
  public void deleteSession(Long sessionId) {
    lockSession(sessionId);
    var records = jdbcTemplate.queryForObject(
        "SELECT COUNT(*) FROM tavern_reservation WHERE session_id = ?", Integer.class, sessionId);
    if (records != null && records > 0) throw new IllegalArgumentException("该时段已有预约记录，不能删除");
    jdbcTemplate.update("DELETE FROM tavern_table_session WHERE id = ?", sessionId);
  }

  public SessionDto getSession(Long sessionId) {
    var list = jdbcTemplate.query(
        "SELECT * FROM tavern_table_session WHERE id = ?", sessionMapper(), sessionId);
    if (list.isEmpty()) throw new RuntimeException("时段不存在");
    return list.get(0);
  }

  // ═══════════════════ 预定 ═══════════════════

  public List<ReservationDto> listReservationsBySession(Long sessionId) {
    return jdbcTemplate.query(
        "SELECT * FROM tavern_reservation WHERE session_id = ? ORDER BY id", resMapper(), sessionId);
  }

  public List<ReservationDto> listReservationsByMember(Long memberId) {
    return jdbcTemplate.query(
        "SELECT * FROM tavern_reservation WHERE member_id = ? ORDER BY created_at DESC",
        resMapper(), memberId);
  }

  public List<ReservationDto> listAllReservations() {
    return jdbcTemplate.query(
        "SELECT * FROM tavern_reservation ORDER BY created_at DESC", resMapper());
  }

  public List<ReservationDto> listRecent(int limit) {
    int capped = Math.max(1, Math.min(limit, 100));
    return jdbcTemplate.query(
        "SELECT * FROM tavern_reservation ORDER BY created_at DESC LIMIT ?",
        resMapper(), capped);
  }

  @Transactional
  public ReservationDto createReservation(Long sessionId, int seatNo, String nickname, String phone) {
    var memberId = SecurityUtils.getCurrentUserId();
    if (memberId == null) throw new IllegalArgumentException("请先登录后预约");
    if (nickname == null || nickname.isBlank() || nickname.trim().length() > 64) {
      throw new IllegalArgumentException("请填写64字以内的称呼");
    }
    if (phone == null || !phone.trim().matches("1\\d{10}")) {
      throw new IllegalArgumentException("请填写有效的11位手机号");
    }
    // Every occupancy mutation locks the same session before reading seats.
    // The second concurrent request observes the committed first reservation.
    var session = lockSession(sessionId);
    if (seatNo < 1 || seatNo > session.availableSeats()) {
      throw new IllegalArgumentException("座位编号超出该时段范围");
    }
    var enabled = jdbcTemplate.queryForObject(
        "SELECT COUNT(*) FROM tavern_table WHERE id = ? AND enabled = 1", Integer.class, session.tableId());
    if (enabled == null || enabled == 0) throw new IllegalArgumentException("该桌台已停用");
    if (!"open".equals(session.status())) {
      throw new RuntimeException("该时段已停止预定");
    }

    // 检查该座位是否已被占
    var seatTaken = jdbcTemplate.queryForObject(
        "SELECT COUNT(*) FROM tavern_reservation WHERE session_id = ? AND seat_no = ? AND status IN " + ACTIVE_STATUSES,
        Integer.class, sessionId, seatNo);
    if (seatTaken != null && seatTaken > 0) {
      throw new RuntimeException("该座位已被别人抢先预定了");
    }

    // 检查是否满员
    if (activeCount(sessionId) >= session.availableSeats()) {
      throw new RuntimeException("该时段已满员");
    }

    String seatLabel = "S" + seatNo;
    var keys = new GeneratedKeyHolder();
    jdbcTemplate.update(connection -> {
      var statement = connection.prepareStatement("""
        INSERT INTO tavern_reservation
          (session_id, table_id, seat_no, seat_label, member_id, nickname, phone, status, ticket_price)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)
        """, new String[]{"id"});
      statement.setLong(1, sessionId);
      statement.setLong(2, session.tableId());
      statement.setInt(3, seatNo);
      statement.setString(4, seatLabel);
      statement.setLong(5, memberId);
      statement.setString(6, nickname.trim());
      statement.setString(7, phone.trim());
      statement.setBigDecimal(8, session.price());
      return statement;
    }, keys);
    refreshAvailability(session);
    return getReservation(Objects.requireNonNull(keys.getKey()).longValue());
  }

  @Transactional
  public ReservationDto checkIn(Long reservationId) {
    var r = lockReservationSession(reservationId);
    if ("checked".equals(r.status())) return r;
    if (!"confirmed".equals(r.status()) && !"paid".equals(r.status())) {
      throw new RuntimeException("当前状态不可签到，状态: " + r.status());
    }

    jdbcTemplate.update("""
        UPDATE tavern_reservation SET status = 'checked', checked_in_at = NOW(), ended_at = NULL
        WHERE id = ?
        """, reservationId);
    return getReservation(reservationId);
  }

  @Transactional
  public ReservationDto extendReservation(Long reservationId, int addMinutes) {
    if (addMinutes < 1 || addMinutes > 240) throw new IllegalArgumentException("单次续时需为1至240分钟");
    var r = lockReservationSession(reservationId);
    if (!"checked".equals(r.status())) {
      throw new RuntimeException("只能对已签到的预定进行续时");
    }
    var originalEnd = r.endedAt() != null ? r.endedAt()
        : r.checkedInAt().plusMinutes(sessionDurationMinutes(r.sessionId()));
    jdbcTemplate.update("UPDATE tavern_reservation SET ended_at = ? WHERE id = ?",
        Timestamp.valueOf(originalEnd.plusMinutes(addMinutes)), reservationId);
    return getReservation(reservationId);
  }

  @Transactional
  public void clearReservation(Long reservationId) {
    var r = lockReservationSession(reservationId);
    if ("done".equals(r.status())) return;
    if (!"checked".equals(r.status())) throw new IllegalArgumentException("仅已签到的预约可结束清台");
    jdbcTemplate.update(
        "UPDATE tavern_reservation SET status = 'done', ended_at = NOW() WHERE id = ?",
        reservationId);
    refreshAvailability(lockSession(r.sessionId()));
  }

  @Transactional
  public ReservationDto cancelReservation(Long reservationId) {
    return cancelLocked(lockReservationSession(reservationId));
  }

  @Transactional
  public ReservationDto cancelOwnReservation(Long reservationId, Long memberId) {
    var r = getReservation(reservationId);
    if (memberId == null || !Objects.equals(r.memberId(), memberId)) {
      throw new IllegalArgumentException("预定不存在");
    }
    return cancelLocked(lockReservationSession(reservationId));
  }

  private ReservationDto cancelLocked(ReservationDto r) {
    if ("cancelled".equals(r.status())) return r;
    if (!"confirmed".equals(r.status()) && !"paid".equals(r.status()) && !"pending".equals(r.status())) {
      throw new IllegalArgumentException("仅未签到的预约可取消");
    }
    jdbcTemplate.update("UPDATE tavern_reservation SET status = 'cancelled', ended_at = NOW() WHERE id = ?", r.id());
    refreshAvailability(lockSession(r.sessionId()));
    return getReservation(r.id());
  }

  private SessionDto lockSession(Long sessionId) {
    var sessions = jdbcTemplate.query("SELECT * FROM tavern_table_session WHERE id = ? FOR UPDATE", sessionMapper(), sessionId);
    if (sessions.isEmpty()) throw new IllegalArgumentException("时段不存在");
    return sessions.get(0);
  }

  private ReservationDto lockReservationSession(Long reservationId) {
    var record = getReservation(reservationId);
    lockSession(record.sessionId());
    return jdbcTemplate.query("SELECT * FROM tavern_reservation WHERE id = ? FOR UPDATE", resMapper(), reservationId).get(0);
  }

  private int activeCount(Long sessionId) {
    // Locking reads also see the latest committed rows under MySQL's default
    // repeatable-read isolation after a competing operation releases the session.
    return jdbcTemplate.queryForList("SELECT id FROM tavern_reservation WHERE session_id = ? AND status IN " + ACTIVE_STATUSES + " FOR UPDATE",
        Long.class, sessionId).size();
  }

  private void refreshAvailability(SessionDto session) {
    if (!"open".equals(session.status()) && !"full".equals(session.status())) return;
    var status = activeCount(session.id()) >= session.availableSeats() ? "full" : "open";
    jdbcTemplate.update("UPDATE tavern_table_session SET status = ? WHERE id = ?", status, session.id());
  }

  public ReservationDto getReservation(Long id) {
    var list = jdbcTemplate.query(
        "SELECT * FROM tavern_reservation WHERE id = ?", resMapper(), id);
    if (list.isEmpty()) throw new RuntimeException("预定不存在");
    return list.get(0);
  }

  // ====== 座位实时状态 ======

  public java.util.Map<String, Object> getSeatStatus(Long sessionId) {
    var session = getSession(sessionId);
    var seats = new java.util.ArrayList<java.util.Map<String, Object>>();

    var occupied = jdbcTemplate.queryForList(
        "SELECT seat_no FROM tavern_reservation WHERE session_id = ? AND status IN " + ACTIVE_STATUSES,
        Integer.class, sessionId);
    for (int i = 1; i <= session.availableSeats(); i++) {

      var seat = new java.util.LinkedHashMap<String, Object>();
      seat.put("seatNo", i);
      if (occupied.contains(i)) {
        seat.put("status", "taken");
        seat.put("nickname", "已预订");
        seat.put("phone", "");
      } else {
        seat.put("status", "free");
        seat.put("nickname", "");
        seat.put("phone", "");
      }
      seats.add(seat);
    }

    var result = new java.util.LinkedHashMap<String, Object>();
    result.put("sessionId", sessionId);
    result.put("seats", seats);
    result.put("totalSeats", session.availableSeats());
    result.put("freeCount", seats.stream().filter(s -> "free".equals(s.get("status"))).count());
    return result;
  }

  // ═══════════════════ 投屏数据 ═══════════════════

  public TimerBoardDto getTimerBoard() {
    var tables = jdbcTemplate.query(
        "SELECT * FROM tavern_table WHERE enabled = 1 ORDER BY table_no",
        (rs, rn) -> {
          var tableId = rs.getLong("id");
          var tableNo = rs.getString("table_no");
          var tableName = rs.getString("name");
          var tableType = rs.getString("table_type");
          var seatCount = rs.getInt("seats");

          // 找当前有效时段
          var sessions = jdbcTemplate.query(
              "SELECT id FROM tavern_table_session WHERE table_id = ? AND status IN ('open','full') ORDER BY start_time LIMIT 1",
              (rs2, rn2) -> rs2.getLong("id"), tableId);

          List<TimerBoardDto.SeatInfo> seatInfos = new java.util.ArrayList<>();
          var now = System.currentTimeMillis();

          if (!sessions.isEmpty()) {
            var sid = sessions.get(0);
            seatCount = getSession(sid).availableSeats();
            for (int i = 1; i <= seatCount; i++) {
              // 查每个座位的 reservation
              var res = jdbcTemplate.query(
                  "SELECT nickname, status, checked_in_at, ended_at FROM tavern_reservation " +
                  "WHERE session_id = ? AND seat_no = ? AND status IN " + ACTIVE_STATUSES + " " +
                  "ORDER BY created_at DESC LIMIT 1",
                  (rs2, rn2) -> new Object[]{
                      rs2.getString("nickname"),
                      rs2.getString("status"),
                      rs2.getTimestamp("checked_in_at"),
                      rs2.getTimestamp("ended_at")},
                  sid, i);

              if (!res.isEmpty()) {
                var row = res.get(0);
                var status = (String) row[1];
                var nickname = (String) row[0];
                var checkedIn = (java.sql.Timestamp) row[2];
                var ended = (java.sql.Timestamp) row[3];

                int durationMin = sessionDurationMinutes(sid);
                long remaining = 0;
                if ("checked".equals(status) && checkedIn != null) {
                  var endMs = ended != null ? ended.getTime() : (checkedIn.getTime() + durationMin * 60000L);
                  remaining = Math.max(0, (endMs - now) / 1000);
                }
                boolean extended = ended != null && checkedIn != null &&
                    (ended.getTime() - checkedIn.getTime()) > durationMin * 60000L;

                seatInfos.add(new TimerBoardDto.SeatInfo(i, status, nickname, remaining, durationMin, extended));
              } else {
                seatInfos.add(new TimerBoardDto.SeatInfo(i, "free", "", 0, 0, false));
              }
            }
          } else {
            for (int i = 1; i <= seatCount; i++) {
              seatInfos.add(new TimerBoardDto.SeatInfo(i, "free", "", 0, 0, false));
            }
          }

          return new TimerBoardDto.TableInfo(tableNo, tableName, tableType, seatCount, seatInfos);
        });
    return new TimerBoardDto(tables);
  }

  private int sessionDurationMinutes(Long sessionId) {
    try {
      var s = getSession(sessionId);
      int duration = parseMinutes(s.endTime()) - parseMinutes(s.startTime());
      return duration > 0 ? duration : duration + 24 * 60;
    } catch (Exception e) { return 120; }
  }

  private int parseMinutes(String time) {
    var parts = time.split(":");
    return Integer.parseInt(parts[0]) * 60 + Integer.parseInt(parts[1]);
  }

  // ═══════════════════ RowMappers ═══════════════════

  private RowMapper<SessionDto> sessionMapper() {
    return (rs, rn) -> new SessionDto(
        rs.getLong("id"), rs.getLong("table_id"),
        rs.getString("session_name"),
        rs.getString("start_time"), rs.getString("end_time"),
        rs.getBigDecimal("price"), rs.getInt("available_seats"),
        rs.getString("status"));
  }

  private RowMapper<ReservationDto> resMapper() {
    return (rs, rn) -> new ReservationDto(
        rs.getLong("id"), rs.getLong("session_id"), rs.getLong("table_id"),
        rs.getInt("seat_no"),
        rs.getString("seat_label"),
        (Long) rs.getObject("member_id"),
        rs.getString("nickname"), rs.getString("phone"),
        rs.getString("status"), rs.getBigDecimal("ticket_price"),
        toLocal(rs.getTimestamp("checked_in_at")),
        toLocal(rs.getTimestamp("ended_at")),
        toLocal(rs.getTimestamp("created_at")));
  }

  private LocalDateTime toLocal(Timestamp ts) {
    return ts == null ? null : ts.toLocalDateTime();
  }

}
