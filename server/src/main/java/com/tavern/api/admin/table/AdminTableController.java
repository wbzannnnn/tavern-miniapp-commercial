package com.tavern.api.admin.table;

import com.tavern.api.common.ApiResponse;
import com.tavern.api.domain.table.TableDto;
import com.tavern.api.domain.table.TableRequest;
import com.tavern.api.domain.table.TableService;
import com.tavern.api.domain.table.TableStatusRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/tables")
public class AdminTableController {

  private final TableService tableService;

  public AdminTableController(TableService tableService) {
    this.tableService = tableService;
  }

  @GetMapping
  public ApiResponse<List<TableDto>> list(@RequestParam(defaultValue = "true") boolean includeDisabled) {
    return ApiResponse.ok(tableService.list(includeDisabled));
  }

  @GetMapping("/{tableNo}")
  public ApiResponse<TableDto> detail(@PathVariable String tableNo) {
    return tableService.get(tableNo)
        .map(ApiResponse::ok)
        .orElseGet(() -> ApiResponse.fail("桌台不存在"));
  }

  @GetMapping("/{tableNo}/qr-scene")
  public ApiResponse<Map<String, String>> qrScene(@PathVariable String tableNo) {
    return ApiResponse.ok(Map.of(
        "tableNo", tableNo,
        "scene", tableService.toQrScene(tableNo),
        "path", "pages/home/home?tableNo=" + tableNo
    ));
  }

  @PostMapping
  public ApiResponse<TableDto> create(@Valid @RequestBody TableRequest request) {
    return ApiResponse.ok(tableService.create(request));
  }

  @PutMapping("/{tableNo}")
  public ApiResponse<TableDto> update(@PathVariable String tableNo, @Valid @RequestBody TableRequest request) {
    return ApiResponse.ok(tableService.update(tableNo, request));
  }

  @PutMapping("/{tableNo}/status")
  public ApiResponse<TableDto> updateStatus(
      @PathVariable String tableNo,
      @Valid @RequestBody TableStatusRequest request
  ) {
    return ApiResponse.ok(tableService.updateStatus(tableNo, request.status()));
  }

  @DeleteMapping("/{tableNo}")
  public ApiResponse<Boolean> delete(@PathVariable String tableNo) {
    tableService.delete(tableNo);
    return ApiResponse.ok(true);
  }
}
