# SimpleDeck — Standalone Windows Desktop App (`.exe`)

Run **SimpleDeck Wholesale CRM** directly on Windows with **no Docker, no `.env`, and no PowerShell setup** — built-in database & LAN server for multiple billing counters!

## Quick Start (Download & Double-Click `.exe`)
1. Download **`SimpleDeck-Windows-EXE`** from the repository's **Actions → Build SimpleDeck Windows EXE** run (or build locally with `npm run dist:win`).
2. Run **`SimpleDeck-Portable-0.1.0.exe`** (no install) or **`SimpleDeck-nsis-0.1.0.exe`** (creates Desktop & Start Menu shortcuts).
3. On the **Main Server PC**: leave role as **Main Server PC** and click **Save & Launch SimpleDeck**.
   - Data is saved safely inside `%APPDATA%\SimpleDeck\data\simpledeck-db.json` (with 1-click backups in **Shop Settings**).
   - The Dashboard shows the exact **LAN URL** (e.g. `http://192.168.1.50:3000`) for Counter PCs.
4. On **Counter PCs**: run the same `.exe`, select **Counter PC**, enter that LAN URL + Counter ID (`C2`, `C3`...), and click **Save & Launch SimpleDeck**.

## Build Locally on Windows
```powershell
cd windows-desktop
npm test
npm install
npm run dist:win
```
Outputs both installer and portable `.exe` files into `windows-desktop/dist/`.

## Re-bundle Domain Engines (after editing `wholesale-app/src/domain/`)
```bash
cd wholesale-app
npm run bundle:desktop
```
