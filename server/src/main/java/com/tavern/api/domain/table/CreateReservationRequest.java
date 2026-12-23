package com.tavern.api.domain.table;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateReservationRequest(
    @NotNull Long sessionId,
    @NotNull @Min(1) Integer seatNo,
    @NotBlank @Size(max = 64) String nickname,
    @NotBlank @Pattern(regexp = "1\\d{10}", message = "请填写有效的11位手机号") String phone
) {}
