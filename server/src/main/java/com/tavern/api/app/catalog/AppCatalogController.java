package com.tavern.api.app.catalog;

import com.tavern.api.common.ApiResponse;
import com.tavern.api.domain.catalog.CatalogService;
import com.tavern.api.domain.catalog.CategoryDto;
import com.tavern.api.domain.catalog.ProductDto;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/app/catalog")
public class AppCatalogController {

  private final CatalogService catalogService;

  public AppCatalogController(CatalogService catalogService) {
    this.catalogService = catalogService;
  }

  @GetMapping("/categories")
  public ApiResponse<List<CategoryDto>> categories() {
    return ApiResponse.ok(catalogService.getCategories());
  }

  @GetMapping("/products")
  public ApiResponse<List<ProductDto>> products(@RequestParam(required = false, defaultValue = "all") String category) {
    return ApiResponse.ok(catalogService.getProducts(category));
  }

  @GetMapping("/products/{id}")
  public ApiResponse<ProductDto> product(@PathVariable Long id) {
    return catalogService.getProduct(id)
        .map(ApiResponse::ok)
        .orElseGet(() -> ApiResponse.fail("商品不存在"));
  }
}
