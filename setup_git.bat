@echo off
echo ========================================
echo   Freska - Setup Git et GitHub
echo ========================================
echo.

REM 1. Initialiser Git
echo [1/7] Initialisation de Git...
git init
if errorlevel 1 (
    echo ERREUR: Git init a echoue
    pause
    exit /b 1
)

REM 2. Creer le .gitignore
echo [2/7] Creation du .gitignore...
echo # Dependencies > .gitignore
echo node_modules/ >> .gitignore
echo npm-debug.log* >> .gitignore
echo yarn-debug.log* >> .gitignore
echo yarn-error.log* >> .gitignore
echo pnpm-debug.log* >> .gitignore
echo lerna-debug.log* >> .gitignore
echo. >> .gitignore
echo # Build outputs >> .gitignore
echo .next/ >> .gitignore
echo out/ >> .gitignore
echo build/ >> .gitignore
echo dist/ >> .gitignore
echo. >> .gitignore
echo # Environment variables >> .gitignore
echo .env >> .gitignore
echo .env.local >> .gitignore
echo .env.*.local >> .gitignore
echo. >> .gitignore
echo # Logs >> .gitignore
echo logs >> .gitignore
echo *.log >> .gitignore
echo. >> .gitignore
echo # Runtime data >> .gitignore
echo pids >> .gitignore
echo *.pid >> .gitignore
echo *.seed >> .gitignore
echo *.pid.lock >> .gitignore
echo. >> .gitignore
echo # Coverage >> .gitignore
echo coverage/ >> .gitignore
echo *.lcov >> .gitignore
echo. >> .gitignore
echo # Uploads >> .gitignore
echo public/uploads/* >> .gitignore
echo !public/uploads/.gitkeep >> .gitignore
echo. >> .gitignore
echo # Editor >> .gitignore
echo .vscode/ >> .gitignore
echo .idea/ >> .gitignore
echo *.suo >> .gitignore
echo *.ntvs* >> .gitignore
echo *.njsproj >> .gitignore
echo *.sln >> .gitignore
echo *.sw? >> .gitignore

REM Creer le dossier uploads et .gitkeep
if not exist "public\uploads" mkdir public\uploads
type nul > public\uploads\.gitkeep

REM 3. Ajouter tous les fichiers
echo [3/7] Ajout des fichiers...
git add .

REM 4. Commit
echo [4/7] Creation du commit...
git commit -m "Initial commit - Freska application"
if errorlevel 1 (
    echo ERREUR: Le commit a echoue
    pause
    exit /b 1
)

REM 5. Demander l'URL du depot GitHub
echo.
echo [5/7] ========================================
echo    IMPORTANT: Creez un depot sur GitHub d'abord
echo    Allez sur https://github.com/new
echo    Nom: freska
echo    NE PAS cocher "Initialize with README"
echo    Cliquez sur "Create repository"
echo ========================================
echo.
set /p GITHUB_URL="Entrez l'URL de votre depot GitHub (ex: https://github.com/votre-username/freska.git): "

if "%GITHUB_URL%"=="" (
    echo ERREUR: URL vide
    pause
    exit /b 1
)

REM 6. Ajouter le remote
echo [6/7] Ajout du remote GitHub...
git remote add origin %GITHUB_URL%

REM 7. Push
echo [7/7] Push vers GitHub...
git branch -M main
git push -u origin main
if errorlevel 1 (
    echo ERREUR: Le push a echoue
    echo Verifiez que le depot GitHub existe et que vous avez les droits
    pause
    exit /b 1
)

echo.
echo ========================================
echo   SUCCES! Depot GitHub configure
echo ========================================
echo.
echo Votre code est maintenant sur GitHub.
echo.
echo PROCHAINES ETAPES:
echo 1. Sur votre VPS, executez:
echo    git clone %GITHUB_URL% /var/www/freska
echo 2. Puis suivez les etapes de deploiement
echo.
pause