# Automated daily PostgreSQL backup script for SimpleDeck Main Server PC
param(
  [string]$BackupDir = "C:\SimpleDeck\Backups",
  [string]$UsbCopyDir = "",
  [int]$RetentionDays = 30
)

$ErrorActionPreference = "Stop"
New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$outFile = Join-Path $BackupDir "simpledeck-db-$timestamp.sql"

docker compose -f (Join-Path $PSScriptRoot "docker-compose.simpledeck.yml") exec -T db `
  pg_dump -U postgres default > $outFile

Write-Host "Backup saved: $outFile" -ForegroundColor Green

if ($UsbCopyDir -and (Test-Path $UsbCopyDir)) {
  Copy-Item $outFile -Destination $UsbCopyDir -Force
  Write-Host "Copied backup to USB path: $UsbCopyDir" -ForegroundColor Green
}

$cutoff = (Get-Date).AddDays(-$RetentionDays)
Get-ChildItem -Path $BackupDir -Filter "simpledeck-db-*.sql" |
  Where-Object { $_.LastWriteTime -lt $cutoff } |
  Remove-Item -Force
