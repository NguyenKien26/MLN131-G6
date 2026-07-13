@echo off
chcp 65001 >nul
title MLN131 - Chạy server phòng thi
cd /d "%~dp0"

echo.
echo ================================================
echo   MLN131 - HO CHIEU DAI DOAN KET
echo   Chay server dong bo nut BAT DAU cho cac nhom
echo ================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [LOI] May chua cai Node.js.
  echo Hay tai va cai Node.js LTS tai: https://nodejs.org/
  echo Sau khi cai xong, mo lai file nay.
  echo.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo [LOI] Khong tim thay npm. Hay cai lai Node.js ban LTS.
  echo.
  pause
  exit /b 1
)

echo [1/3] Kiem tra thu vien...
if not exist "node_modules" (
  echo Chua co node_modules, dang cai thu vien lan dau...
  call npm install
  if errorlevel 1 (
    echo.
    echo [LOI] npm install that bai. Kiem tra Internet hoac Node.js.
    pause
    exit /b 1
  )
) else (
  echo Da co node_modules, bo qua npm install.
)

echo.
echo [2/3] Link cho admin va cac nhom:
echo.
echo Admin mo trang dieu khien / xep hang:
echo   http://localhost:3000/ranking.html
echo.
echo Link cho cac nhom trong cung Wi-Fi / LAN:
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ips = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' -and $_.PrefixOrigin -ne 'WellKnown' } | Select-Object -ExpandProperty IPAddress; if(!$ips){$ips = (ipconfig | Select-String 'IPv4' | ForEach-Object { ($_ -split ':')[-1].Trim() })}; foreach($ip in $ips){ Write-Host ('  http://' + $ip + ':3000/game.html') }"
echo.
echo [3/3] Dang khoi dong server...
echo KHONG tat cua so nay khi cac nhom dang choi.
echo.
start "" "http://localhost:3000/ranking.html"
call npm start

echo.
echo Server da dung.
pause
