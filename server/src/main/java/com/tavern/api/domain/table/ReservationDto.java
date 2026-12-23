package com.tavern.api.domain.table;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ReservationDto(
    Long id,
    Long sessionId,
    Long tableId,
    int seatNo,
    String seatLabel,
    Long memberId,
    String nickname,
    String phone,
    String status,
    BigDecimal ticketPrice,
    LocalDateTime checkedInAt,
    LocalDateTime endedAt,
    LocalDateTime createdAt
) {}
