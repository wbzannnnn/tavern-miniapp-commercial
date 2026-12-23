package com.tavern.api.security;

import com.tavern.api.infrastructure.security.JwtTokenProvider;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.hamcrest.Matchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class AccessIsolationTest {
  @Autowired MockMvc mvc;
  @Autowired JdbcTemplate jdbc;
  @Autowired JwtTokenProvider tokens;
  String alice, bob, owner, viewer;
  @BeforeEach void fixtures() {
    // Authentication reloads the account and its current permissions on every request.
    jdbc.update("INSERT INTO tavern_member(id,openid) VALUES(800001,'alice'),(800002,'bob')");
    jdbc.update("INSERT INTO tavern_admin_role(role_key,name) VALUES('TEST_EMPTY','Empty'),('TEST_LIMITED','Limited')");
    jdbc.update("INSERT INTO tavern_admin_role_permission(role_key,permission_key) VALUES('TEST_LIMITED','member:view')");
    jdbc.update("""
        INSERT INTO tavern_admin_user(id,username,password_hash,display_name,role) VALUES
        (800003,'empty','disabled','Empty','TEST_EMPTY'),
        (800004,'limited','disabled','Limited','TEST_LIMITED')
        """);
    alice = "Bearer " + tokens.generateMemberToken(800001L,"alice");
    bob = "Bearer " + tokens.generateMemberToken(800002L,"bob");
    owner = adminToken("owner");
    viewer = adminToken("shareholder");
    for (int n=1;n<=2;n++) {
      jdbc.update("INSERT INTO tavern_order(id,order_no,member_id,status,status_text,total_price,pay_price,contact_name,phone) VALUES(?,?,?,'pending','待支付',88,88,?,?)",
          "isolation-"+n,"ISOLATION-"+n,800000L+n,"customer-"+n,"1380000000"+n);
      jdbc.update("INSERT INTO tavern_reservation(id,session_id,table_id,seat_no,member_id,nickname,phone,status) VALUES(?,1,1,?,?,?,?,'paid')",
          800000L+n,n,800000L+n,"private-customer-"+n,"1380000000"+n);
    }
  }
  private String adminToken(String username) {
    return jdbc.queryForObject("SELECT id, role FROM tavern_admin_user WHERE username = ?",
        (rs, row) -> "Bearer " + tokens.generateAdminToken(rs.getLong("id"), username,
            rs.getString("role"), false, List.of()), username);
  }

  @Test void disabledAccountsLoseAccessBeforeTokenExpiry() throws Exception {
    jdbc.update("UPDATE tavern_member SET enabled = 0 WHERE id = 800001");
    jdbc.update("UPDATE tavern_admin_user SET enabled = 0 WHERE username = 'owner'");
    mvc.perform(get("/app/orders").header("Authorization",alice)).andExpect(status().isUnauthorized());
    mvc.perform(get("/admin/orders").header("Authorization",owner)).andExpect(status().isUnauthorized());
  }

  @Test void anonymousCannotReadPrivateData() throws Exception {
    for(String p:List.of("/app/orders","/app/orders/isolation-1","/app/tables/reservations/my","/app/tables/reservations/800001","/admin/orders","/admin/tables/timer-board"))
      mvc.perform(get(p)).andExpect(status().isUnauthorized());
    mvc.perform(get("/app/catalog/products")).andExpect(status().isOk());
    mvc.perform(get("/app/orders").header("Authorization","Bearer broken")).andExpect(status().isUnauthorized());
  }
  @Test void ordersAreScopedToMember() throws Exception {
    mvc.perform(get("/app/orders").header("Authorization",alice)).andExpect(jsonPath("$.data",hasSize(1))).andExpect(jsonPath("$.data[0].id").value("isolation-1"));
    mvc.perform(get("/app/orders/isolation-1").header("Authorization",alice)).andExpect(jsonPath("$.code").value(0));
    mvc.perform(get("/app/orders/isolation-1").header("Authorization",bob)).andExpect(jsonPath("$.code",not(0))).andExpect(jsonPath("$.data").isEmpty());
    mvc.perform(post("/app/payments/wechat/prepay").header("Authorization",bob).contentType("application/json").content("{\"orderId\":\"isolation-1\"}")).andExpect(status().isForbidden());
  }
  @Test void reservationsAreScopedAndPublicSeatsAreAnonymous() throws Exception {
    mvc.perform(get("/app/tables/reservations/my").header("Authorization",alice)).andExpect(jsonPath("$.data",hasSize(1))).andExpect(jsonPath("$.data[0].id").value(800001));
    mvc.perform(get("/app/tables/reservations/800001").header("Authorization",bob)).andExpect(jsonPath("$.code",not(0)));
    mvc.perform(get("/app/tables/sessions/1/seats")).andExpect(status().isOk()).andExpect(content().string(not(containsString("13800000001")))).andExpect(content().string(not(containsString("private-customer"))));
  }
  @Test void newOrderUsesTokenIdentityNotSubmittedMemberId() throws Exception {
    jdbc.update("INSERT INTO tavern_product(id,category_key,name,initial,price,stock) VALUES(800010,'cocktail','身份测试','测',88,3)");
    String payload="{\"contactName\":\"Alice\",\"phone\":\"13800000001\",\"memberId\":800002,\"items\":[{\"productId\":800010,\"name\":\"伪造\",\"price\":1,\"quantity\":1}]}";
    mvc.perform(post("/app/orders").contentType("application/json").content(payload)).andExpect(status().isUnauthorized());
    String requestKey = "member-order-test-0001";
    mvc.perform(post("/app/orders").header("Authorization",alice).header("Idempotency-Key",requestKey)
            .contentType("application/json").content(payload))
      .andExpect(status().isOk()).andExpect(jsonPath("$.code").value(0))
      .andExpect(jsonPath("$.data.memberId").value(800001)).andExpect(jsonPath("$.data.payPrice").value(88));
    mvc.perform(post("/app/orders").header("Authorization",alice).header("Idempotency-Key",requestKey)
            .contentType("application/json").content(payload))
        .andExpect(status().isOk()).andExpect(jsonPath("$.code").value(0));
    org.junit.jupiter.api.Assertions.assertEquals(2,
        jdbc.queryForObject("SELECT stock FROM tavern_product WHERE id=800010", Integer.class));
    mvc.perform(get("/app/orders").header("Authorization",alice)).andExpect(jsonPath("$.data",hasSize(2)));
    mvc.perform(get("/app/orders").header("Authorization",bob)).andExpect(jsonPath("$.data",hasSize(1)));
  }
  @Test void rolesCannotCrossBoundaries() throws Exception {
    mvc.perform(get("/admin/orders").header("Authorization",alice)).andExpect(status().isForbidden());
    mvc.perform(get("/app/orders").header("Authorization",owner)).andExpect(status().isForbidden());
    mvc.perform(get("/admin/orders").header("Authorization",owner)).andExpect(status().isOk());
    mvc.perform(get("/admin/orders").header("Authorization",viewer)).andExpect(status().isOk());
    mvc.perform(put("/admin/orders/isolation-1/status").header("Authorization",viewer).contentType("application/json").content("{\"status\":\"accepted\"}")).andExpect(status().isForbidden());
    String empty = adminToken("empty");
    mvc.perform(get("/admin/orders").header("Authorization",empty)).andExpect(status().isForbidden());
    String readOnlyPerm = adminToken("limited");
    mvc.perform(get("/admin/members").header("Authorization",readOnlyPerm)).andExpect(status().isOk());
    mvc.perform(put("/admin/members/800001/points").header("Authorization",readOnlyPerm).contentType("application/json").content("{\"points\":100}")).andExpect(status().isForbidden());
  }
}
