$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = 4177
$python = "C:\Users\CHINA\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"

if (-not (Test-Path $python)) {
  $python = "python"
}

$existing = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $existing) {
  Start-Process -FilePath $python -ArgumentList "-m http.server $port --bind 127.0.0.1" -WorkingDirectory $root -WindowStyle Hidden
  Start-Sleep -Milliseconds 800
}

Start-Process "http://127.0.0.1:$port/index.html"
