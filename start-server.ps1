param(
    [switch]$Background
)

$RootDir = $PSScriptRoot
$PidFile = Join-Path $RootDir ".server-pids"

function Start-Server {
    param($Name, $FilePath, $Arguments, $WorkDir, $LogDir)

    Write-Host "[+] Starting $Name..." -ForegroundColor Yellow

    $argStr = $Arguments -join ' '
    if ($FilePath -eq "npm") {
        $cmd = "cmd.exe"
        $cmdArgs = @("/c", "cd /d `"$WorkDir`" && npm $argStr")
    } else {
        $cmd = $FilePath
        $cmdArgs = $Arguments
    }

    if ($Background) {
        $logOut = Join-Path $LogDir "server_out.log"
        $logErr = Join-Path $LogDir "server_err.log"
        $proc = Start-Process -FilePath $cmd -ArgumentList $cmdArgs -WorkingDirectory $WorkDir -WindowStyle Hidden -PassThru -RedirectStandardOutput $logOut -RedirectStandardError $logErr
    } else {
        $proc = Start-Process -FilePath $cmd -ArgumentList $cmdArgs -WorkingDirectory $WorkDir -WindowStyle Normal -PassThru
    }

    return $proc.Id
}

if (Test-Path $PidFile) {
    Write-Host "[!] Servers may already be running. Run .\stop-server.ps1 first." -ForegroundColor Red
    exit 1
}

$backendPid = Start-Server -Name "Backend (FastAPI)" -FilePath "python" -Arguments @("-m", "uvicorn", "app.main:app", "--reload", "--host", "0.0.0.0", "--port", "8000") -WorkDir (Join-Path $RootDir "backend") -LogDir (Join-Path $RootDir "backend")

Start-Sleep -Seconds 2

$frontendPid = Start-Server -Name "Frontend (Next.js)" -FilePath "npm" -Arguments @("run", "dev") -WorkDir (Join-Path $RootDir "frontend") -LogDir (Join-Path $RootDir "frontend")

@"
Backend=$backendPid
Frontend=$frontendPid
"@ | Out-File -FilePath $PidFile -Encoding ascii

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Servers are starting up..." -ForegroundColor Green
Write-Host "  Backend  : http://localhost:8000" -ForegroundColor Green
Write-Host "  API Docs : http://localhost:8000/docs" -ForegroundColor Green
Write-Host "  Frontend : http://localhost:3000/osteoscan-ai/" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Run .\stop-server.ps1 to stop" -ForegroundColor Gray
