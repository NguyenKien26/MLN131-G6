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
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo [LOI] Khong tim thay npm. Hay cai lai Node.js ban LTS.
  pause
  exit /b 1
)

> .npmrc echo registry=https://registry.npmjs.org/
>> .npmrc echo fund=false
>> .npmrc echo audit=false
powershell -NoProfile -ExecutionPolicy Bypass -Command "$p='package-lock.json'; if(Test-Path $p){$s=Get-Content $p -Raw; $s=$s.Replace('https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/','https://registry.npmjs.org/'); Set-Content $p $s -Encoding UTF8}"

echo [1/3] Kiem tra thu vien...
if exist "node_modules\express\package.json" if exist "node_modules\socket.io\package.json" goto deps_ok

echo Thu vien chua day du, dang cai tu registry.npmjs.org...
if exist node_modules rmdir /s /q node_modules
if exist node_modules (
  echo [LOI] Khong xoa duoc node_modules vi dang bi chuong trinh khac su dung.
  echo Hay dong VS Code, terminal hoac server Node khac roi chay lai.
  pause
  exit /b 1
)
call npm install --no-audit --no-fund
if errorlevel 1 (
  echo.
  echo [LOI] npm install that bai.
  echo Kiem tra Internet, tuong lua/proxy hoac thu chay bang quyen Administrator.
  pause
  exit /b 1
)

goto deps_done

:deps_ok
echo Da co day du express va socket.io.

:deps_done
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
