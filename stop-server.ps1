$RootDir = $PSScriptRoot
$PidFile = Join-Path $RootDir ".server-pids"
$stoppedAny = $false

Write-Host "[x] Stopping OsteoScan AI Servers..." -ForegroundColor Yellow

if (Test-Path $PidFile) {
    Get-Content $PidFile | ForEach-Object {
        $parts = $_ -split "="
        if ($parts.Count -eq 2) {
            $name = $parts[0]
            $procId = [int]$parts[1]
            try {
                Stop-Process -Id $procId -Force -ErrorAction Stop
                Write-Host "  [x] Stopped $name (PID: $procId)" -ForegroundColor Green
                $stoppedAny = $true
            } catch {
                Write-Host "  [~] $name (PID: $procId) already stopped" -ForegroundColor Gray
            }
        }
    }
    Remove-Item $PidFile -Force
}

$remaining = Get-WmiObject Win32_Process | Where-Object {
    ($_.Name -eq "python.exe" -and $_.CommandLine -match "uvicorn") -or
    ($_.Name -eq "node.exe" -and $_.CommandLine -match "next")
}
if ($remaining) {
    $remaining | ForEach-Object {
        $null = $_.Terminate()
        Write-Host "  [x] Stopped $($_.Name) (fallback)" -ForegroundColor Green
        $stoppedAny = $true
    }
}

if (-not $stoppedAny) {
    Write-Host "  [i] No servers running." -ForegroundColor Gray
} else {
    Write-Host "[i] All servers stopped." -ForegroundColor Green
}
