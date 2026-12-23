package com.tavern.api.domain.order;

import com.tavern.api.infrastructure.security.SecurityUtils;
import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {

  private final JdbcTemplate jdbcTemplate;

  public OrderService(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  /** A per-member DB lock serializes retries across server processes. Receipt and order commit together. */
  @Transactional
  public OrderDto createIdempotent(CreateOrderRequest request, String requestKey) {
    if (requestKey == null || !requestKey.matches("[A-Za-z0-9_-]{16,80}"))
      throw new IllegalArgumentException("缺少有效的下单请求编号，请刷新后重试");
    Long memberId = SecurityUtils.getCurrentUserId();
    var members = jdbcTemplate.queryForList("SELECT id FROM tavern_member WHERE id = ? AND enabled = 1 FOR UPDATE", Long.class, memberId);
    if (members.isEmpty()) throw new org.springframework.security.access.AccessDeniedException("会员不可用");
    String fingerprint;
    try {
      byte[] json = new com.fasterxml.jackson.databind.ObjectMapper().writeValueAsBytes(request);
      fingerprint = java.util.HexFormat.of().formatHex(java.security.MessageDigest.getInstance("SHA-256").digest(json));
    } catch (Exception e) { throw new IllegalStateException("无法处理下单请求", e); }
    var receipts = jdbcTemplate.queryForList("SELECT order_id, request_hash FROM tavern_order_request WHERE member_id = ? AND request_key = ?", memberId, requestKey);
    if (!receipts.isEmpty()) {
      var receipt = receipts.get(0);
      if (!fingerprint.equals(receipt.get("request_hash"))) throw new IllegalArgumentException("该请求编号已用于其他订单内容，请重新确认订单");
      return get((String) receipt.get("order_id")).orElseThrow();
    }
    var order = create(request);
    jdbcTemplate.update("INSERT INTO tavern_order_request(member_id, request_key, request_hash, order_id) VALUES(?,?,?,?)", memberId, requestKey, fingerprint, order.id());
    return order;
  }

  @Transactional
  public OrderDto create(CreateOrderRequest request) {
    List<OrderItemDto> items = request.items().stream()
        .sorted(java.util.Comparator.comparing(OrderItemRequest::productId))
        .map(item -> {
          var products = jdbcTemplate.query(
              "SELECT id, name, price FROM tavern_product WHERE id = ? AND enabled = 1 FOR UPDATE",
              (rs, row) -> new OrderItemDto(rs.getLong("id"), rs.getString("name"), rs.getBigDecimal("price"), item.quantity()),
              item.productId());
          if (products.isEmpty() || item.quantity() < 1) throw new IllegalArgumentException("商品不存在或已下架");
          if (jdbcTemplate.update("UPDATE tavern_product SET stock = stock - ? WHERE id = ? AND stock >= ?",
              item.quantity(), item.productId(), item.quantity()) != 1) {
            throw new IllegalArgumentException(products.get(0).name() + "库存不足");
          }
          return products.get(0);
        })
        .toList();

    BigDecimal total = items.stream()
        .map(item -> item.price().multiply(BigDecimal.valueOf(item.quantity())))
        .reduce(BigDecimal.ZERO, BigDecimal::add);

    String id = "OD" + java.util.UUID.randomUUID().toString().replace("-", "");
    String orderNo = generateOrderNo();

    Long memberId = null;
    String openid = null;
    try {
      if ("member".equals(SecurityUtils.getCurrentTokenType())) {
        memberId = SecurityUtils.getCurrentUserId();
        openid = SecurityUtils.getCurrentOpenid();
      }
    } catch (Exception ignored) {
      // Not logged in — anonymous order
    }

    jdbcTemplate.update("""
        INSERT INTO tavern_order
          (id, order_no, member_id, openid, status, status_text, payment_status,
           total_price, discount_price, pay_price,
           contact_name, phone, table_no, remark)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        id,
        orderNo,
        memberId,
        openid,
        OrderStatus.PENDING.code(),
        OrderStatus.PENDING.text(),
        "unpaid",
        total,
        BigDecimal.ZERO,
        total,
        request.contactName(),
        request.phone(),
        request.tableNo(),
        request.remark()
    );

    for (OrderItemDto item : items) {
      BigDecimal subtotal = item.price().multiply(BigDecimal.valueOf(item.quantity()));
      jdbcTemplate.update("""
          INSERT INTO tavern_order_item (order_id, product_id, name, price, quantity, subtotal)
          VALUES (?, ?, ?, ?, ?, ?)
          """,
          id,
          item.productId(),
          item.name(),
          item.price(),
          item.quantity(),
          subtotal
      );

    }

    writeStatusLog(id, null, OrderStatus.PENDING.code(), "system", null);

    return get(id).orElseThrow();
  }

  public List<OrderDto> list() {
    return jdbcTemplate.query("SELECT * FROM tavern_order ORDER BY created_at DESC", orderMapper())
        .stream()
        .map(order -> orderWithItems(order.id(), order))
        .toList();
  }

  public List<OrderDto> listRecent(int limit) {
    int capped = Math.max(1, Math.min(limit, 200));
    List<OrderDto> orders = jdbcTemplate.query(
        "SELECT * FROM tavern_order ORDER BY created_at DESC LIMIT ?",
        orderMapper(), capped);
    return orders.stream()
        .map(order -> {
          // 复用 list() 的补全逻辑：带 items
          return get(order.id()).orElse(order);
        })
        .toList();
  }

  public List<OrderDto> listByMember(Long memberId) {
    return jdbcTemplate.query(
        "SELECT * FROM tavern_order WHERE member_id = ? ORDER BY created_at DESC",
        orderMapper(), memberId
    ).stream()
        .map(order -> orderWithItems(order.id(), order))
        .toList();
  }

  public Optional<OrderDto> get(String id) {
    var orders = jdbcTemplate.query("SELECT * FROM tavern_order WHERE id = ?", orderMapper(), id);
    return orders.stream().findFirst().map(order -> orderWithItems(id, order));
  }

  @Transactional
  public OrderDto updateStatus(String id, String newStatus) {
    if (OrderStatus.PAID.code().equals(newStatus)) throw new IllegalArgumentException("付款状态只能由支付确认流程更新");
    return transition(id, newStatus);
  }

  private OrderDto transition(String id, String newStatus) {
    var existing = jdbcTemplate.query(
        "SELECT status FROM tavern_order WHERE id = ? FOR UPDATE",
        (rs, rowNum) -> rs.getString("status"),
        id
    );

    if (existing.isEmpty()) {
      throw new RuntimeException("订单不存在");
    }

    String currentStatus = existing.get(0);
    if (currentStatus.equals(newStatus)) return get(id).orElseThrow();

    if (!OrderStatus.isValidTransition(currentStatus, newStatus)) {
      throw new RuntimeException(
          "不允许从 " + OrderStatus.statusText(currentStatus) + " 变更为 " + OrderStatus.statusText(newStatus));
    }

    jdbcTemplate.update(
        "UPDATE tavern_order SET status = ?, status_text = ? WHERE id = ?",
        newStatus, OrderStatus.statusText(newStatus), id
    );

    // Update timestamps based on new status
    if (OrderStatus.PAID.code().equals(newStatus)) {
      jdbcTemplate.update(
          "UPDATE tavern_order SET payment_status = 'paid', paid_at = NOW() WHERE id = ?", id);
      // Update sales count per product (compatible with H2 & MySQL)
      var itemList = jdbcTemplate.queryForList(
          "SELECT product_id, quantity FROM tavern_order_item WHERE order_id = ?", id);
      for (var item : itemList) {
        jdbcTemplate.update(
            "UPDATE tavern_product SET sales_count = sales_count + ? WHERE id = ?",
            ((Number) item.get("quantity")).intValue(), ((Number) item.get("product_id")).longValue());
      }
    } else if (OrderStatus.CANCELLED.code().equals(newStatus)) {
      var reserved = jdbcTemplate.queryForList("SELECT product_id, SUM(quantity) AS quantity FROM tavern_order_item WHERE order_id = ? GROUP BY product_id ORDER BY product_id", id);
      for (var item : reserved) {
        jdbcTemplate.update("UPDATE tavern_product SET stock = stock + ? WHERE id = ?", ((Number)item.get("quantity")).intValue(), ((Number)item.get("product_id")).longValue());
      }
      jdbcTemplate.update(
          "UPDATE tavern_order SET cancelled_at = NOW() WHERE id = ?", id);
    } else if (OrderStatus.COMPLETED.code().equals(newStatus)) {
      jdbcTemplate.update(
          "UPDATE tavern_order SET completed_at = NOW() WHERE id = ?", id);
    }

    Long operator = null; String operatorType = "system";
    try { operator = SecurityUtils.getCurrentUserId(); operatorType = SecurityUtils.getCurrentTokenType(); } catch (IllegalStateException ignored) {}
    writeStatusLog(id, currentStatus, newStatus, operatorType == null ? "system" : operatorType, operator);

    return get(id).orElseThrow();
  }

  @Transactional
  public OrderDto paySuccess(String id) {
    var paymentStates = jdbcTemplate.queryForList("SELECT payment_status FROM tavern_order WHERE id = ? FOR UPDATE", String.class, id);
    if (paymentStates.isEmpty()) throw new IllegalArgumentException("订单不存在");
    if ("paid".equals(paymentStates.get(0))) return get(id).orElseThrow();
    return transition(id, OrderStatus.PAID.code());
  }

  @Transactional
  public OrderDto cancelByMember(String id, Long memberId) {
    var owners = jdbcTemplate.queryForList("SELECT member_id FROM tavern_order WHERE id = ? FOR UPDATE", Long.class, id);
    if (owners.isEmpty() || memberId == null || !memberId.equals(owners.get(0)))
      throw new org.springframework.security.access.AccessDeniedException("无权操作此订单");
    return transition(id, OrderStatus.CANCELLED.code());
  }

  private void writeStatusLog(String orderId, String fromStatus, String toStatus,
                               String operatorType, Long operatorId) {
    jdbcTemplate.update("""
        INSERT INTO tavern_order_status_log
          (order_id, from_status, to_status, operator_type, operator_id)
        VALUES (?, ?, ?, ?, ?)
        """, orderId, fromStatus, toStatus, operatorType, operatorId);
  }

  private String generateOrderNo() {
    String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
    int random = ThreadLocalRandom.current().nextInt(100000, 999999);
    return "TVN" + timestamp + random;
  }

  private OrderDto orderWithItems(String orderId, OrderDto order) {
    List<OrderItemDto> items = jdbcTemplate.query(
        "SELECT * FROM tavern_order_item WHERE order_id = ? ORDER BY id",
        itemMapper(),
        orderId
    );
    return new OrderDto(
        order.id(), order.orderNo(),
        order.status(), order.statusText(), order.paymentStatus(),
        order.totalPrice(), order.discountPrice(), order.payPrice(),
        order.memberId(), order.openid(),
        order.createdAt(),
        order.contactName(), order.phone(), order.tableNo(), order.remark(),
        order.paidAt(), order.cancelledAt(), order.completedAt(),
        items
    );
  }

  private RowMapper<OrderDto> orderMapper() {
    return (rs, rowNum) -> new OrderDto(
        rs.getString("id"),
        rs.getString("order_no"),
        rs.getString("status"),
        rs.getString("status_text"),
        rs.getString("payment_status"),
        rs.getBigDecimal("total_price"),
        rs.getBigDecimal("discount_price"),
        rs.getBigDecimal("pay_price"),
        (Long) rs.getObject("member_id"),
        rs.getString("openid"),
        toLocalDateTime(rs.getTimestamp("created_at")),
        rs.getString("contact_name"),
        rs.getString("phone"),
        rs.getString("table_no"),
        rs.getString("remark"),
        toLocalDateTime(rs.getTimestamp("paid_at")),
        toLocalDateTime(rs.getTimestamp("cancelled_at")),
        toLocalDateTime(rs.getTimestamp("completed_at")),
        List.of()
    );
  }

  private RowMapper<OrderItemDto> itemMapper() {
    return (rs, rowNum) -> new OrderItemDto(
        rs.getLong("product_id"),
        rs.getString("name"),
        rs.getBigDecimal("price"),
        rs.getInt("quantity")
    );
  }

  private LocalDateTime toLocalDateTime(Timestamp timestamp) {
    return timestamp == null ? null : timestamp.toLocalDateTime();
  }
}
