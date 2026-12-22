@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
title 하늘 영광 땅에 평화 Christmas - 이 창을 닫으면 앱이 꺼집니다

set "PORT=8765"
set "URL=http://localhost:%PORT%/"

rem 이미 켜져 있으면 브라우저만 연다
netstat -ano | findstr /C:":%PORT% " | findstr LISTENING >nul
if not errorlevel 1 (
  echo 앱이 이미 켜져 있습니다. 브라우저를 엽니다.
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

echo.
echo  ============================================================
echo    하늘 영광 땅에 평화 Christmas
echo    주소: %URL%
echo.
echo    - 관리자 : %URL%#/admin
echo    - 스크린 : %URL%#/screen   (둘째 화면으로 옮겨 F11)
echo.
echo    이 검은 창은 닫지 마세요. 닫으면 앱이 꺼집니다.
echo    끝낼 때는 이 창을 닫으면 됩니다.
echo  ============================================================
echo.

rem 서버가 뜰 시간을 2초 준 뒤 브라우저를 연다
if not defined XMAS_NO_BROWSER start "" /min cmd /c "timeout /t 2 >nul & start "" "%URL%""

%PY% -m http.server %PORT% --bind 127.0.0.1

echo.
echo  앱이 꺼졌습니다. 위에 오류가 보이면 그 내용을 알려 주세요.
pause
