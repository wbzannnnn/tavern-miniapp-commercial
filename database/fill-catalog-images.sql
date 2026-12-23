
-- Fill missing catalog images without replacing merchant-uploaded photography.
UPDATE tavern_product SET image_url = 'assets/cocktails/gin-tonic.jpg' WHERE name = '招牌金汤力' AND (image_url IS NULL OR image_url = '');
UPDATE tavern_product SET image_url = 'assets/cocktails/whiskey-sour.jpg' WHERE name = '暮色威士忌酸' AND (image_url IS NULL OR image_url = '');
UPDATE tavern_product SET image_url = 'assets/cocktails/craft-ipa.jpg' WHERE name = '精酿 IPA' AND (image_url IS NULL OR image_url = '');
UPDATE tavern_product SET image_url = 'assets/cocktails/single-malt.jpg' WHERE name = '单一麦芽威士忌' AND (image_url IS NULL OR image_url = '');
UPDATE tavern_product SET image_url = 'assets/cocktails/smoked-beef.jpg' WHERE name = '烟熏牛肉粒' AND (image_url IS NULL OR image_url = '');
UPDATE tavern_product SET image_url = 'assets/cocktails/mojito.jpg' WHERE name = '无酒精莫吉托' AND (image_url IS NULL OR image_url = '');
