# 第三方参考工程

当前酒馆小程序、商家后台和 Java API 均可独立运行。开发时参考的 [yshop-drink](https://github.com/guchengwuyue/yshop-drink) 作为独立工程管理。

如需查看当时的上游源码，可在本项目根目录执行以下命令。若已有同名目录，请另选空目录，以免影响本地配置。

```sh
git clone https://github.com/guchengwuyue/yshop-drink.git third_party/yshop-drink
git -C third_party/yshop-drink checkout --detach bf1c7bf8a48f0ec3e8cf71f15cfd5fd3756f7c56
```

| 参考目录 | 内容 |
| --- | --- |
| `yshop-drink-uniapp-vue3` | uni-app 移动端 |
| `yshop-drink-vue3` | Vue 3 管理后台 |
| `yshop-drink-boot3` | Spring Boot 服务和 SQL 脚本 |

以上步骤恢复上游版本。本机的数据库连接、环境文件和开发机改动均不随仓库上传。使用参考代码前请阅读该版本的 README 和 LICENSE。
