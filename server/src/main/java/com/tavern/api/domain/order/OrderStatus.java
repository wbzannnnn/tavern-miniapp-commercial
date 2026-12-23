package com.tavern.api.domain.order;

import java.util.Map;
import java.util.Set;

public enum OrderStatus {
  PENDING("pending", "待支付"),
  PAID("paid", "已支付"),
  ACCEPTED("accepted", "商家已接单"),
  MAKING("making", "制作中"),
  COMPLETED("completed", "已完成"),
  CANCELLED("cancelled", "已取消");

  private static final Map<OrderStatus, Set<OrderStatus>> VALID_TRANSITIONS = Map.of(
      PENDING, Set.of(PAID, CANCELLED),
      PAID, Set.of(ACCEPTED),
      ACCEPTED, Set.of(MAKING),
      MAKING, Set.of(COMPLETED),
      COMPLETED, Set.of(),
      CANCELLED, Set.of()
  );

  private final String code;
  private final String text;

  OrderStatus(String code, String text) {
    this.code = code;
    this.text = text;
  }

  public String code() { return code; }
  public String text() { return text; }

  public static String statusText(String code) {
    for (OrderStatus s : values()) {
      if (s.code.equals(code)) return s.text;
    }
    return code;
  }

  public static OrderStatus fromCode(String code) {
    for (OrderStatus s : values()) {
      if (s.code.equals(code)) return s;
    }
    return null;
  }

  public static boolean isValidTransition(String fromCode, String toCode) {
    OrderStatus from = fromCode(fromCode);
    OrderStatus to = fromCode(toCode);
    if (from == null || to == null) return false;
    return VALID_TRANSITIONS.getOrDefault(from, Set.of()).contains(to);
  }
}
