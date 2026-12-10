@echo off
setlocal
cd /d "%~dp0"
title Vita Guia

rem === Rutas de XAMPP (cambialas si instalaste XAMPP en otro lugar) ===
set "XAMPP=C:\xampp"
set "PHP=%XAMPP%\php\php.exe"
set "MYSQL=%XAMPP%\mysql\bin\mysql.exe"

if not exist "%PHP%" (
  echo No encontre PHP en %PHP%. Ajusta la variable XAMPP en este archivo.
  pause & exit /b 1
)

echo [1/5] Creando base de datos vita_guia_laravel (MySQL de XAMPP debe estar encendido)...
"%MYSQL%" -u root -e "CREATE DATABASE IF NOT EXISTS vita_guia_laravel CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
if errorlevel 1 (
  echo No pude conectar con MySQL. Enciendelo desde el panel de XAMPP.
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
