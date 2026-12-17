@echo off
setlocal EnableExtensions DisableDelayedExpansion
pushd "%~dp0.." || exit /b 1
set "ELECTRON_RUN_AS_NODE="
set "NODE_ENV=development"
set "result=1"
where node.exe >nul 2>nul || goto :nodeError
where npm.cmd >nul 2>nul || goto :nodeError
node -e "const [a,b]=process.versions.node.split('.').map(Number);if(process.arch!=='x64'||a<22||a===22&&b<12)process.exit(1)"
if errorlevel 1 goto :nodeError
echo [1/4] Preparing MineDesk dependencies...
node "scripts\check-deps.cjs"
if errorlevel 1 (
  call npm.cmd ci --include=dev --prefer-offline --no-audit --no-fund
  if errorlevel 1 goto :failed
)
echo [2/4] Preparing Electron runtime...
node "scripts\runtime.cjs"
if errorlevel 1 goto :failed
echo [3/4] Compiling UI and running unit tests...
call npm.cmd run compile
if errorlevel 1 goto :failed
if /i "%~1"=="package" goto :package
if /i "%~1"=="start" goto :start
if /i "%~1"=="test" goto :test
echo [4/4] Compile complete: "%CD%\out"
goto :ok
:package
echo [4/4] Building Windows x64 Portable and Setup packages...
node "scripts\package.cjs"
if errorlevel 1 goto :failed
echo Release directory: "%CD%\release"
goto :ok
:start
echo [4/4] Starting MineDesk...
"node_modules\electron\dist\electron.exe" .
if errorlevel 1 goto :failed
goto :ok
:test
echo [4/4] Running desktop smoke test...
node "test\smoke.cjs"
if errorlevel 1 goto :failed
goto :ok
:nodeError
echo [ERROR] Install x64 Node.js 22.12+ with npm. Node.js 24 recommended.
goto :finish
:failed
echo [ERROR] Build failed. Please check messages above and README.md.
goto :finish
:ok
set "result=0"
:finish
popd
exit /b %result%
