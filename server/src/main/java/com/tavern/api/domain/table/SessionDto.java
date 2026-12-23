package com.tavern.api.domain.table;

import java.math.BigDecimal;

public record SessionDto(
    Long id,
    Long tableId,
    String sessionName,
    String startTime,
    String endTime,
    BigDecimal price,
    int availableSeats,
    String status
) {}
