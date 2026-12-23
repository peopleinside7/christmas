@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
title 하늘 영광 땅에 평화 Christmas - 이 창을 닫으면 앱이 꺼집니다

set "PORT=8765"
set "URL=http://localhost:%PORT%/admin.html"
set "ARGS="
if defined XMAS_LAN set "ARGS=--lan"

rem 이미 켜져 있으면 관리자 화면만 연다
netstat -ano | findstr /C:":%PORT% " | findstr LISTENING >nul
if not errorlevel 1 (
  echo 앱이 이미 켜져 있습니다. 관리자 화면을 엽니다.
  if not defined XMAS_NO_BROWSER start "" "%URL%"
  timeout /t 3 >nul
  exit /b 0
)

rem 파이썬 찾기 (python 이 없으면 py)
set "PY=python"
where python >nul 2>nul
if errorlevel 1 (
  set "PY=py"
  where py >nul 2>nul
  if errorlevel 1 (
    echo.
    echo  파이썬이 설치되어 있지 않아 앱을 켤 수 없습니다.
    echo  https://www.python.org/downloads/ 에서 설치한 뒤 다시 실행해 주세요.
    echo  설치할 때 "Add python.exe to PATH" 에 꼭 체크합니다.
    echo.
    pause
    exit /b 1
  )
)

rem 서버가 뜰 시간을 2초 준 뒤 관리자 화면을 연다 (스크린은 관리자 화면의 [스크린 창 열기])
if not defined XMAS_NO_BROWSER start "" /min cmd /c "timeout /t 2 >nul & start "" "%URL%""

%PY% server.py --port %PORT% %ARGS%

echo.
echo  앱이 꺼졌습니다. 위에 오류가 보이면 그 내용을 알려 주세요.
pause
