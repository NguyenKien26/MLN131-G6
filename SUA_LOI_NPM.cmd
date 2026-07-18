@echo off
chcp 65001 >nul
title MLN131 - Sua loi npm
cd /d "%~dp0"

echo Dang sua registry va cai lai thu vien...
> .npmrc echo registry=https://registry.npmjs.org/
>> .npmrc echo fund=false
>> .npmrc echo audit=false
powershell -NoProfile -ExecutionPolicy Bypass -Command "$p='package-lock.json'; if(Test-Path $p){$s=Get-Content $p -Raw; $s=$s.Replace('https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/','https://registry.npmjs.org/'); Set-Content $p $s -Encoding UTF8}"
if exist node_modules rmdir /s /q node_modules
if exist node_modules (
  echo [LOI] node_modules dang bi khoa. Dong cac cua so Node/VS Code roi chay lai.
  pause
  exit /b 1
)
call npm install --no-audit --no-fund
if errorlevel 1 (
  echo [LOI] Van khong cai duoc. Kiem tra Internet, proxy hoac firewall.
  pause
  exit /b 1
)
echo.
echo Da cai xong. Hay chay CHAY_SERVER_LAN.cmd
pause
