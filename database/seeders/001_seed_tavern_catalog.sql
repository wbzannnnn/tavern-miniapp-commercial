INSERT INTO tavern_category (category_key, name, sort_no) VALUES
('cocktail', '鸡尾酒', 10),
('beer', '啤酒', 20),
('whisky', '威士忌', 30),
('snack', '小食', 40),
('soft', '无酒精', 50);

INSERT INTO tavern_product (category_key, name, initial, price, stock, tags, alcohol, description) VALUES
('cocktail', '招牌金汤力', '金', 68.00, 36, '清爽,人气', '12%', '金酒、汤力水与青柠调和，适合第一杯开场。'),
('cocktail', '暮色威士忌酸', '威', 78.00, 18, '酸甜,经典', '18%', '波本威士忌、柠檬汁和糖浆，口感平衡。'),
('beer', '精酿 IPA', '啤', 48.00, 60, '花香,微苦', '6.2%', '西海岸风格，酒花香气明显。'),
('whisky', '单一麦芽威士忌', '麦', 118.00, 12, '泥煤,纯饮', '43%', '适合慢饮的单一麦芽，烟熏和坚果尾韵。'),
('snack', '烟熏牛肉粒', '食', 52.00, 28, '下酒,热食', '0%', '黑椒和烟熏风味，适合搭配啤酒。'),
('soft', '无酒精莫吉托', '饮', 38.00, 40, '薄荷,无酒精', '0%', '薄荷、青柠与苏打水，清爽无酒精。');
