package com.tavern.api.admin.order;

import com.tavern.api.common.ApiResponse;
import com.tavern.api.domain.order.OrderDto;
import com.tavern.api.domain.order.OrderService;
import com.tavern.api.domain.order.OrderStatusRequest;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/orders")
public class AdminOrderController {

  private final OrderService orderService;

  public AdminOrderController(OrderService orderService) {
    this.orderService = orderService;
  }

  @GetMapping
  public ApiResponse<List<OrderDto>> list() {
    return ApiResponse.ok(orderService.list());
  }

  @GetMapping("/{id}")
  public ApiResponse<OrderDto> detail(@PathVariable String id) {
    return orderService.get(id)
        .map(ApiResponse::ok)
        .orElseGet(() -> ApiResponse.fail("订单不存在"));
  }

  @PutMapping("/{id}/status")
  public ApiResponse<OrderDto> updateStatus(
      @PathVariable String id,
      @Valid @RequestBody OrderStatusRequest request
  ) {
    return ApiResponse.ok(orderService.updateStatus(id, request.status()));
  }
}
