package com.tavern.api.app.payment;

import com.tavern.api.common.ApiResponse;
import com.tavern.api.domain.payment.PaymentService;
import com.tavern.api.domain.payment.PrepayRequest;
import com.tavern.api.domain.payment.PrepayResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/app/payments")
public class AppPaymentController {

  private final PaymentService paymentService;

  public AppPaymentController(PaymentService paymentService) {
    this.paymentService = paymentService;
  }

  @PostMapping("/wechat/prepay")
  public ApiResponse<PrepayResponse> prepay(@Valid @RequestBody PrepayRequest request) {
    return ApiResponse.ok(paymentService.prepay(request.orderId()));
  }

  @PostMapping("/wechat/notify")
  public Map<String, String> notify(HttpServletRequest request) {
    return paymentService.handleNotify(request);
  }
}
