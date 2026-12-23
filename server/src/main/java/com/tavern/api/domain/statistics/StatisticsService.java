package com.tavern.api.domain.statistics;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class StatisticsService {

  private final JdbcTemplate jdbcTemplate;

  public StatisticsService(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  public DashboardDto getDashboard() {
    BigDecimal todayRevenue = jdbcTemplate.queryForObject(
        "SELECT COALESCE(SUM(pay_price), 0) FROM tavern_order "
        + "WHERE payment_status = 'paid' AND CAST(paid_at AS DATE) = CURRENT_DATE",
        BigDecimal.class);
    if (todayRevenue == null) todayRevenue = BigDecimal.ZERO;

    int todayOrderCount = jdbcTemplate.queryForObject(
        "SELECT COUNT(*) FROM tavern_order WHERE CAST(created_at AS DATE) = CURRENT_DATE",
        Integer.class);

    int pendingOrderCount = jdbcTemplate.queryForObject(
        "SELECT COUNT(*) FROM tavern_order WHERE status = 'pending'",
        Integer.class);

    int todayNewMembers = jdbcTemplate.queryForObject(
        "SELECT COUNT(*) FROM tavern_member WHERE CAST(created_at AS DATE) = CURRENT_DATE",
        Integer.class);

    int lowStockCount = jdbcTemplate.queryForObject(
        "SELECT COUNT(*) FROM tavern_product "
        + "WHERE enabled = 1 AND stock <= stock_warn AND stock_warn > 0",
        Integer.class);

    List<TopProductDto> topProducts = jdbcTemplate.query(
        "SELECT p.id, p.name, p.sales_count, "
        + "COALESCE(SUM(i.price * i.quantity), 0) as revenue "
        + "FROM tavern_product p "
        + "JOIN tavern_order_item i ON p.id = i.product_id "
        + "JOIN tavern_order o ON o.id = i.order_id AND o.payment_status = 'paid' "
        + "GROUP BY p.id, p.name, p.sales_count "
        + "ORDER BY p.sales_count DESC LIMIT 5",
        (rs, rowNum) -> new TopProductDto(
            rs.getLong("id"),
            rs.getString("name"),
            rs.getInt("sales_count"),
            rs.getBigDecimal("revenue")
        )
    );

    return new DashboardDto(todayRevenue, todayOrderCount, pendingOrderCount,
        todayNewMembers, lowStockCount, topProducts);
  }

  public List<DailyStatDto> getDailyStats(String startDate, String endDate) {
    String sql = "SELECT * FROM tavern_business_daily_stat WHERE 1=1";
    Object[] params;
    if (startDate != null && endDate != null) {
      sql += " AND stat_date >= ? AND stat_date <= ?";
      params = new Object[]{startDate, endDate};
    } else if (startDate != null) {
      sql += " AND stat_date >= ?";
      params = new Object[]{startDate};
    } else {
      sql += " ORDER BY stat_date DESC LIMIT 30";
      params = new Object[]{};
    }
    sql += " ORDER BY stat_date DESC";

    return jdbcTemplate.query(sql, (rs, rowNum) -> new DailyStatDto(
        rs.getDate("stat_date").toLocalDate(),
        rs.getInt("order_count"),
        rs.getInt("paid_order_count"),
        rs.getInt("refund_count"),
        rs.getBigDecimal("gross_amount"),
        rs.getBigDecimal("paid_amount"),
        rs.getBigDecimal("refund_amount"),
        rs.getInt("product_sales_count"),
        rs.getInt("new_member_count")
    ), params);
  }

  public void refreshDailyStat(String date) {
    if (date == null || date.isEmpty()) {
      date = LocalDate.now().minusDays(1).toString();
    }

    // Delete existing then re-insert (works on both H2 and MySQL)
    jdbcTemplate.update("DELETE FROM tavern_business_daily_stat WHERE stat_date = ?", date);

    jdbcTemplate.update("""
        INSERT INTO tavern_business_daily_stat
          (stat_date, order_count, paid_order_count, refund_count,
           gross_amount, paid_amount, refund_amount,
           product_sales_count, new_member_count)
        SELECT
          ?,
          COUNT(*),
          SUM(CASE WHEN payment_status = 'paid' THEN 1 ELSE 0 END),
          SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END),
          COALESCE(SUM(total_price), 0),
          COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN pay_price ELSE 0 END), 0),
          0,
          (SELECT COALESCE(SUM(quantity), 0) FROM tavern_order_item WHERE order_id IN
            (SELECT id FROM tavern_order WHERE CAST(created_at AS DATE) = ? AND payment_status = 'paid')),
          (SELECT COUNT(*) FROM tavern_member WHERE CAST(created_at AS DATE) = ?)
        FROM tavern_order WHERE CAST(created_at AS DATE) = ?
        """,
        date, date, date, date);
  }
}
