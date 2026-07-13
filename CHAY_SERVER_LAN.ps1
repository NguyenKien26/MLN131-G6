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

Write-Host "[1/3] Kiểm tra thư viện..." -ForegroundColor Cyan
if (-not (Test-Path "node_modules")) {
  Write-Host "Chưa có node_modules, đang cài thư viện lần đầu..." -ForegroundColor DarkYellow
  npm install
  if ($LASTEXITCODE -ne 0) {
    Write-Host "[LỖI] npm install thất bại. Kiểm tra Internet hoặc Node.js." -ForegroundColor Red
    Read-Host "Nhấn Enter để thoát"
    exit 1
  }
} else {
  Write-Host "Đã có node_modules, bỏ qua npm install." -ForegroundColor Green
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
