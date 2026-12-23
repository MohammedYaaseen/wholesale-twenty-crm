# Run as Administrator on the Windows Main Server PC inside deploy\windows-lan
param(
  [int]$Port = 3000
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path ".env")) {
  Copy-Item ".env.example" ".env"
  Write-Host "Created .env from .env.example. Please replace CHANGE_ME secrets before re-running." -ForegroundColor Yellow
  exit 1
}

$envText = Get-Content ".env" -Raw
if ($envText -match "CHANGE_ME") {
  Write-Error "Please replace all CHANGE_ME placeholders in .env before starting the server."
}

# Detect primary LAN IPv4 address
$lanIp = (Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias "Wi-Fi*","Ethernet*" -ErrorAction SilentlyContinue |
  Where-Object { $_.IPAddress -notlike "169.254.*" -and $_.IPAddress -ne "127.0.0.1" } |
  Select-Object -First 1 -ExpandProperty IPAddress)

# Allow LAN Counter PCs to reach TCP $Port ONLY on Private network profile
$ruleName = "SimpleDeck Wholesale LAN (TCP $Port)"
if (-not (Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue)) {
  New-NetFirewallRule `
    -DisplayName $ruleName `
    -Direction Inbound `
    -Protocol TCP `
    -LocalPort $Port `
    -Profile Private `
    -Action Allow | Out-Null
  Write-Host "Added Windows Firewall rule: $ruleName (Private profile)" -ForegroundColor Green
}

docker compose -f docker-compose.simpledeck.yml up -d

Write-Host ""
Write-Host "SimpleDeck Server PC is starting!" -ForegroundColor Cyan
if ($lanIp) {
  Write-Host "Enter this URL on Counter PCs: http://${lanIp}:${Port}" -ForegroundColor Green
} else {
  Write-Host "Run 'ipconfig' to find this PC's LAN IPv4 address and use http://<LAN-IP>:${Port} on Counter PCs." -ForegroundColor Yellow
}
