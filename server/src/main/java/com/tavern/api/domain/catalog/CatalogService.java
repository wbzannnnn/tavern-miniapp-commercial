package com.tavern.api.domain.catalog;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CatalogService {

  private final JdbcTemplate jdbcTemplate;

  public CatalogService(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  public List<CategoryDto> getCategories() {
    List<CategoryDto> categories = jdbcTemplate.query(
        "SELECT category_key, name FROM tavern_category WHERE enabled = 1 ORDER BY sort_no, id",
        (rs, rowNum) -> new CategoryDto(rs.getString("category_key"), rs.getString("name"))
    );
    categories.add(0, new CategoryDto("all", "全部"));
    return categories;
  }

  public List<CategoryDto> getAdminCategories() {
    return jdbcTemplate.query(
        "SELECT category_key, name FROM tavern_category ORDER BY sort_no, id",
        (rs, rowNum) -> new CategoryDto(rs.getString("category_key"), rs.getString("name"))
    );
  }

  public List<ProductDto> getProducts(String category) {
    String baseSql = """
        SELECT p.*, c.name AS category_name
        FROM tavern_product p
        LEFT JOIN tavern_category c ON c.category_key = p.category_key
        WHERE p.enabled = 1
        """;
    if (category == null || category.isBlank() || "all".equals(category)) {
      return jdbcTemplate.query(baseSql + " ORDER BY p.sort_no, p.id DESC", productMapper());
    }
    return jdbcTemplate.query(baseSql + " AND p.category_key = ? ORDER BY p.sort_no, p.id DESC",
        productMapper(), category);
  }

  public List<AdminProductDto> getAdminProducts() {
    return jdbcTemplate.query("""
        SELECT p.*, c.name AS category_name
        FROM tavern_product p
        LEFT JOIN tavern_category c ON c.category_key = p.category_key
        ORDER BY p.sort_no, p.id DESC
        """, adminProductMapper());
  }

  public Optional<ProductDto> getProduct(Long id) {
    List<ProductDto> products = jdbcTemplate.query("""
        SELECT p.*, c.name AS category_name
        FROM tavern_product p
        LEFT JOIN tavern_category c ON c.category_key = p.category_key
        WHERE p.id = ? AND p.enabled = 1
        """, productMapper(), id);
    return products.stream().findFirst();
  }

  @Transactional
  public CategoryDto createCategory(CreateCategoryRequest request) {
    jdbcTemplate.update(
        "INSERT INTO tavern_category (category_key, name, sort_no) VALUES (?, ?, ?)",
        request.key(), request.name(), request.sortNo() == null ? 0 : request.sortNo()
    );
    return new CategoryDto(request.key(), request.name());
  }

  @Transactional
  public CategoryDto updateCategory(String key, UpdateCategoryRequest request) {
    jdbcTemplate.update(
        "UPDATE tavern_category SET name = ?, sort_no = ?, enabled = ? WHERE category_key = ?",
        request.name(),
        request.sortNo() == null ? 0 : request.sortNo(),
        Boolean.FALSE.equals(request.enabled()) ? 0 : 1,
        key
    );
    return new CategoryDto(key, request.name());
  }

  @Transactional
  public void deleteCategory(String key) {
    jdbcTemplate.update("UPDATE tavern_category SET enabled = 0 WHERE category_key = ?", key);
  }

  @Transactional
  public AdminProductDto createProduct(ProductRequest request) {
    String initial = normalizeInitial(request.initial(), request.name());
    jdbcTemplate.update("""
        INSERT INTO tavern_product
          (category_key, sku, name, initial, price, original_price, unit, stock, stock_warn,
           image_url, gallery, tags, alcohol, description, enabled)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        request.category(),
        blankToEmpty(request.sku()),
        request.name(),
        initial,
        request.price(),
        request.originalPrice(),
        blankToEmpty(request.unit(), "杯"),
        request.stock() == null ? 0 : request.stock(),
        request.stockWarn() == null ? 0 : request.stockWarn(),
        blankToEmpty(request.image()),
        joinList(request.gallery()),
        joinList(request.tags()),
        blankToEmpty(request.alcohol()),
        blankToEmpty(request.description()),
        Boolean.FALSE.equals(request.enabled()) ? 0 : 1
    );
    Long id = jdbcTemplate.queryForObject("SELECT LAST_INSERT_ID()", Long.class);
    return getAdminProduct(id).orElseThrow();
  }

  @Transactional
  public AdminProductDto updateProduct(Long id, ProductRequest request) {
    String initial = normalizeInitial(request.initial(), request.name());
    jdbcTemplate.update("""
        UPDATE tavern_product
        SET category_key = ?, sku = ?, name = ?, initial = ?, price = ?, original_price = ?,
            unit = ?, stock = ?, stock_warn = ?, image_url = ?, gallery = ?, tags = ?,
            alcohol = ?, description = ?, enabled = ?
        WHERE id = ?
        """,
        request.category(),
        blankToEmpty(request.sku()),
        request.name(),
        initial,
        request.price(),
        request.originalPrice(),
        blankToEmpty(request.unit(), "杯"),
        request.stock() == null ? 0 : request.stock(),
        request.stockWarn() == null ? 0 : request.stockWarn(),
        blankToEmpty(request.image()),
        joinList(request.gallery()),
        joinList(request.tags()),
        blankToEmpty(request.alcohol()),
        blankToEmpty(request.description()),
        Boolean.FALSE.equals(request.enabled()) ? 0 : 1,
        id
    );
    return getAdminProduct(id).orElseThrow();
  }

  @Transactional
  public void deleteProduct(Long id) {
    jdbcTemplate.update("UPDATE tavern_product SET enabled = 0 WHERE id = ?", id);
  }

  public Optional<AdminProductDto> getAdminProduct(Long id) {
    List<AdminProductDto> products = jdbcTemplate.query("""
        SELECT p.*, c.name AS category_name
        FROM tavern_product p
        LEFT JOIN tavern_category c ON c.category_key = p.category_key
        WHERE p.id = ?
        """, adminProductMapper(), id);
    return products.stream().findFirst();
  }

  private RowMapper<ProductDto> productMapper() {
    return (rs, rowNum) -> new ProductDto(
        rs.getLong("id"),
        rs.getString("sku"),
        rs.getString("name"),
        rs.getString("initial"),
        rs.getString("category_key"),
        rs.getString("category_name"),
        rs.getBigDecimal("price"),
        rs.getBigDecimal("original_price"),
        rs.getString("unit"),
        rs.getInt("stock"),
        rs.getInt("stock_warn"),
        rs.getInt("sales_count"),
        rs.getString("image_url"),
        splitList(rs.getString("gallery")),
        splitList(rs.getString("tags")),
        rs.getString("alcohol"),
        rs.getString("description")
    );
  }

  private RowMapper<AdminProductDto> adminProductMapper() {
    return (rs, rowNum) -> new AdminProductDto(
        rs.getLong("id"),
        rs.getString("sku"),
        rs.getString("name"),
        rs.getString("initial"),
        rs.getString("category_key"),
        rs.getString("category_name"),
        rs.getBigDecimal("price"),
        rs.getBigDecimal("original_price"),
        rs.getString("unit"),
        rs.getInt("stock"),
        rs.getInt("stock_warn"),
        rs.getInt("sales_count"),
        rs.getString("image_url"),
        splitList(rs.getString("gallery")),
        splitList(rs.getString("tags")),
        rs.getString("alcohol"),
        rs.getString("description"),
        rs.getInt("enabled") == 1
    );
  }

  private List<String> splitList(String value) {
    if (value == null || value.isBlank()) {
      return List.of();
    }
    return Arrays.stream(value.split(","))
        .map(String::trim)
        .filter(s -> !s.isEmpty())
        .toList();
  }

  private String joinList(List<String> values) {
    if (values == null || values.isEmpty()) {
      return "";
    }
    return String.join(",", values);
  }

  private String normalizeInitial(String initial, String name) {
    if (initial != null && !initial.isBlank()) {
      return initial.trim().substring(0, Math.min(initial.trim().length(), 1));
    }
    return name == null || name.isBlank() ? "酒" : name.trim().substring(0, 1);
  }

  private String blankToEmpty(String value) {
    return value == null ? "" : value.trim();
  }

  private String blankToEmpty(String value, String defaultVal) {
    return value == null || value.isBlank() ? defaultVal : value.trim();
  }
}
