@echo off
title Choconana Server & Catalog
echo =======================================================
echo         MEMULAI SERVER CHOCONANA 🍌🍫
echo =======================================================
cd /d "%~dp0"

echo 1. Membuka Katalog Customer di browser...
start http://localhost:5000/

echo 2. Membuka Admin Dashboard di browser...
start http://localhost:5000/#admin

echo.
echo =======================================================
echo Server berjalan di http://localhost:5000
echo JANGAN TUTUP jendela ini selama Anda menggunakan website!
echo Untuk mematikan server, cukup tutup jendela ini atau tekan CTRL+C.
echo =======================================================
echo.

node server/index.js
pause
