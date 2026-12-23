# Registers a nightly 22:00 Windows Scheduled Task for SimpleDeck database backups
param(
  [string]$BackupDir = "C:\SimpleDeck\Backups",
  [string]$UsbCopyDir = ""
)

$ErrorActionPreference = "Stop"
$scriptPath = Join-Path $PSScriptRoot "backup-db.ps1"
$argsList = "-NoProfile -ExecutionPolicy Bypass -File `"$scriptPath`" -BackupDir `"$BackupDir`""
if ($UsbCopyDir) {
  $argsList += " -UsbCopyDir `"$UsbCopyDir`""
}

$action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument $argsList
$trigger = New-ScheduledTaskTrigger -Daily -At 10:00PM
Register-ScheduledTask -TaskName "SimpleDeck Daily DB Backup" -Action $action -Trigger $trigger -RunLevel Highest -Force | Out-Null

Write-Host "Registered scheduled task: SimpleDeck Daily DB Backup (nightly at 22:00)" -ForegroundColor Green
