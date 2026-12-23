# SimpleDeck — Windows Multi-Counter LAN Deployment Checklist

## 1. Main Server PC (1 per shop)
1. Set your Windows network profile to **Private** (never Public) and assign a **static LAN IP** (or router DHCP reservation), e.g., `192.168.1.50`.
2. Install Docker Desktop (pilot) and copy `deploy/windows-lan/` to `C:\SimpleDeck\Server\`.
3. Copy `.env.example` → `.env`, replace all `CHANGE_ME` values, and set `SERVER_URL=http://<LAN-IP>:3000`.
4. Open PowerShell **as Administrator** in `C:\SimpleDeck\Server\` and run:
   ```powershell
   .\setup-server.ps1
   ```
5. Enable nightly backups (optionally copy to a USB drive):
   ```powershell
   .\register-backup-task.ps1 -BackupDir "C:\SimpleDeck\Backups" -UsbCopyDir "E:\SimpleDeckBackups"
   ```
6. Install the **SimpleDeck** app (`wholesale-app/`) against `http://127.0.0.1:3000` using Twenty CLI (`twenty auth login` + `twenty app dev` or app install).

## 2. Counter PCs (2..N per shop)
1. Install `SimpleDeck Setup.exe` built from `windows-desktop/` (`npm run dist:win`).
2. On first launch, choose **Counter PC**, enter `http://<SERVER-LAN-IP>:3000`, set Counter ID (`C1`, `C2`...), and optionally specify your 80mm thermal / A4 printer names.
3. Plug in any USB HID barcode scanner — SimpleDeck automatically detects rapid scanner input!
