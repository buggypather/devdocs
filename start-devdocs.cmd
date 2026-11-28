@echo off
rem Starts this DevDocs on Windows: double-click it.
rem The first time it installs what DevDocs needs (a few minutes); after that it
rem just starts. DevDocs opens in your browser at http://localhost:9292.
rem Close this window (or press Ctrl+C) to stop it.

cd /d "%~dp0"
title DevDocs

where ruby >nul 2>nul
if errorlevel 1 (
  echo Ruby isn't installed. Install "Ruby+Devkit 4.0.9-1 (x64)" from
  echo https://rubyinstaller.org/downloads/ ^(keep "Run ridk install" ticked^),
  echo then double-click this file again.
  goto failed
)

call bundle check >nul 2>nul
if errorlevel 1 (
  echo Installing what DevDocs needs ^(the first time only^)...
  call gem install bundler --conservative || goto failed
  call bundle install || goto failed
)

if not exist "public\docs\docs.json" (
  echo Downloading DevDocs' own starter docs ^(the first time only^)...
  call bundle exec thor docs:download --default || goto failed
)

echo.
echo Starting DevDocs at http://localhost:9292 - it opens in your browser shortly.
echo Close this window to stop it.
echo.
rem Open the browser once the server has had a moment to start.
start "" /b cmd /c "timeout /t 8 /nobreak >nul & start http://localhost:9292"
call bundle exec rackup || goto failed
goto :eof

:failed
echo.
echo DevDocs couldn't start. The reason is in the lines above: copy them and ask for help.
pause
exit /b 1
