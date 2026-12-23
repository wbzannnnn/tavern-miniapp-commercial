# 暮色酒馆 · 点单与预约

微信小程序提供酒单、会员下单和桌台预约。商家通过 Web 后台管理商品、库存与订单。顾客 Web 页面用于浏览酒单和预览界面。

## 本地运行

准备 JDK 17、Maven 3.8+ 和 Node.js 18+。首次运行 Maven 需要下载依赖。前端可直接预览，无需安装 npm 依赖。

**启动后端**　在仓库根目录执行以下命令。

```sh
cd server
mvn spring-boot:run
```

Windows 也可从根目录运行 `./scripts/start-own-backend.ps1`。打开[健康检查](http://127.0.0.1:48181/api/health)查看状态。首次启动会用 [H2 脚本](server/src/main/resources/db/h2-schema.sql) 创建本地演示数据库，默认无需安装 MySQL 或 Redis。

**启动预览**　在仓库根目录另开一个终端执行以下命令。

```sh
node scripts/preview.cjs
```

| 入口 | 用途 |
| --- | --- |
| [顾客页面](http://127.0.0.1:48180/) | 浏览酒单，离线时仅显示预览商品 |
| [商家后台](http://127.0.0.1:48180/admin/) | 使用登录页提示的本地演示账号查看数据 |
| [微信小程序](apps/miniprogram/README.md) | 复制配置模板，导入微信开发者工具 |

Web 顾客页未接入会员登录。下单、预约及个人记录查询需要小程序会员身份。演示账号和 H2 数据库仅供本机开发，切勿直接暴露到公网。

## 环境与数据

- [服务端配置](server/src/main/resources/application.yml)默认每次启动生成临时签名密钥，重启后需重新登录。需要持久会话时，请用环境变量 `JWT_SECRET` 提供至少 32 字节的高强度随机值。
- 微信登录需要设置 `WX_APP_ID` 和 `WX_APP_SECRET`。支付还需要 `WX_PAY_MCH_ID`、`WX_PAY_SERIAL_NO`、`WX_PAY_API_V3_KEY`、`WX_PAY_PRIVATE_KEY_PATH` 和 `WX_PAY_NOTIFY_URL`。凭据与证书只保存在本地或部署环境。
- [本地数据](docs/backend-data-guide.md)、用户上传文件和微信开发者工具私有配置均不随代码分发。[数据库目录](database/) 另含迁移和种子脚本。
- [yshop-drink](docs/mature-source-integration.md) 是可选的第三方参考工程。以上服务与客户端均可独立运行。

## 验证

在仓库根目录执行以下命令。后端测试使用内存数据库，前端脚本模拟网络响应，不会向门店提交真实订单。

```sh
mvn -f server/pom.xml test
node scripts/verify-web-api.cjs
node scripts/verify-miniapp.cjs
node scripts/verify-phase-one.cjs
node scripts/verify-order-retry.cjs
```

测试覆盖订单持久化、库存回滚、重复请求、会员数据隔离、只读账号和离线提交。微信登录、支付回调和真机体验仍需实际账号与设备验收。
