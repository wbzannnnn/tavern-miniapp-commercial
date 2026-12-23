# 酒饮与小食配图 / 热门鸡尾酒选品

已补齐现有 14 个商品的图片。新生成 4 张：金汤力、精酿 IPA、单一麦芽威士忌、烟熏牛肉粒。暮色威士忌酸复用威士忌酸，无酒精莫吉托复用莫吉托。商品名称、售价、库存未改变。

新增图片为 AI 生成的商品示意图，非门店实拍。以现有 negroni.jpg 为风格参考：黑色石质吧台、琥珀散景、暖侧光、主体近景。Web JPG 640×960，小程序 JPG 400×600。原始素材保留在 Codex generated_images。

## 推荐扩充的三款
来源：[Drinks International 2026 世界优秀酒吧经典鸡尾酒畅销榜](https://drinksint.com/the-bestselling-classic-cocktails-at-the-worlds-best-bars-2026/)，发布于 2026-04-28，查询于 2026-09-23。该榜单反映受访酒吧，不代表所有地区或中国本地销量。

| 酒款 | 榜单排名 | 风味与选品理由 | 配图 |
|---|---|---|---|
| 干马天尼 Dry Martini | 4 | 金酒与干味美思，干爽、酒体直接；补足烈酒主导款 | dry-martini.jpg |
| 黛绮莉 Daiquiri | 6 | 白朗姆、青柠与糖；补足简洁酸爽的朗姆款 | daiquiri.jpg |
| 帕洛玛 Paloma | 8 | 龙舌兰、西柚与青柠，清爽气泡；补足西柚高球款 | paloma.jpg |

三款图片已备妥，但尚未创建可销售商品或设定价格库存。可先用 cocktail-selection.html 查看。图片统一使用 assets/cocktails/；小程序使用 apps/miniprogram/assets/cocktails/。

## 数据接入
已通过商家商品接口更新 6 条缺图记录；新增 database/fill-catalog-images.sql，并写入 H2 初始化脚本，仅填充空图片字段，不覆盖后续商家上传的图片。Web 和小程序离线图片映射同步更新。
