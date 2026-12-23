package com.tavern.api.domain.order;

import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.transaction.PlatformTransactionManager;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(properties = {"spring.datasource.url=jdbc:h2:mem:orderverification;MODE=MySQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1;INIT=RUNSCRIPT FROM 'classpath:db/h2-schema.sql'"})
class OrderPersistenceTest {
  @Autowired OrderService service;
  @Autowired JdbcTemplate jdbc;
  @Autowired PlatformTransactionManager transactions;

  @Test void persistsDatabasePriceAndItems() {
    new TransactionTemplate(transactions).execute(status -> {
      jdbc.update("INSERT INTO tavern_product(id,category_key,name,initial,price,stock) VALUES(900001,'cocktail','验证酒饮','Y',88,3)");
      var order = service.create(request(new OrderItemRequest(900001L,"伪造名称",new BigDecimal("0.01"),2)));
      assertEquals(0, new BigDecimal("176").compareTo(order.payPrice()));
      assertEquals("验证酒饮", service.get(order.id()).orElseThrow().items().get(0).name());
      assertEquals(1, jdbc.queryForObject("SELECT stock FROM tavern_product WHERE id=900001",Integer.class));
      assertEquals(1, jdbc.queryForObject("SELECT COUNT(*) FROM tavern_order WHERE id=?",Integer.class,order.id()));
      assertTrue(service.listRecent(50).stream().anyMatch(o -> o.id().equals(order.id())));
      status.setRollbackOnly();
      return null;
    });
  }
  @Test void rollsBackStockWhenAnyItemFails() {
    jdbc.update("INSERT INTO tavern_product(id,category_key,name,initial,price,stock) VALUES(900002,'cocktail','库存测试','K',50,3)");
    try {
      var count = jdbc.queryForObject("SELECT COUNT(*) FROM tavern_order",Integer.class);
      assertThrows(IllegalArgumentException.class, () -> service.create(request(
        new OrderItemRequest(900002L,"库存测试",BigDecimal.ONE,1),
        new OrderItemRequest(900002L,"库存测试",BigDecimal.ONE,4))));
      assertEquals(3,jdbc.queryForObject("SELECT stock FROM tavern_product WHERE id=900002",Integer.class));
      assertEquals(count,jdbc.queryForObject("SELECT COUNT(*) FROM tavern_order",Integer.class));
    } finally { jdbc.update("DELETE FROM tavern_product WHERE id=900002"); }
  }
  private CreateOrderRequest request(OrderItemRequest... items) {
    return new CreateOrderRequest("自动验证","13800000000","A01","测试",List.of(items));
  }
}
