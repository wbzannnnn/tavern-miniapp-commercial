# 后端数据查看

按[项目说明](../README.md)启动服务并登录[商家后台](http://127.0.0.1:48180/admin/)。演示模式显示示例数据，连接后端需要实际登录。股东账号只读。

后端默认从 `server/` 启动，在 `server/data/tavern.mv.db` 保存 H2 数据。重新克隆代码会生成新的演示数据库。请勿将真实订单或用户资料提交到 Git。

| 功能 | 主要数据表 |
| --- | --- |
| 订单和状态 | `tavern_order`、`tavern_order_item`、`tavern_order_status_log` |
| 下单重试 | `tavern_order_request` |
| 商品与会员 | `tavern_product`、`tavern_member` |
| 桌台、场次和预约 | `tavern_table`、`tavern_table_session`、`tavern_reservation` |

小程序登录后才能创建订单或查询自己的预约记录。匿名顾客可查看酒单与座位可用状态。
