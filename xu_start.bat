@echo off
chcp 65001 >nul
REM 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
setlocal
title 校园二手交易平台 - 启动器

set "XU_PORT=8080"
set "XU_ROOT=%~dp0"
set "XU_BACKEND=%XU_ROOT%backend"

where node >nul 2>nul
if errorlevel 1 (
    echo [错误] 未找到 Node.js，请安装 Node.js 后重试。
    pause
    exit /b 1
)

if not exist "%XU_BACKEND%\server.js" (
    echo [错误] 未找到 backend\server.js，请检查目录结构。
    pause
    exit /b 1
)

if not exist "%XU_BACKEND%\node_modules" (
    echo 首次运行，正在安装后端依赖...
    pushd "%XU_BACKEND%"
    call npm install --no-audit --no-fund
    popd
    if errorlevel 1 (
        echo [错误] 后端依赖安装失败，请检查网络后重试。
        pause
        exit /b 1
    )
)

netstat -ano | findstr ":%XU_PORT%" | findstr "LISTENING" >nul
if not errorlevel 1 (
    echo [提示] 端口 %XU_PORT% 已被占用，请关闭占用该端口的程序后重试。
    pause
    exit /b 1
)

echo 正在启动本地服务（前端页面 + MySQL 连接接口）：http://127.0.0.1:%XU_PORT%/
start "校园二手交易平台 - 本地服务" /d "%XU_BACKEND%" cmd /k node server.js

timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:%XU_PORT%/"

echo 服务已启动，浏览器已打开前端首页；关闭“本地服务”窗口即可停止服务。
timeout /t 3 /nobreak >nul
endlocal
