package com.tavern.api.domain.payment;

public record PrepayResponse(
    String appId,
    String timeStamp,
    String nonceStr,
    String packageValue,
    String signType,
    String paySign,
    String outTradeNo
) {}
