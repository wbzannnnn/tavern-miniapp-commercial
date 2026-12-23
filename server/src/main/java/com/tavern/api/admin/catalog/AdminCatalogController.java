package com.tavern.api.admin.catalog;

import com.tavern.api.common.ApiResponse;
import com.tavern.api.domain.catalog.AdminProductDto;
import com.tavern.api.domain.catalog.CatalogService;
import com.tavern.api.domain.catalog.CategoryDto;
import com.tavern.api.domain.catalog.CreateCategoryRequest;
import com.tavern.api.domain.catalog.ProductRequest;
import com.tavern.api.domain.catalog.UpdateCategoryRequest;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/catalog")
public class AdminCatalogController {

  private final CatalogService catalogService;

  public AdminCatalogController(CatalogService catalogService) {
    this.catalogService = catalogService;
  }

  @GetMapping("/categories")
  public ApiResponse<List<CategoryDto>> categories() {
    return ApiResponse.ok(catalogService.getAdminCategories());
  }

  @PostMapping("/categories")
  public ApiResponse<CategoryDto> createCategory(@Valid @RequestBody CreateCategoryRequest request) {
    return ApiResponse.ok(catalogService.createCategory(request));
  }

  @PutMapping("/categories/{key}")
  public ApiResponse<CategoryDto> updateCategory(
      @PathVariable String key,
      @Valid @RequestBody UpdateCategoryRequest request
  ) {
    return ApiResponse.ok(catalogService.updateCategory(key, request));
  }

  @DeleteMapping("/categories/{key}")
  public ApiResponse<Boolean> deleteCategory(@PathVariable String key) {
    catalogService.deleteCategory(key);
    return ApiResponse.ok(true);
  }

  @GetMapping("/products")
  public ApiResponse<List<AdminProductDto>> products() {
    return ApiResponse.ok(catalogService.getAdminProducts());
  }

  @PostMapping("/products")
  public ApiResponse<AdminProductDto> createProduct(@Valid @RequestBody ProductRequest request) {
    return ApiResponse.ok(catalogService.createProduct(request));
  }

  @PutMapping("/products/{id}")
  public ApiResponse<AdminProductDto> updateProduct(
      @PathVariable Long id,
      @Valid @RequestBody ProductRequest request
  ) {
    return ApiResponse.ok(catalogService.updateProduct(id, request));
  }

  @DeleteMapping("/products/{id}")
  public ApiResponse<Boolean> deleteProduct(@PathVariable Long id) {
    catalogService.deleteProduct(id);
    return ApiResponse.ok(true);
  }
}
