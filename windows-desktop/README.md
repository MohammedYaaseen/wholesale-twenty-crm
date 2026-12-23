# SimpleDeck Windows Desktop Client

Lightweight Electron wrapper for **Main Server PC** and **Counter PCs** across a wholesale shop LAN.

## Features
- First-run setup wizard (choose `Server PC` vs `Counter PC`, Counter ID, LAN server URL, thermal & A4 printers)
- Automatic `/healthz` check with auto-reconnecting offline screen
- Silent PDF printing bridge (`window.simpleDeckDesktop.printPdfBase64`) for fast 80mm thermal receipts & A4 tax invoices
- Opens `https://wa.me/...` WhatsApp links safely in the system browser / WhatsApp Desktop

## Build Windows Installer (`.exe`)
```powershell
cd windows-desktop
npm install
npm run test:config
npm run dist:win
```
The NSIS installer outputs to `windows-desktop/dist/`.
