# 暮色酒馆微信小程序

从仓库根目录执行以下 PowerShell 命令。首次导入时仅复制一次配置模板。

```powershell
Set-Location apps/miniprogram
if (!(Test-Path -LiteralPath project.config.json)) {
  Copy-Item -LiteralPath project.config.example.json -Destination project.config.json
}
```

在微信开发者工具中导入 `apps/miniprogram`。游客 AppID 用于界面预览，登录与支付需换用实际 AppID。也可导入仓库根目录，此时请改用根目录的同名模板，其中已指定小程序目录。

[接口配置](config/env.js)默认连接本机 `http://127.0.0.1:48181/api`。模拟器可使用本机地址，真机需改为设备可访问的服务地址。将 `useBackend` 设为 `false` 可离线浏览酒单。

下单、预约和查询个人记录需登录。服务端微信配置及启动命令见[项目说明](../../README.md)。
