# Tavern API

在本目录执行 `mvn spring-boot:run`。Java 版本为 17，默认端口为 48181。首次启动时，服务使用 [H2 初始化脚本](src/main/resources/db/h2-schema.sql) 创建演示数据。

| 路径 | 用途 |
| --- | --- |
| `GET /api/health` | 服务健康检查 |
| `/api/app` | 小程序和顾客端接口 |
| `/api/admin` | 商家管理接口 |

创建订单需提供会员身份和 `Idempotency-Key` 请求头。编号由 16 到 80 位字母、数字、下划线或短横线组成。同一会员重试相同内容时请复用原编号，新订单使用新编号。

运行 `mvn test` 验证订单持久化、库存回滚、重复请求和访问控制。环境变量见[根目录说明](../README.md)。
