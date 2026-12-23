CREATE TABLE IF NOT EXISTS tavern_category (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  category_key VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(64) NOT NULL,
  sort_no INT NOT NULL DEFAULT 0,
  enabled TINYINT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tavern_product (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  category_key VARCHAR(64) NOT NULL,
  sku VARCHAR(64) NOT NULL DEFAULT '',
  name VARCHAR(128) NOT NULL,
  initial VARCHAR(8) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  original_price DECIMAL(10, 2) DEFAULT NULL,
  unit VARCHAR(32) NOT NULL DEFAULT '杯',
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
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_tavern_product_category (category_key),
  INDEX idx_tavern_product_enabled_sort (enabled, sort_no, id),
  INDEX idx_tavern_product_stock (stock)
);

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
  opened_at DATETIME DEFAULT NULL,
  duration_minutes INT NOT NULL DEFAULT 120,
  timer_status VARCHAR(32) NOT NULL DEFAULT 'idle',
  enabled TINYINT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_tavern_table_status (status),
  INDEX idx_tavern_table_enabled (enabled)
);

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
  paid_at DATETIME DEFAULT NULL,
  cancelled_at DATETIME DEFAULT NULL,
  completed_at DATETIME DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_tavern_order_no (order_no),
  INDEX idx_tavern_order_created_at (created_at),
  INDEX idx_tavern_order_status (status),
  INDEX idx_tavern_order_payment_status (payment_status),
  INDEX idx_tavern_order_member_id (member_id),
  INDEX idx_tavern_order_openid (openid),
  INDEX idx_tavern_order_table_no (table_no)
);

CREATE TABLE IF NOT EXISTS tavern_order_item (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  order_id VARCHAR(40) NOT NULL,
  product_id BIGINT NOT NULL,
  name VARCHAR(128) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  quantity INT NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_tavern_order_item_order_id (order_id),
  INDEX idx_tavern_order_item_product_id (product_id)
);

CREATE TABLE IF NOT EXISTS tavern_member (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  openid VARCHAR(128) DEFAULT NULL UNIQUE,
  unionid VARCHAR(128) DEFAULT NULL,
  nickname VARCHAR(128) NOT NULL DEFAULT '',
  avatar_url VARCHAR(512) NOT NULL DEFAULT '',
  phone VARCHAR(32) NOT NULL DEFAULT '',
  session_key VARCHAR(64) NOT NULL DEFAULT '',
  points INT NOT NULL DEFAULT 0,
  last_login_at DATETIME DEFAULT NULL,
  enabled TINYINT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_tavern_member_phone (phone),
  INDEX idx_tavern_member_unionid (unionid)
);

CREATE TABLE IF NOT EXISTS tavern_admin_user (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(64) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(64) NOT NULL,
  role VARCHAR(32) NOT NULL,
  phone VARCHAR(32) NOT NULL DEFAULT '',
  readonly_scope VARCHAR(255) NOT NULL DEFAULT '',
  enabled TINYINT NOT NULL DEFAULT 1,
  last_login_at DATETIME DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_tavern_admin_user_role (role),
  INDEX idx_tavern_admin_user_enabled (enabled)
);

CREATE TABLE IF NOT EXISTS tavern_order_status_log (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  order_id VARCHAR(40) NOT NULL,
  from_status VARCHAR(32) DEFAULT NULL,
  to_status VARCHAR(32) NOT NULL,
  operator_type VARCHAR(32) NOT NULL DEFAULT 'system',
  operator_id BIGINT DEFAULT NULL,
  operator_name VARCHAR(64) NOT NULL DEFAULT '',
  remark VARCHAR(512) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_tavern_order_status_log_order_id (order_id),
  INDEX idx_tavern_order_status_log_created_at (created_at)
);

CREATE TABLE IF NOT EXISTS tavern_payment (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  order_id VARCHAR(40) NOT NULL,
  out_trade_no VARCHAR(64) NOT NULL UNIQUE,
  transaction_id VARCHAR(128) NOT NULL DEFAULT '',
  channel VARCHAR(32) NOT NULL DEFAULT 'wechat',
  amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'pending',
  payer_openid VARCHAR(128) NOT NULL DEFAULT '',
  notify_raw TEXT,
  paid_at DATETIME DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_tavern_payment_order_id (order_id),
  INDEX idx_tavern_payment_status (status),
  INDEX idx_tavern_payment_transaction_id (transaction_id)
);

CREATE TABLE IF NOT EXISTS tavern_refund (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  payment_id BIGINT NOT NULL,
  order_id VARCHAR(40) NOT NULL,
  out_refund_no VARCHAR(64) NOT NULL UNIQUE,
  refund_id VARCHAR(128) NOT NULL DEFAULT '',
  amount DECIMAL(10, 2) NOT NULL,
  reason VARCHAR(255) NOT NULL DEFAULT '',
  status VARCHAR(32) NOT NULL DEFAULT 'pending',
  notify_raw TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_tavern_refund_payment_id (payment_id),
  INDEX idx_tavern_refund_order_id (order_id),
  INDEX idx_tavern_refund_status (status)
);

CREATE TABLE IF NOT EXISTS tavern_admin_role (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  role_key VARCHAR(32) NOT NULL UNIQUE,
  name VARCHAR(64) NOT NULL,
  description VARCHAR(255) NOT NULL DEFAULT '',
  readonly TINYINT NOT NULL DEFAULT 0,
  enabled TINYINT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tavern_admin_permission (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  permission_key VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(64) NOT NULL,
  module VARCHAR(64) NOT NULL,
  action VARCHAR(32) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_tavern_admin_permission_module (module)
);

CREATE TABLE IF NOT EXISTS tavern_admin_role_permission (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  role_key VARCHAR(32) NOT NULL,
  permission_key VARCHAR(64) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_tavern_role_permission (role_key, permission_key),
  INDEX idx_tavern_role_permission_role (role_key)
);

CREATE TABLE IF NOT EXISTS tavern_admin_login_log (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  admin_user_id BIGINT DEFAULT NULL,
  username VARCHAR(64) NOT NULL DEFAULT '',
  ip VARCHAR(64) NOT NULL DEFAULT '',
  user_agent VARCHAR(512) NOT NULL DEFAULT '',
  success TINYINT NOT NULL DEFAULT 0,
  message VARCHAR(255) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_tavern_admin_login_log_user (admin_user_id),
  INDEX idx_tavern_admin_login_log_created_at (created_at)
);

CREATE TABLE IF NOT EXISTS tavern_member_login_log (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  member_id BIGINT DEFAULT NULL,
  openid VARCHAR(128) NOT NULL DEFAULT '',
  ip VARCHAR(64) NOT NULL DEFAULT '',
  user_agent VARCHAR(512) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_tavern_member_login_log_member (member_id),
  INDEX idx_tavern_member_login_log_openid (openid),
  INDEX idx_tavern_member_login_log_created_at (created_at)
);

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
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_tavern_inventory_log_product (product_id),
  INDEX idx_tavern_inventory_log_order (related_order_id),
  INDEX idx_tavern_inventory_log_created_at (created_at)
);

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
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tavern_table_session (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  table_id BIGINT NOT NULL,
  session_name VARCHAR(64) NOT NULL DEFAULT '',
  start_time VARCHAR(16) NOT NULL,
  end_time VARCHAR(16) NOT NULL,
  price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  available_seats INT NOT NULL DEFAULT 0,
  status VARCHAR(32) NOT NULL DEFAULT 'open',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_tts_table (table_id)
);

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
  checked_in_at DATETIME DEFAULT NULL,
  ended_at DATETIME DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_tr_session (session_id),
  INDEX idx_tr_member (member_id),
  INDEX idx_tr_status (status)
);

-- Idempotency receipts: same member + request key always resolves to one committed order.
CREATE TABLE IF NOT EXISTS tavern_order_request (
  member_id BIGINT NOT NULL,
  request_key VARCHAR(80) NOT NULL,
  request_hash VARCHAR(64) NOT NULL,
  order_id VARCHAR(40) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (member_id, request_key)
);
