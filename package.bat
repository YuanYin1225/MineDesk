@echo off
setlocal EnableExtensions DisableDelayedExpansion
call "%~dp0scripts\windows.bat" package
set "code=%errorlevel%"
if /i not "%~1"=="--no-pause" pause
exit /b %code%
