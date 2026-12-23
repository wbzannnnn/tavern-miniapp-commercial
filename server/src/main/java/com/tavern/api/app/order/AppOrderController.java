package com.tavern.api.app.order;

import com.tavern.api.common.ApiResponse;
import com.tavern.api.domain.order.CreateOrderRequest;
import com.tavern.api.domain.order.OrderDto;
import com.tavern.api.domain.order.OrderService;
import com.tavern.api.infrastructure.security.SecurityUtils;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/app/orders")
public class AppOrderController {

  private final OrderService orderService;

  public AppOrderController(OrderService orderService) {
    this.orderService = orderService;
  }

  @PostMapping
  public ApiResponse<OrderDto> create(@Valid @RequestBody CreateOrderRequest request,
      @org.springframework.web.bind.annotation.RequestHeader("Idempotency-Key") String requestKey) {
    return ApiResponse.ok(orderService.createIdempotent(request, requestKey));
  }

  @PostMapping("/{id}/cancel")
  public ApiResponse<OrderDto> cancel(@PathVariable String id) {
    return ApiResponse.ok(orderService.cancelByMember(id, SecurityUtils.getCurrentUserId()));
  }

  @GetMapping
  public ApiResponse<List<OrderDto>> list() {
    return ApiResponse.ok(orderService.listByMember(SecurityUtils.getCurrentUserId()));
  }

  @GetMapping("/{id}")
  public ApiResponse<OrderDto> detail(@PathVariable String id) {
    var order = orderService.get(id)
        .orElse(null);
    if (order == null || !java.util.Objects.equals(order.memberId(), SecurityUtils.getCurrentUserId())) {
      return ApiResponse.fail("订单不存在");
    }
    return ApiResponse.ok(order);
  }
}
