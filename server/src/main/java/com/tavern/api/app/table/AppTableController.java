package com.tavern.api.app.table;

import com.tavern.api.common.ApiResponse;
import com.tavern.api.domain.table.TableDto;
import com.tavern.api.domain.table.TableService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/app/tables")
public class AppTableController {

  private final TableService tableService;

  public AppTableController(TableService tableService) {
    this.tableService = tableService;
  }

  @GetMapping
  public ApiResponse<List<TableDto>> list() {
    return ApiResponse.ok(tableService.list(false));
  }
}
