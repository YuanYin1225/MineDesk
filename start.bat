@echo off
setlocal EnableExtensions DisableDelayedExpansion
call "%~dp0scripts\windows.bat" start
set "code=%errorlevel%"
if /i not "%~1"=="--no-pause" if not "%code%"=="0" pause
exit /b %code%
