@echo off
cd /d "%~dp0"
start "" http://127.0.0.1:5176/
python -m http.server 5176 --bind 127.0.0.1
