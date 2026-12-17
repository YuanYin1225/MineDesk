@echo off
setlocal EnableExtensions DisableDelayedExpansion
call "%~dp0scripts\windows.bat" test
set "code=%errorlevel%"
if /i not "%~1"=="--no-pause" pause
exit /b %code%
