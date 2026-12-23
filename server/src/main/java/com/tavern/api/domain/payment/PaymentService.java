package com.tavern.api.domain.payment;

import com.github.binarywang.wxpay.bean.notify.WxPayOrderNotifyResult;
import com.github.binarywang.wxpay.bean.order.WxPayMpOrderResult;
import com.github.binarywang.wxpay.bean.request.WxPayUnifiedOrderRequest;
import com.github.binarywang.wxpay.config.WxPayConfig;
import com.github.binarywang.wxpay.exception.WxPayException;
import com.github.binarywang.wxpay.service.WxPayService;
import com.github.binarywang.wxpay.service.impl.WxPayServiceImpl;
import com.tavern.api.domain.order.OrderService;
import com.tavern.api.infrastructure.security.SecurityUtils;
import jakarta.annotation.PostConstruct;
import jakarta.servlet.http.HttpServletRequest;
import java.io.BufferedReader;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PaymentService {

  private final JdbcTemplate jdbcTemplate;
  private final OrderService orderService;

  @Value("${tavern.wechat.miniapp.app-id}")
  private String appId;

  @Value("${tavern.wechat.pay.mch-id}")
  private String mchId;

  @Value("${tavern.wechat.pay.mch-serial-no}")
  private String mchSerialNo;

  @Value("${tavern.wechat.pay.api-v3-key}")
  private String apiV3Key;

  @Value("${tavern.wechat.pay.private-key-path}")
  private String privateKeyPath;

  @Value("${tavern.wechat.pay.notify-url}")
  private String notifyUrl;

  private WxPayService wxPayService;

  public PaymentService(JdbcTemplate jdbcTemplate, OrderService orderService) {
    this.jdbcTemplate = jdbcTemplate;
    this.orderService = orderService;
  }

  @PostConstruct
  public void init() {
    if (mchId.isEmpty() || apiV3Key.isEmpty()) {
      wxPayService = null;
      return;
    }
    WxPayConfig payConfig = new WxPayConfig();
    payConfig.setAppId(appId);
    payConfig.setMchId(mchId);
    payConfig.setCertSerialNo(mchSerialNo);
    payConfig.setApiV3Key(apiV3Key);
    payConfig.setPrivateKeyPath(privateKeyPath);
    payConfig.setNotifyUrl(notifyUrl);
    WxPayServiceImpl service = new WxPayServiceImpl();
    service.setConfig(payConfig);
    this.wxPayService = service;
  }

  @Transactional
  public PrepayResponse prepay(String orderId) {
    var order = orderService.get(orderId)
        .orElseThrow(() -> new RuntimeException("订单不存在"));

    if (!"member".equals(SecurityUtils.getCurrentTokenType()) || !java.util.Objects.equals(order.memberId(), SecurityUtils.getCurrentUserId())) throw new org.springframework.security.access.AccessDeniedException("无权操作此订单");
    if (wxPayService == null) throw new IllegalStateException("微信支付尚未配置");

    if (!"unpaid".equals(order.paymentStatus())) {
      throw new RuntimeException("订单支付状态不正确");
    }

    String openid = SecurityUtils.getCurrentOpenid();

    // Check if a pending payment record already exists
    var existingPayments = jdbcTemplate.query(
        "SELECT id FROM tavern_payment WHERE order_id = ? AND status = 'pending'",
        (rs, rowNum) -> rs.getLong("id"), orderId
    );

    String outTradeNo;
    if (!existingPayments.isEmpty()) {
      outTradeNo = jdbcTemplate.queryForObject(
          "SELECT out_trade_no FROM tavern_payment WHERE id = ?", String.class, existingPayments.get(0));
    } else {
      outTradeNo = order.orderNo();
      if (outTradeNo == null || outTradeNo.isEmpty()) {
        outTradeNo = "TVN" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"))
            + UUID.randomUUID().toString().substring(0, 6);
      }
      jdbcTemplate.update("""
          INSERT INTO tavern_payment (order_id, out_trade_no, channel, amount, status, payer_openid)
          VALUES (?, ?, 'wechat', ?, 'pending', ?)
          """, orderId, outTradeNo, order.payPrice(), openid);
    }

    try {
      WxPayUnifiedOrderRequest request = new WxPayUnifiedOrderRequest();
      request.setOutTradeNo(outTradeNo);
      request.setBody("暮色酒馆-消费");
      request.setTotalFee(order.payPrice().multiply(BigDecimal.valueOf(100)).intValue());
      request.setTradeType("JSAPI");
      request.setOpenid(openid);
      request.setSpbillCreateIp("127.0.0.1");

      WxPayMpOrderResult result = wxPayService.createOrder(request);

      return new PrepayResponse(
          result.getAppId(),
          result.getTimeStamp(),
          result.getNonceStr(),
          result.getPackageValue(),
          result.getSignType(),
          result.getPaySign(),
          outTradeNo
      );
    } catch (WxPayException e) {
      throw new RuntimeException("微信支付下单失败: " + e.getMessage());
    }
  }

  @Transactional
  public Map<String, String> handleNotify(HttpServletRequest httpRequest) {
    try {
      StringBuilder sb = new StringBuilder();
      BufferedReader reader = httpRequest.getReader();
      String line;
      while ((line = reader.readLine()) != null) {
        sb.append(line);
      }
      String notifyData = sb.toString();

      WxPayOrderNotifyResult notifyResult = wxPayService.parseOrderNotifyResult(notifyData);

      if ("SUCCESS".equals(notifyResult.getReturnCode())
          && "SUCCESS".equals(notifyResult.getResultCode())) {

        String outTradeNo = notifyResult.getOutTradeNo();
        String transactionId = notifyResult.getTransactionId();

        // Update payment record
        jdbcTemplate.update("""
            UPDATE tavern_payment
            SET status = 'paid', transaction_id = ?, notify_raw = ?, paid_at = NOW()
            WHERE out_trade_no = ?
            """, transactionId, notifyData, outTradeNo);

        // Get order_id from payment
        var orderIds = jdbcTemplate.query(
            "SELECT order_id FROM tavern_payment WHERE out_trade_no = ?",
            (rs, rn) -> rs.getString("order_id"), outTradeNo
        );

        if (!orderIds.isEmpty()) {
          orderService.paySuccess(orderIds.get(0));
        }
      }

      return Map.of(
          "code", "SUCCESS",
          "message", "OK"
      );
    } catch (Exception e) {
      return Map.of(
          "code", "FAIL",
          "message", e.getMessage()
      );
    }
  }

  public List<PaymentDto> list() {
    return jdbcTemplate.query(
        "SELECT * FROM tavern_payment ORDER BY created_at DESC", paymentMapper());
  }

  public List<PaymentDto> listByOrder(String orderId) {
    return jdbcTemplate.query(
        "SELECT * FROM tavern_payment WHERE order_id = ? ORDER BY created_at DESC",
        paymentMapper(), orderId);
  }

  private RowMapper<PaymentDto> paymentMapper() {
    return (rs, rowNum) -> new PaymentDto(
        rs.getLong("id"),
        rs.getString("order_id"),
        rs.getString("out_trade_no"),
        rs.getString("transaction_id"),
        rs.getString("channel"),
        rs.getBigDecimal("amount"),
        rs.getString("status"),
        rs.getString("payer_openid"),
        toLocalDateTime(rs.getTimestamp("paid_at")),
        toLocalDateTime(rs.getTimestamp("created_at"))
    );
  }

  private LocalDateTime toLocalDateTime(java.sql.Timestamp ts) {
    return ts == null ? null : ts.toLocalDateTime();
  }
}
