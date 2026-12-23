package com.tavern.api.domain.table;

import com.tavern.api.infrastructure.qrcode.QrCodeGenerator;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TableService {

  private final JdbcTemplate jdbcTemplate;
  private final QrCodeGenerator qrCodeGenerator;

  public TableService(JdbcTemplate jdbcTemplate, QrCodeGenerator qrCodeGenerator) {
    this.jdbcTemplate = jdbcTemplate;
    this.qrCodeGenerator = qrCodeGenerator;
  }

  public List<TableDto> list(boolean includeDisabled) {
    String sql = "SELECT * FROM tavern_table "
        + (includeDisabled ? "" : "WHERE enabled = 1 ") + "ORDER BY table_no";
    return jdbcTemplate.query(sql, mapper());
  }

  public Optional<TableDto> get(String tableNo) {
    List<TableDto> tables = jdbcTemplate.query(
        "SELECT * FROM tavern_table WHERE table_no = ?", mapper(), tableNo);
    return tables.stream().findFirst();
  }

  @Transactional
  public TableDto create(TableRequest request) {
    String qrScene = toQrScene(request.tableNo());
    String qrImage = qrCodeGenerator.generateTableQrImage(request.tableNo());
    jdbcTemplate.update("""
        INSERT INTO tavern_table (table_no, name, table_type, seats, area, status, qr_scene, qr_image_url, enabled)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        request.tableNo(),
        request.name(),
        blankToDefault(request.tableType(), "normal"),
        request.seats() == null ? 2 : request.seats(),
        blankToEmpty(request.area()),
        blankToDefault(request.status(), "available"),
        qrScene,
        qrImage,
        Boolean.FALSE.equals(request.enabled()) ? 0 : 1
    );
    return get(request.tableNo()).orElseThrow();
  }

  @Transactional
  public TableDto update(String tableNo, TableRequest request) {
    String nextTableNo = request.tableNo();
    String qrScene = toQrScene(nextTableNo);
    String qrImage = qrCodeGenerator.generateTableQrImage(nextTableNo);
    jdbcTemplate.update("""
        UPDATE tavern_table
        SET table_no = ?, name = ?, table_type = ?, seats = ?, area = ?, status = ?, qr_scene = ?,
            qr_image_url = ?, enabled = ?
        WHERE table_no = ?
        """,
        nextTableNo,
        request.name(),
        blankToDefault(request.tableType(), "normal"),
        request.seats() == null ? 2 : request.seats(),
        blankToEmpty(request.area()),
        blankToDefault(request.status(), "available"),
        qrScene,
        qrImage,
        Boolean.FALSE.equals(request.enabled()) ? 0 : 1,
        tableNo
    );
    return get(nextTableNo).orElseThrow();
  }

  @Transactional
  public TableDto updateStatus(String tableNo, String status) {
    jdbcTemplate.update("UPDATE tavern_table SET status = ? WHERE table_no = ?", status, tableNo);
    return get(tableNo).orElseThrow();
  }

  @Transactional
  public void delete(String tableNo) {
    jdbcTemplate.update("UPDATE tavern_table SET enabled = 0 WHERE table_no = ?", tableNo);
  }

  public String toQrScene(String tableNo) {
    return "tableNo=" + tableNo;
  }

  private RowMapper<TableDto> mapper() {
    return (rs, rowNum) -> new TableDto(
        rs.getLong("id"),
        rs.getString("table_no"),
        rs.getString("name"),
        rs.getString("table_type"),
        rs.getInt("seats"),
        rs.getString("area"),
        rs.getString("status"),
        rs.getString("qr_scene"),
        rs.getString("qr_image_url"),
        rs.getInt("enabled") == 1
    );
  }

  private String blankToEmpty(String value) {
    return value == null ? "" : value.trim();
  }

  private String blankToDefault(String value, String defaultValue) {
    return value == null || value.isBlank() ? defaultValue : value.trim();
  }
}
