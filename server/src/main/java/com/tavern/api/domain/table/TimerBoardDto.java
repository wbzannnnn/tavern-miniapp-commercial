package com.tavern.api.domain.table;

import java.util.List;

public record TimerBoardDto(List<TableInfo> tables) {

  public record TableInfo(
      String tableNo, String name, String tableType, int seats,
      List<SeatInfo> seatsInfo
  ) {}

  public record SeatInfo(
      int seatNo,
      String status,
      String nickname,
      long remainingSeconds,
      int durationMinutes,
      boolean extended
  ) {}
}
