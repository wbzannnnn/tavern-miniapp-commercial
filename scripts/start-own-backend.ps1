$ErrorActionPreference = 'Stop'
if (!(Get-Command mvn -ErrorAction SilentlyContinue)) {
  throw 'Install Maven and add its bin directory to PATH.'
}
Push-Location -LiteralPath (Join-Path $PSScriptRoot '..\server')
try {
  mvn spring-boot:run
  if ($LASTEXITCODE -ne 0) { throw "Maven failed with exit code $LASTEXITCODE" }
} finally {
  Pop-Location
}
