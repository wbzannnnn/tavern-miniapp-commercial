package com.tavern.api.admin.payment;

import com.tavern.api.common.ApiResponse;
import com.tavern.api.domain.payment.PaymentDto;
import com.tavern.api.domain.payment.PaymentService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/payments")
public class AdminPaymentController {

  private final PaymentService paymentService;

  public AdminPaymentController(PaymentService paymentService) {
    this.paymentService = paymentService;
  }

  @GetMapping
  public ApiResponse<List<PaymentDto>> list() {
    return ApiResponse.ok(paymentService.list());
  }

  @GetMapping("/{orderId}")
  public ApiResponse<List<PaymentDto>> byOrder(@PathVariable String orderId) {
    return ApiResponse.ok(paymentService.listByOrder(orderId));
  }
}
