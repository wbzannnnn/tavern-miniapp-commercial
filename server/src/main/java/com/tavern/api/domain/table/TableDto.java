package com.tavern.api.domain.table;

public record TableDto(
    Long id,
    String tableNo,
    String name,
    String tableType,
    Integer seats,
    String area,
    String status,
    String qrScene,
    String qrImageUrl,
    Boolean enabled
) {
}
