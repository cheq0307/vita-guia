@echo off
setlocal
cd /d "%~dp0"
title Vita Guia

rem === Busca PHP y MySQL: primero en el PATH (terminal de Laragon), luego Laragon y XAMPP ===
set "PHP=" & set "MYSQL="
for /f "delims=" %%i in ('where php 2^>nul') do if not defined PHP set "PHP=%%i"
for /f "delims=" %%i in ('where mysql 2^>nul') do if not defined MYSQL set "MYSQL=%%i"
if not defined PHP for /d %%d in ("C:\laragon\bin\php\*") do if exist "%%d\php.exe" set "PHP=%%d\php.exe"
if not defined MYSQL for /d %%d in ("C:\laragon\bin\mysql\*") do if exist "%%d\bin\mysql.exe" set "MYSQL=%%d\bin\mysql.exe"
if not defined PHP if exist "C:\xampp\php\php.exe" set "PHP=C:\xampp\php\php.exe"
if not defined MYSQL if exist "C:\xampp\mysql\bin\mysql.exe" set "MYSQL=C:\xampp\mysql\bin\mysql.exe"

if not defined PHP (
  echo No encontre PHP. Abre este archivo desde la terminal de Laragon.
  pause & exit /b 1
)
echo PHP:   %PHP%
echo MySQL: %MYSQL%

echo [1/5] Creando base de datos vita_guia_laravel (MySQL debe estar encendido en Laragon/XAMPP)...
"%MYSQL%" -u root -e "CREATE DATABASE IF NOT EXISTS vita_guia_laravel CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
if errorlevel 1 (
  echo No pude conectar con MySQL. Pulsa "Start All" en Laragon (o enciende MySQL en XAMPP).
  pause & exit /b 1
)

if not exist ".env" (
  echo [2/5] Creando .env local...
  copy /y ".env.local.example" ".env" >nul
) else (
  echo [2/5] .env ya existe.
)

if not exist "vendor\autoload.php" (
  echo [3/5] Instalando dependencias...
  if not exist "composer.phar" "%PHP%" -r "copy('https://getcomposer.org/download/latest-stable/composer.phar', 'composer.phar');"
  "%PHP%" composer.phar install --no-interaction
  if errorlevel 1 ( pause & exit /b 1 )
) else (
  echo [3/5] Dependencias listas.
)

findstr /b /c:"APP_KEY=base64" .env >nul || "%PHP%" artisan key:generate --force

echo [4/5] Actualizando tablas...
"%PHP%" artisan migrate --seed --force
"%PHP%" artisan storage:link >nul 2>&1

echo [5/5] Listo. Abre http://127.0.0.1:8000
echo   Admin:       admin@vita-guia.local       / AdminDemo123!
echo   Asesor:      asesor@vita-guia.local      / AsesorDemo123!
echo   Profesional: profesional@vita-guia.local / ProfesionalDemo123!
start "" http://127.0.0.1:8000
"%PHP%" artisan serve --host=127.0.0.1 --port=8000
pause
