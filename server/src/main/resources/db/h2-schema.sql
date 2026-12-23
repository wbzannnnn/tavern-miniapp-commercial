CREATE TABLE IF NOT EXISTS tavern_category (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  category_key VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(64) NOT NULL,
  sort_no INT NOT NULL DEFAULT 0,
  enabled TINYINT NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tavern_product (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  category_key VARCHAR(64) NOT NULL,
  sku VARCHAR(64) NOT NULL DEFAULT '',
  name VARCHAR(128) NOT NULL,
  initial VARCHAR(8) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  original_price DECIMAL(10, 2) DEFAULT NULL,
  unit VARCHAR(32) NOT NULL DEFAULT '',
  stock INT NOT NULL DEFAULT 0,
  stock_warn INT NOT NULL DEFAULT 0,
  sales_count INT NOT NULL DEFAULT 0,
  image_url VARCHAR(512) NOT NULL DEFAULT '',
  gallery VARCHAR(2048) NOT NULL DEFAULT '',
  tags VARCHAR(255) NOT NULL DEFAULT '',
  alcohol VARCHAR(32) NOT NULL DEFAULT '',
  description VARCHAR(1024) NOT NULL DEFAULT '',
  sort_no INT NOT NULL DEFAULT 0,
  enabled TINYINT NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tp_category ON tavern_product(category_key);
CREATE INDEX IF NOT EXISTS idx_tp_enabled_sort ON tavern_product(enabled, sort_no, id);
CREATE INDEX IF NOT EXISTS idx_tp_stock ON tavern_product(stock);

CREATE TABLE IF NOT EXISTS tavern_table (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  table_no VARCHAR(32) NOT NULL UNIQUE,
  name VARCHAR(64) NOT NULL,
  table_type VARCHAR(32) NOT NULL DEFAULT 'normal',
  seats INT NOT NULL DEFAULT 2,
  area VARCHAR(64) NOT NULL DEFAULT '',
  status VARCHAR(32) NOT NULL DEFAULT 'available',
  qr_scene VARCHAR(128) NOT NULL,
  qr_path VARCHAR(255) NOT NULL DEFAULT 'pages/home/home',
  qr_image_url VARCHAR(512) NOT NULL DEFAULT '',
  opened_at TIMESTAMP DEFAULT NULL,
  duration_minutes INT NOT NULL DEFAULT 120,
  timer_status VARCHAR(32) NOT NULL DEFAULT 'idle',
  enabled TINYINT NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tt_status ON tavern_table(status);
CREATE INDEX IF NOT EXISTS idx_tt_enabled ON tavern_table(enabled);

CREATE TABLE IF NOT EXISTS tavern_order (
  id VARCHAR(40) PRIMARY KEY,
  order_no VARCHAR(64) NOT NULL DEFAULT '',
  member_id BIGINT DEFAULT NULL,
  openid VARCHAR(128) DEFAULT NULL,
  status VARCHAR(32) NOT NULL,
  status_text VARCHAR(64) NOT NULL,
  payment_status VARCHAR(32) NOT NULL DEFAULT 'unpaid',
  total_price DECIMAL(10, 2) NOT NULL,
  discount_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  pay_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  contact_name VARCHAR(64) NOT NULL,
  phone VARCHAR(32) NOT NULL,
  table_no VARCHAR(32) DEFAULT NULL,
  remark VARCHAR(512) DEFAULT NULL,
  paid_at TIMESTAMP DEFAULT NULL,
  cancelled_at TIMESTAMP DEFAULT NULL,
  completed_at TIMESTAMP DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uk_order_no UNIQUE (order_no)
);
CREATE INDEX IF NOT EXISTS idx_to_created ON tavern_order(created_at);
CREATE INDEX IF NOT EXISTS idx_to_status ON tavern_order(status);
CREATE INDEX IF NOT EXISTS idx_to_paystatus ON tavern_order(payment_status);
CREATE INDEX IF NOT EXISTS idx_to_member ON tavern_order(member_id);
CREATE INDEX IF NOT EXISTS idx_to_openid ON tavern_order(openid);
CREATE INDEX IF NOT EXISTS idx_to_table ON tavern_order(table_no);

CREATE TABLE IF NOT EXISTS tavern_order_item (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  order_id VARCHAR(40) NOT NULL,
  product_id BIGINT NOT NULL,
  name VARCHAR(128) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  quantity INT NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_toi_order ON tavern_order_item(order_id);
CREATE INDEX IF NOT EXISTS idx_toi_product ON tavern_order_item(product_id);

CREATE TABLE IF NOT EXISTS tavern_member (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  openid VARCHAR(128) DEFAULT NULL UNIQUE,
  unionid VARCHAR(128) DEFAULT NULL,
  nickname VARCHAR(128) NOT NULL DEFAULT '',
  avatar_url VARCHAR(512) NOT NULL DEFAULT '',
  phone VARCHAR(32) NOT NULL DEFAULT '',
  session_key VARCHAR(64) NOT NULL DEFAULT '',
  points INT NOT NULL DEFAULT 0,
  last_login_at TIMESTAMP DEFAULT NULL,
  enabled TINYINT NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tm_phone ON tavern_member(phone);
CREATE INDEX IF NOT EXISTS idx_tm_unionid ON tavern_member(unionid);

CREATE TABLE IF NOT EXISTS tavern_admin_user (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(64) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(64) NOT NULL,
  role VARCHAR(32) NOT NULL,
  phone VARCHAR(32) NOT NULL DEFAULT '',
  readonly_scope VARCHAR(255) NOT NULL DEFAULT '',
  enabled TINYINT NOT NULL DEFAULT 1,
  last_login_at TIMESTAMP DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tau_role ON tavern_admin_user(role);
CREATE INDEX IF NOT EXISTS idx_tau_enabled ON tavern_admin_user(enabled);

CREATE TABLE IF NOT EXISTS tavern_order_status_log (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  order_id VARCHAR(40) NOT NULL,
  from_status VARCHAR(32) DEFAULT NULL,
  to_status VARCHAR(32) NOT NULL,
  operator_type VARCHAR(32) NOT NULL DEFAULT 'system',
  operator_id BIGINT DEFAULT NULL,
  operator_name VARCHAR(64) NOT NULL DEFAULT '',
  remark VARCHAR(512) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tosl_order ON tavern_order_status_log(order_id);
CREATE INDEX IF NOT EXISTS idx_tosl_created ON tavern_order_status_log(created_at);

CREATE TABLE IF NOT EXISTS tavern_payment (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  order_id VARCHAR(40) NOT NULL,
  out_trade_no VARCHAR(64) NOT NULL UNIQUE,
  transaction_id VARCHAR(128) NOT NULL DEFAULT '',
  channel VARCHAR(32) NOT NULL DEFAULT 'wechat',
  amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'pending',
  payer_openid VARCHAR(128) NOT NULL DEFAULT '',
  notify_raw CLOB,
  paid_at TIMESTAMP DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tp_order ON tavern_payment(order_id);
CREATE INDEX IF NOT EXISTS idx_tp_status ON tavern_payment(status);
CREATE INDEX IF NOT EXISTS idx_tp_txn ON tavern_payment(transaction_id);

CREATE TABLE IF NOT EXISTS tavern_refund (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  payment_id BIGINT NOT NULL,
  order_id VARCHAR(40) NOT NULL,
  out_refund_no VARCHAR(64) NOT NULL UNIQUE,
  refund_id VARCHAR(128) NOT NULL DEFAULT '',
  amount DECIMAL(10, 2) NOT NULL,
  reason VARCHAR(255) NOT NULL DEFAULT '',
  status VARCHAR(32) NOT NULL DEFAULT 'pending',
  notify_raw CLOB,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tr_payment ON tavern_refund(payment_id);
CREATE INDEX IF NOT EXISTS idx_tr_order ON tavern_refund(order_id);
CREATE INDEX IF NOT EXISTS idx_tr_status ON tavern_refund(status);

CREATE TABLE IF NOT EXISTS tavern_admin_role (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  role_key VARCHAR(32) NOT NULL UNIQUE,
  name VARCHAR(64) NOT NULL,
  description VARCHAR(255) NOT NULL DEFAULT '',
  readonly TINYINT NOT NULL DEFAULT 0,
  enabled TINYINT NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tavern_admin_permission (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  permission_key VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(64) NOT NULL,
  module VARCHAR(64) NOT NULL,
  action VARCHAR(32) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tap_module ON tavern_admin_permission(module);

CREATE TABLE IF NOT EXISTS tavern_admin_role_permission (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  role_key VARCHAR(32) NOT NULL,
  permission_key VARCHAR(64) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uk_role_perm UNIQUE (role_key, permission_key)
);
CREATE INDEX IF NOT EXISTS idx_tarp_role ON tavern_admin_role_permission(role_key);

CREATE TABLE IF NOT EXISTS tavern_admin_login_log (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  admin_user_id BIGINT DEFAULT NULL,
  username VARCHAR(64) NOT NULL DEFAULT '',
  ip VARCHAR(64) NOT NULL DEFAULT '',
  user_agent VARCHAR(512) NOT NULL DEFAULT '',
  success TINYINT NOT NULL DEFAULT 0,
  message VARCHAR(255) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tall_user ON tavern_admin_login_log(admin_user_id);
CREATE INDEX IF NOT EXISTS idx_tall_created ON tavern_admin_login_log(created_at);

CREATE TABLE IF NOT EXISTS tavern_member_login_log (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  member_id BIGINT DEFAULT NULL,
  openid VARCHAR(128) NOT NULL DEFAULT '',
  ip VARCHAR(64) NOT NULL DEFAULT '',
  user_agent VARCHAR(512) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tmll_member ON tavern_member_login_log(member_id);
CREATE INDEX IF NOT EXISTS idx_tmll_openid ON tavern_member_login_log(openid);
CREATE INDEX IF NOT EXISTS idx_tmll_created ON tavern_member_login_log(created_at);

CREATE TABLE IF NOT EXISTS tavern_inventory_log (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_id BIGINT NOT NULL,
  change_type VARCHAR(32) NOT NULL,
  change_quantity INT NOT NULL,
  before_stock INT NOT NULL,
  after_stock INT NOT NULL,
  related_order_id VARCHAR(40) DEFAULT NULL,
  operator_id BIGINT DEFAULT NULL,
  operator_name VARCHAR(64) NOT NULL DEFAULT '',
  remark VARCHAR(512) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_til_product ON tavern_inventory_log(product_id);
CREATE INDEX IF NOT EXISTS idx_til_order ON tavern_inventory_log(related_order_id);
CREATE INDEX IF NOT EXISTS idx_til_created ON tavern_inventory_log(created_at);

CREATE TABLE IF NOT EXISTS tavern_business_daily_stat (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  stat_date DATE NOT NULL UNIQUE,
  order_count INT NOT NULL DEFAULT 0,
  paid_order_count INT NOT NULL DEFAULT 0,
  refund_count INT NOT NULL DEFAULT 0,
  gross_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  paid_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  refund_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  product_sales_count INT NOT NULL DEFAULT 0,
  new_member_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Seed data
INSERT INTO tavern_category (category_key, name, sort_no) SELECT 'cocktail', '鸡尾酒', 10 WHERE NOT EXISTS (SELECT 1 FROM tavern_category WHERE category_key = 'cocktail');
INSERT INTO tavern_category (category_key, name, sort_no) SELECT 'beer', '啤酒', 20 WHERE NOT EXISTS (SELECT 1 FROM tavern_category WHERE category_key = 'beer');
INSERT INTO tavern_category (category_key, name, sort_no) SELECT 'whisky', '威士忌', 30 WHERE NOT EXISTS (SELECT 1 FROM tavern_category WHERE category_key = 'whisky');
INSERT INTO tavern_category (category_key, name, sort_no) SELECT 'snack', '小食', 40 WHERE NOT EXISTS (SELECT 1 FROM tavern_category WHERE category_key = 'snack');
INSERT INTO tavern_category (category_key, name, sort_no) SELECT 'soft', '无酒精', 50 WHERE NOT EXISTS (SELECT 1 FROM tavern_category WHERE category_key = 'soft');

INSERT INTO tavern_product (category_key, name, initial, price, stock, tags, alcohol, description, image_url)
SELECT 'cocktail', '内格罗尼', '内', 88.00, 30, '经典,苦甜', '24%', '1919 年诞生于佛罗伦萨。等比三味，苦甜对峙，橙皮点睛。', 'assets/cocktails/negroni.jpg'
WHERE NOT EXISTS (SELECT 1 FROM tavern_product WHERE name = '内格罗尼');
INSERT INTO tavern_product (category_key, name, initial, price, stock, tags, alcohol, description, image_url)
SELECT 'cocktail', '古典', '古', 88.00, 30, '经典,醇厚', '32%', '鸡尾酒的原型。方糖化开，苦精入酒，大块透明冰缓释。', 'assets/cocktails/old-fashioned.jpg'
WHERE NOT EXISTS (SELECT 1 FROM tavern_product WHERE name = '古典');
INSERT INTO tavern_product (category_key, name, initial, price, stock, tags, alcohol, description, image_url)
SELECT 'cocktail', '玛格丽特', '玛', 78.00, 30, '清爽,酸爽', '18%', '盐边托住酸度，龙舌兰的草本与青柠的锋利对撞。', 'assets/cocktails/margarita.jpg'
WHERE NOT EXISTS (SELECT 1 FROM tavern_product WHERE name = '玛格丽特');
INSERT INTO tavern_product (category_key, name, initial, price, stock, tags, alcohol, description, image_url)
SELECT 'cocktail', '浓缩咖啡马天尼', '咖', 82.00, 30, '咖啡,提神', '16%', '现萃浓缩摇出细密泡沫，三颗咖啡豆压住苦香。', 'assets/cocktails/espresso-martini.jpg'
WHERE NOT EXISTS (SELECT 1 FROM tavern_product WHERE name = '浓缩咖啡马天尼');
INSERT INTO tavern_product (category_key, name, initial, price, stock, tags, alcohol, description, image_url)
SELECT 'cocktail', '阿佩罗橙光', '阿', 78.00, 30, '清爽,气泡', '8%', '威尼斯黄昏的颜色。低度数、高气泡，橙香轻盈。', 'assets/cocktails/aperol-spritz.jpg'
WHERE NOT EXISTS (SELECT 1 FROM tavern_product WHERE name = '阿佩罗橙光');
INSERT INTO tavern_product (category_key, name, initial, price, stock, tags, alcohol, description, image_url)
SELECT 'cocktail', '威士忌酸', '威', 82.00, 30, '浓郁,酸甜', '20%', '干摇出丝绒泡沫，酸甜托住波本的焦糖与香草。', 'assets/cocktails/whiskey-sour.jpg'
WHERE NOT EXISTS (SELECT 1 FROM tavern_product WHERE name = '威士忌酸');
INSERT INTO tavern_product (category_key, name, initial, price, stock, tags, alcohol, description, image_url)
SELECT 'cocktail', '莫吉托', '莫', 68.00, 30, '清爽,薄荷', '10%', '薄荷轻捣不碾碎，碎冰与苏打抬起香气。', 'assets/cocktails/mojito.jpg'
WHERE NOT EXISTS (SELECT 1 FROM tavern_product WHERE name = '莫吉托');
INSERT INTO tavern_product (category_key, name, initial, price, stock, tags, alcohol, description, image_url)
SELECT 'cocktail', '曼哈顿', '曼', 88.00, 30, '经典,深邃', '28%', '比马天尼更暖，比古典更利落。樱桃沉在杯底。', 'assets/cocktails/manhattan.jpg'
WHERE NOT EXISTS (SELECT 1 FROM tavern_product WHERE name = '曼哈顿');
INSERT INTO tavern_product (category_key, name, initial, price, stock, tags, alcohol, description, image_url)
SELECT 'beer', '精酿 IPA', '啤', 48.00, 60, '花香,微苦', '6.2%', '西海岸风格，酒花香气明显。', ''
WHERE NOT EXISTS (SELECT 1 FROM tavern_product WHERE name = '精酿 IPA');
INSERT INTO tavern_product (category_key, name, initial, price, stock, tags, alcohol, description, image_url)
SELECT 'whisky', '单一麦芽威士忌', '麦', 118.00, 12, '泥煤,纯饮', '43%', '适合慢饮的单一麦芽，烟熏和坚果尾韵。', ''
WHERE NOT EXISTS (SELECT 1 FROM tavern_product WHERE name = '单一麦芽威士忌');
INSERT INTO tavern_product (category_key, name, initial, price, stock, tags, alcohol, description, image_url)
SELECT 'snack', '烟熏牛肉粒', '食', 52.00, 28, '下酒,热食', '0%', '黑椒和烟熏风味，适合搭配啤酒。', ''
WHERE NOT EXISTS (SELECT 1 FROM tavern_product WHERE name = '烟熏牛肉粒');
INSERT INTO tavern_product (category_key, name, initial, price, stock, tags, alcohol, description, image_url)
SELECT 'soft', '无酒精莫吉托', '饮', 38.00, 40, '薄荷,无酒精', '0%', '薄荷、青柠与苏打水，清爽无酒精。', 'assets/cocktails/mojito.jpg'
WHERE NOT EXISTS (SELECT 1 FROM tavern_product WHERE name = '无酒精莫吉托');

INSERT INTO tavern_table (table_no, name, seats, area, qr_scene)
SELECT 'A01', 'A01 桌', 2, '大厅', 'tableNo=A01' WHERE NOT EXISTS (SELECT 1 FROM tavern_table WHERE table_no = 'A01');
INSERT INTO tavern_table (table_no, name, seats, area, qr_scene)
SELECT 'A02', 'A02 桌', 4, '大厅', 'tableNo=A02' WHERE NOT EXISTS (SELECT 1 FROM tavern_table WHERE table_no = 'A02');
INSERT INTO tavern_table (table_no, name, seats, area, qr_scene)
SELECT 'A03', 'A03 桌', 4, '大厅', 'tableNo=A03' WHERE NOT EXISTS (SELECT 1 FROM tavern_table WHERE table_no = 'A03');
INSERT INTO tavern_table (table_no, name, seats, area, qr_scene)
SELECT 'B01', 'B01 卡座', 6, '卡座区', 'tableNo=B01' WHERE NOT EXISTS (SELECT 1 FROM tavern_table WHERE table_no = 'B01');

CREATE TABLE IF NOT EXISTS tavern_table_session (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  table_id BIGINT NOT NULL,
  session_name VARCHAR(64) NOT NULL DEFAULT '',
  start_time VARCHAR(16) NOT NULL,
  end_time VARCHAR(16) NOT NULL,
  price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  available_seats INT NOT NULL DEFAULT 0,
  status VARCHAR(32) NOT NULL DEFAULT 'open',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tts_table ON tavern_table_session(table_id);

CREATE TABLE IF NOT EXISTS tavern_reservation (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  session_id BIGINT NOT NULL,
  table_id BIGINT NOT NULL,
  seat_no INT NOT NULL DEFAULT 0,
  seat_label VARCHAR(16) NOT NULL DEFAULT '',
  member_id BIGINT DEFAULT NULL,
  nickname VARCHAR(64) NOT NULL DEFAULT '',
  phone VARCHAR(32) NOT NULL DEFAULT '',
  status VARCHAR(32) NOT NULL DEFAULT 'pending',
  ticket_price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  checked_in_at TIMESTAMP DEFAULT NULL,
  ended_at TIMESTAMP DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tr_session ON tavern_reservation(session_id);
CREATE INDEX IF NOT EXISTS idx_tr_member ON tavern_reservation(member_id);
CREATE INDEX IF NOT EXISTS idx_tr_status ON tavern_reservation(status);

INSERT INTO tavern_table_session (table_id, session_name, start_time, end_time, price, available_seats, status)
SELECT t.id, '今晚 · 第一场', '18:00', '21:00', 50.00, 2, 'open' FROM tavern_table t
WHERE t.table_no = 'A01' AND NOT EXISTS (
  SELECT 1 FROM tavern_table_session s WHERE s.table_id = t.id AND s.session_name = '今晚 · 第一场');
INSERT INTO tavern_table_session (table_id, session_name, start_time, end_time, price, available_seats, status)
SELECT t.id, '今晚 · 第二场', '21:30', '00:30', 80.00, 2, 'open' FROM tavern_table t
WHERE t.table_no = 'A01' AND NOT EXISTS (
  SELECT 1 FROM tavern_table_session s WHERE s.table_id = t.id AND s.session_name = '今晚 · 第二场');
INSERT INTO tavern_table_session (table_id, session_name, start_time, end_time, price, available_seats, status)
SELECT t.id, '今晚 · 第一场', '18:00', '21:00', 60.00, 4, 'open' FROM tavern_table t
WHERE t.table_no = 'A02' AND NOT EXISTS (
  SELECT 1 FROM tavern_table_session s WHERE s.table_id = t.id AND s.session_name = '今晚 · 第一场');
INSERT INTO tavern_table_session (table_id, session_name, start_time, end_time, price, available_seats, status)
SELECT t.id, '今晚 · 第二场', '21:30', '00:30', 100.00, 4, 'open' FROM tavern_table t
WHERE t.table_no = 'A02' AND NOT EXISTS (
  SELECT 1 FROM tavern_table_session s WHERE s.table_id = t.id AND s.session_name = '今晚 · 第二场');
INSERT INTO tavern_table_session (table_id, session_name, start_time, end_time, price, available_seats, status)
SELECT t.id, '卡座专场', '20:00', '23:59', 200.00, 6, 'open' FROM tavern_table t
WHERE t.table_no = 'B01' AND NOT EXISTS (
  SELECT 1 FROM tavern_table_session s WHERE s.table_id = t.id AND s.session_name = '卡座专场');

INSERT INTO tavern_admin_user (username, password_hash, display_name, role, readonly_scope)
SELECT 'owner', '{noop}owner123', '老板', 'OWNER', ''
WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_user WHERE username = 'owner');
INSERT INTO tavern_admin_user (username, password_hash, display_name, role, readonly_scope)
SELECT 'shareholder', '{noop}view123', '股东只读', 'SHAREHOLDER', 'dashboard,orders,products,inventory,members'
WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_user WHERE username = 'shareholder');

INSERT INTO tavern_admin_role (role_key, name, description, readonly)
SELECT 'OWNER', '老板', '全部管理权限', 0 WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_role WHERE role_key = 'OWNER');
INSERT INTO tavern_admin_role (role_key, name, description, readonly)
SELECT 'MANAGER', '店长', '门店日常经营管理权限', 0 WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_role WHERE role_key = 'MANAGER');
INSERT INTO tavern_admin_role (role_key, name, description, readonly)
SELECT 'CASHIER', '收银员', '订单收银和退款申请权限', 0 WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_role WHERE role_key = 'CASHIER');
INSERT INTO tavern_admin_role (role_key, name, description, readonly)
SELECT 'BARTENDER', '调酒师', '查看和更新制作订单权限', 0 WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_role WHERE role_key = 'BARTENDER');
INSERT INTO tavern_admin_role (role_key, name, description, readonly)
SELECT 'SHAREHOLDER', '股东只读', '经营数据和订单只读权限', 1 WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_role WHERE role_key = 'SHAREHOLDER');

INSERT INTO tavern_admin_permission (permission_key, name, module, action) SELECT 'dashboard:view', '查看经营看板', 'dashboard', 'view' WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'dashboard:view');
INSERT INTO tavern_admin_permission (permission_key, name, module, action) SELECT 'catalog:manage', '管理商品分类和酒水', 'catalog', 'manage' WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'catalog:manage');
INSERT INTO tavern_admin_permission (permission_key, name, module, action) SELECT 'catalog:view', '查看商品分类和酒水', 'catalog', 'view' WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'catalog:view');
INSERT INTO tavern_admin_permission (permission_key, name, module, action) SELECT 'table:manage', '管理桌台和二维码', 'table', 'manage' WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'table:manage');
INSERT INTO tavern_admin_permission (permission_key, name, module, action) SELECT 'order:manage', '管理订单状态', 'order', 'manage' WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'order:manage');
INSERT INTO tavern_admin_permission (permission_key, name, module, action) SELECT 'order:view', '查看订单', 'order', 'view' WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'order:view');
INSERT INTO tavern_admin_permission (permission_key, name, module, action) SELECT 'payment:view', '查看支付流水', 'payment', 'view' WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'payment:view');
INSERT INTO tavern_admin_permission (permission_key, name, module, action) SELECT 'inventory:manage', '管理库存', 'inventory', 'manage' WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'inventory:manage');
INSERT INTO tavern_admin_permission (permission_key, name, module, action) SELECT 'member:view', '查看会员', 'member', 'view' WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'member:view');
INSERT INTO tavern_admin_permission (permission_key, name, module, action) SELECT 'admin:manage', '管理员和权限管理', 'admin', 'manage' WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'admin:manage');
INSERT INTO tavern_admin_permission (permission_key, name, module, action) SELECT 'report:view', '查看营业报表', 'report', 'view' WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'report:view');

INSERT INTO tavern_admin_role_permission (role_key, permission_key)
SELECT 'OWNER', permission_key FROM tavern_admin_permission
WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_role_permission rp WHERE rp.role_key = 'OWNER' AND rp.permission_key = tavern_admin_permission.permission_key);
INSERT INTO tavern_admin_role_permission (role_key, permission_key)
SELECT 'MANAGER', permission_key FROM tavern_admin_permission WHERE permission_key <> 'admin:manage'
AND NOT EXISTS (SELECT 1 FROM tavern_admin_role_permission rp WHERE rp.role_key = 'MANAGER' AND rp.permission_key = tavern_admin_permission.permission_key);
INSERT INTO tavern_admin_role_permission (role_key, permission_key)
SELECT 'CASHIER', permission_key FROM tavern_admin_permission WHERE permission_key IN ('dashboard:view', 'order:manage', 'order:view', 'payment:view')
AND NOT EXISTS (SELECT 1 FROM tavern_admin_role_permission rp WHERE rp.role_key = 'CASHIER' AND rp.permission_key = tavern_admin_permission.permission_key);
INSERT INTO tavern_admin_role_permission (role_key, permission_key)
SELECT 'BARTENDER', permission_key FROM tavern_admin_permission WHERE permission_key IN ('order:manage', 'order:view')
AND NOT EXISTS (SELECT 1 FROM tavern_admin_role_permission rp WHERE rp.role_key = 'BARTENDER' AND rp.permission_key = tavern_admin_permission.permission_key);
INSERT INTO tavern_admin_role_permission (role_key, permission_key)
SELECT 'SHAREHOLDER', permission_key FROM tavern_admin_permission WHERE permission_key IN ('dashboard:view', 'catalog:view', 'order:view', 'payment:view', 'member:view', 'report:view')
AND NOT EXISTS (SELECT 1 FROM tavern_admin_role_permission rp WHERE rp.role_key = 'SHAREHOLDER' AND rp.permission_key = tavern_admin_permission.permission_key);

-- ===== 桌台时段预定 =====


-- Fill missing catalog images without replacing merchant-uploaded photography.
UPDATE tavern_product SET image_url = 'assets/cocktails/gin-tonic.jpg' WHERE name = '招牌金汤力' AND (image_url IS NULL OR image_url = '');
UPDATE tavern_product SET image_url = 'assets/cocktails/whiskey-sour.jpg' WHERE name = '暮色威士忌酸' AND (image_url IS NULL OR image_url = '');
UPDATE tavern_product SET image_url = 'assets/cocktails/craft-ipa.jpg' WHERE name = '精酿 IPA' AND (image_url IS NULL OR image_url = '');
UPDATE tavern_product SET image_url = 'assets/cocktails/single-malt.jpg' WHERE name = '单一麦芽威士忌' AND (image_url IS NULL OR image_url = '');
UPDATE tavern_product SET image_url = 'assets/cocktails/smoked-beef.jpg' WHERE name = '烟熏牛肉粒' AND (image_url IS NULL OR image_url = '');
UPDATE tavern_product SET image_url = 'assets/cocktails/mojito.jpg' WHERE name = '无酒精莫吉托' AND (image_url IS NULL OR image_url = '');

-- Idempotency receipts: same member + request key always resolves to one committed order.
CREATE TABLE IF NOT EXISTS tavern_order_request (
  member_id BIGINT NOT NULL,
  request_key VARCHAR(80) NOT NULL,
  request_hash VARCHAR(64) NOT NULL,
  order_id VARCHAR(40) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (member_id, request_key)
);
