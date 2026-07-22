@echo off
chcp 949 >nul
cd /d "%~dp0"
title UFIC 관리자 비밀번호 바꾸기
echo.
echo ==================================================
echo    관리자 아이디 / 비밀번호를 새로 정합니다
echo ==================================================

rem ================= Python 찾기 =================
rem 설치 위치는 PC마다 다릅니다. 흔한 곳을 차례로 뒤집니다.
set "PYEXE="
set "PYARGS="

py -3 -c "pass" >nul 2>&1
if not errorlevel 1 (set "PYEXE=py" & set "PYARGS=-3" & goto :pyfound)

python -c "pass" >nul 2>&1
if not errorlevel 1 (set "PYEXE=python" & goto :pyfound)

if exist "%LOCALAPPDATA%\Programs\Python\Launcher\py.exe" (set "PYEXE=%LOCALAPPDATA%\Programs\Python\Launcher\py.exe" & set "PYARGS=-3" & goto :pyfound)

for /d %%D in ("%LOCALAPPDATA%\Programs\Python\Python3*") do if exist "%%D\python.exe" (set "PYEXE=%%D\python.exe" & goto :pyfound)
for /d %%D in ("%ProgramFiles%\Python3*")                do if exist "%%D\python.exe" (set "PYEXE=%%D\python.exe" & goto :pyfound)
for /d %%D in ("C:\Python3*")                            do if exist "%%D\python.exe" (set "PYEXE=%%D\python.exe" & goto :pyfound)

echo.
echo  [!] Python을 찾지 못했습니다.
echo.
echo      https://www.python.org/downloads/ 에서 내려받아 설치하세요.
echo      설치 화면 맨 아래 "Add python.exe to PATH" 를 꼭 체크해야 합니다.
echo.
pause
exit /b 1

:pyfound

echo.
echo   * 비밀번호는 입력해도 화면에 보이지 않습니다. 정상입니다.
echo   * 8자 이상이어야 합니다.
echo.

"%PYEXE%" %PYARGS% set_admin_password.py

echo.
pause
