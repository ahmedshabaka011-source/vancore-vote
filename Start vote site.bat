@echo off
rem Double-click to start the Vancore vote site on the office network. Close this window to stop it.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start_vote_lan.ps1"
pause
