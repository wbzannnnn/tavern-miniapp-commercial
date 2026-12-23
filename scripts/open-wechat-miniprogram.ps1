param([string]$CliPath = $env:WECHAT_DEVTOOLS_CLI)
$ProjectPath = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..\apps\miniprogram')).Path
$wx = [string]([char]0x5fae) + [string]([char]0x4fe1)
$dev = [string]([char]0x5f00) + [string]([char]0x53d1) + [string]([char]0x8005)
$tool = [string]([char]0x5de5) + [string]([char]0x5177)
if (!$CliPath) {
  $CliPath = "D:\$wx$dev$tool\$wx" + "web" + "$dev$tool\cli.bat"
}

if (!(Test-Path $ProjectPath)) {
  throw "小程序项目不存在：$ProjectPath"
}

if (!(Test-Path $CliPath)) {
  throw "WeChat DevTools CLI not found: $CliPath"
}

Start-Process -FilePath $CliPath -ArgumentList @("open", "--project", ('"' + $ProjectPath + '"'), "--lang", "zh") -WindowStyle Hidden
Write-Host "Requested WeChat DevTools to open native miniprogram: $ProjectPath"
