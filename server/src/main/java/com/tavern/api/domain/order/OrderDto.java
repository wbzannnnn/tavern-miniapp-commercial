package com.tavern.api.domain.order;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderDto(
    String id,
    String orderNo,
    String status,
    String statusText,
    String paymentStatus,
    BigDecimal totalPrice,
    BigDecimal discountPrice,
    BigDecimal payPrice,
    Long memberId,
    String openid,
    LocalDateTime createdAt,
    String contactName,
    String phone,
    String tableNo,
    String remark,
    LocalDateTime paidAt,
    LocalDateTime cancelledAt,
    LocalDateTime completedAt,
    List<OrderItemDto> items
) {
}
