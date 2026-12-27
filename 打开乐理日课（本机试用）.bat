@echo off
chcp 936 >nul
title 乐理日课（本机试用）
cd /d "%~dp0"
echo.
echo   正在准备乐理日课，第一次会多等一会儿，请不要关闭窗口……
echo.
where npm >nul 2>nul
if errorlevel 1 (
  echo   没有找到 npm。请先安装 Node.js（https://nodejs.org ，选 LTS 版本，一路"下一步"），
  echo   装完以后重新双击本文件。
  echo.
  pause
  exit /b 1
)
if not exist "node_modules" (
  call npm install --no-audit --no-fund
  if errorlevel 1 goto err
)
call npm run build
if errorlevel 1 goto err
echo.
echo   浏览器会自动打开 http://localhost:4173/
echo   使用期间请不要关闭这个窗口；用完了直接关掉即可。
echo.
echo   想用手机在同一个 Wi-Fi 下临时看看：找下面 "Network" 那一行的地址，在手机浏览器里打开。
echo   （这种方式不能"安装"，要长期在手机上用，请看 启动说明.md 的第二种办法）
echo.
call npm run preview -- --open --host
goto :eof

:err
echo.
echo   启动时遇到了问题。请把上面的内容截图，发给帮你的人。
echo.
pause
