# Starts the Vancore project vote on the office network (port 8770) and prints the link for teammates.
# Votes are saved in votes.json next to this file. Close this window to stop the vote site.
$py = "C:\Program Files\Blender Foundation\Blender 5.1\5.1\python\bin\python.exe"
if (-not (Test-Path $py)) { $py = "python" }
$ip = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*" } | Select-Object -First 1).IPAddress
Write-Host ""
Write-Host "  Vote page for teammates:   http://${ip}:8770/" -ForegroundColor Green
Write-Host "  Live results (for a screen): http://${ip}:8770/?results" -ForegroundColor Cyan
Write-Host ""
& $py "$PSScriptRoot\server.py" --port 8770
