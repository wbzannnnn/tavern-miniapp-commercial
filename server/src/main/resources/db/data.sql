INSERT INTO tavern_category (category_key, name, sort_no)
SELECT 'cocktail', '鸡尾酒', 10 WHERE NOT EXISTS (SELECT 1 FROM tavern_category WHERE category_key = 'cocktail');
INSERT INTO tavern_category (category_key, name, sort_no)
SELECT 'beer', '啤酒', 20 WHERE NOT EXISTS (SELECT 1 FROM tavern_category WHERE category_key = 'beer');
INSERT INTO tavern_category (category_key, name, sort_no)
SELECT 'whisky', '威士忌', 30 WHERE NOT EXISTS (SELECT 1 FROM tavern_category WHERE category_key = 'whisky');
INSERT INTO tavern_category (category_key, name, sort_no)
SELECT 'snack', '小食', 40 WHERE NOT EXISTS (SELECT 1 FROM tavern_category WHERE category_key = 'snack');
INSERT INTO tavern_category (category_key, name, sort_no)
SELECT 'soft', '无酒精', 50 WHERE NOT EXISTS (SELECT 1 FROM tavern_category WHERE category_key = 'soft');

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
SELECT 'OWNER', '老板', '全部管理权限', 0
WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_role WHERE role_key = 'OWNER');
INSERT INTO tavern_admin_role (role_key, name, description, readonly)
SELECT 'MANAGER', '店长', '门店日常经营管理权限', 0
WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_role WHERE role_key = 'MANAGER');
INSERT INTO tavern_admin_role (role_key, name, description, readonly)
SELECT 'CASHIER', '收银员', '订单收银和退款申请权限', 0
WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_role WHERE role_key = 'CASHIER');
INSERT INTO tavern_admin_role (role_key, name, description, readonly)
SELECT 'BARTENDER', '调酒师', '查看和更新制作订单权限', 0
WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_role WHERE role_key = 'BARTENDER');
INSERT INTO tavern_admin_role (role_key, name, description, readonly)
SELECT 'SHAREHOLDER', '股东只读', '经营数据和订单只读权限', 1
WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_role WHERE role_key = 'SHAREHOLDER');

INSERT INTO tavern_admin_permission (permission_key, name, module, action)
SELECT 'dashboard:view', '查看经营看板', 'dashboard', 'view'
WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'dashboard:view');
INSERT INTO tavern_admin_permission (permission_key, name, module, action)
SELECT 'catalog:manage', '管理商品分类和酒水', 'catalog', 'manage'
WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'catalog:manage');
INSERT INTO tavern_admin_permission (permission_key, name, module, action)
SELECT 'catalog:view', '查看商品分类和酒水', 'catalog', 'view'
WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'catalog:view');
INSERT INTO tavern_admin_permission (permission_key, name, module, action)
SELECT 'table:manage', '管理桌台和二维码', 'table', 'manage'
WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'table:manage');
INSERT INTO tavern_admin_permission (permission_key, name, module, action)
SELECT 'order:manage', '管理订单状态', 'order', 'manage'
WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'order:manage');
INSERT INTO tavern_admin_permission (permission_key, name, module, action)
SELECT 'order:view', '查看订单', 'order', 'view'
WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'order:view');
INSERT INTO tavern_admin_permission (permission_key, name, module, action)
SELECT 'payment:view', '查看支付流水', 'payment', 'view'
WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'payment:view');
INSERT INTO tavern_admin_permission (permission_key, name, module, action)
SELECT 'inventory:manage', '管理库存', 'inventory', 'manage'
WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'inventory:manage');
INSERT INTO tavern_admin_permission (permission_key, name, module, action)
SELECT 'member:view', '查看会员', 'member', 'view'
WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'member:view');
INSERT INTO tavern_admin_permission (permission_key, name, module, action)
SELECT 'admin:manage', '管理员和权限管理', 'admin', 'manage'
WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'admin:manage');
INSERT INTO tavern_admin_permission (permission_key, name, module, action)
SELECT 'report:view', '查看营业报表', 'report', 'view'
WHERE NOT EXISTS (SELECT 1 FROM tavern_admin_permission WHERE permission_key = 'report:view');

INSERT INTO tavern_admin_role_permission (role_key, permission_key)
SELECT 'OWNER', permission_key FROM tavern_admin_permission
WHERE NOT EXISTS (
  SELECT 1 FROM tavern_admin_role_permission rp
  WHERE rp.role_key = 'OWNER' AND rp.permission_key = tavern_admin_permission.permission_key
);
INSERT INTO tavern_admin_role_permission (role_key, permission_key)
SELECT 'MANAGER', permission_key FROM tavern_admin_permission
WHERE permission_key <> 'admin:manage'
  AND NOT EXISTS (
    SELECT 1 FROM tavern_admin_role_permission rp
    WHERE rp.role_key = 'MANAGER' AND rp.permission_key = tavern_admin_permission.permission_key
  );
INSERT INTO tavern_admin_role_permission (role_key, permission_key)
SELECT 'CASHIER', permission_key FROM tavern_admin_permission
WHERE permission_key IN ('dashboard:view', 'order:manage', 'order:view', 'payment:view')
  AND NOT EXISTS (
    SELECT 1 FROM tavern_admin_role_permission rp
    WHERE rp.role_key = 'CASHIER' AND rp.permission_key = tavern_admin_permission.permission_key
  );
INSERT INTO tavern_admin_role_permission (role_key, permission_key)
SELECT 'BARTENDER', permission_key FROM tavern_admin_permission
WHERE permission_key IN ('order:manage', 'order:view')
  AND NOT EXISTS (
    SELECT 1 FROM tavern_admin_role_permission rp
    WHERE rp.role_key = 'BARTENDER' AND rp.permission_key = tavern_admin_permission.permission_key
  );
INSERT INTO tavern_admin_role_permission (role_key, permission_key)
SELECT 'SHAREHOLDER', permission_key FROM tavern_admin_permission
WHERE permission_key IN ('dashboard:view', 'catalog:view', 'order:view', 'payment:view', 'member:view', 'report:view')
  AND NOT EXISTS (
    SELECT 1 FROM tavern_admin_role_permission rp
    WHERE rp.role_key = 'SHAREHOLDER' AND rp.permission_key = tavern_admin_permission.permission_key
  );
