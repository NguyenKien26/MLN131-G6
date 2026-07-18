$ErrorActionPreference = "Stop"
$Host.UI.RawUI.WindowTitle = "MLN131 - Chạy server phòng thi"
Set-Location $PSScriptRoot

Write-Host ""
Write-Host "================================================" -ForegroundColor Yellow
Write-Host "  MLN131 - HỘ CHIẾU ĐẠI ĐOÀN KẾT" -ForegroundColor Yellow
Write-Host "  Chạy server đồng bộ nút BẮT ĐẦU cho các nhóm" -ForegroundColor Yellow
Write-Host "================================================" -ForegroundColor Yellow
Write-Host ""

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host "[LỖI] Máy chưa cài Node.js." -ForegroundColor Red
  Write-Host "Tải Node.js LTS tại: https://nodejs.org/"
  Read-Host "Nhấn Enter để thoát"
  exit 1
}

if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  Write-Host "[LỖI] Không tìm thấy npm. Hãy cài lại Node.js bản LTS." -ForegroundColor Red
  Read-Host "Nhấn Enter để thoát"
  exit 1
}

# Bảo đảm npm dùng registry công khai thay vì địa chỉ registry nội bộ của môi trường đóng gói.
Set-Content -Path ".npmrc" -Value "registry=https://registry.npmjs.org/`nfund=false`naudit=false`n" -Encoding Ascii
$lockPath = Join-Path $PSScriptRoot "package-lock.json"
if (Test-Path $lockPath) {
  $lockText = Get-Content $lockPath -Raw
  $internalPrefix = "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/"
  if ($lockText.Contains($internalPrefix)) {
    $lockText = $lockText.Replace($internalPrefix, "https://registry.npmjs.org/")
    Set-Content -Path $lockPath -Value $lockText -Encoding UTF8
  }
}

Write-Host "[1/3] Kiểm tra thư viện..." -ForegroundColor Cyan
$depsReady = (Test-Path "node_modules\express\package.json") -and (Test-Path "node_modules\socket.io\package.json")
if (-not $depsReady) {
  Write-Host "Thư viện chưa đầy đủ, đang cài từ registry.npmjs.org..." -ForegroundColor DarkYellow
  if (Test-Path "node_modules") {
    try {
      Remove-Item "node_modules" -Recurse -Force
    } catch {
      Write-Host "[LỖI] Không xóa được node_modules vì đang bị chương trình khác sử dụng." -ForegroundColor Red
      Write-Host "Hãy đóng VS Code/terminal/server Node khác, rồi chạy lại file này." -ForegroundColor Yellow
      Read-Host "Nhấn Enter để thoát"
      exit 1
    }
  }
  npm install --no-audit --no-fund
  if ($LASTEXITCODE -ne 0) {
    Write-Host "[LỖI] npm install thất bại." -ForegroundColor Red
    Write-Host "Kiểm tra Internet, tường lửa/proxy hoặc thử chạy bằng quyền Administrator." -ForegroundColor Yellow
    Read-Host "Nhấn Enter để thoát"
    exit 1
  }
} else {
  Write-Host "Đã có đầy đủ express và socket.io." -ForegroundColor Green
}

Write-Host ""
Write-Host "[2/3] Link cho admin và các nhóm:" -ForegroundColor Cyan
Write-Host ""
Write-Host "Admin mở trang điều khiển / xếp hạng:" -ForegroundColor White
Write-Host "  http://localhost:3000/ranking.html" -ForegroundColor Green
Write-Host ""
Write-Host "Link cho các nhóm trong cùng Wi-Fi / LAN:" -ForegroundColor White
try {
  $ips = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction Stop |
    Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*" -and $_.PrefixOrigin -ne "WellKnown" } |
    Select-Object -ExpandProperty IPAddress
} catch {
  $ips = @()
}
if (-not $ips -or $ips.Count -eq 0) {
  $ips = ipconfig | Select-String "IPv4" | ForEach-Object { ($_ -split ":")[-1].Trim() }
}
foreach ($ip in $ips) {
  Write-Host "  http://$ip`:3000/game.html" -ForegroundColor Green
}

Write-Host ""
Write-Host "[3/3] Đang khởi động server..." -ForegroundColor Cyan
Write-Host "KHÔNG tắt cửa sổ này khi các nhóm đang chơi." -ForegroundColor Yellow
Write-Host ""
Start-Process "http://localhost:3000/ranking.html"
npm start

Write-Host ""
Write-Host "Server đã dừng." -ForegroundColor Yellow
Read-Host "Nhấn Enter để thoát"
