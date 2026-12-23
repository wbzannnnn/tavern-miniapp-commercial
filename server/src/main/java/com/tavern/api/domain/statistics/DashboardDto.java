package com.tavern.api.domain.statistics;

import java.math.BigDecimal;
import java.util.List;

public record DashboardDto(
    BigDecimal todayRevenue,
    int todayOrderCount,
    int pendingOrderCount,
    int todayNewMembers,
    int lowStockCount,
    List<TopProductDto> topProducts
) {}
