package com.tavern.api.domain.statistics;

import java.math.BigDecimal;
import java.time.LocalDate;

public record DailyStatDto(
    LocalDate statDate,
    int orderCount,
    int paidOrderCount,
    int refundCount,
    BigDecimal grossAmount,
    BigDecimal paidAmount,
    BigDecimal refundAmount,
    int productSalesCount,
    int newMemberCount
) {}
