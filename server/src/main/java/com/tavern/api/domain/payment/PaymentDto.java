package com.tavern.api.domain.payment;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentDto(
    Long id,
    String orderId,
    String outTradeNo,
    String transactionId,
    String channel,
    BigDecimal amount,
    String status,
    String payerOpenid,
    LocalDateTime paidAt,
    LocalDateTime createdAt
) {}
