const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { loadConfig, saveConfig } = require('./config-store');
const { createSimpleDeckServer } = require('./server');

let mainWindow = null;
let embeddedServer = null;

const getConfigPath = () => path.join(app.getPath('userData'), 'simpledeck-config.json');
const getDataDir = () => path.join(app.getPath('userData'), 'data');

const ensureEmbeddedServer = async (port = 3000) => {
  if (embeddedServer) return embeddedServer;
  const instance = createSimpleDeckServer({ dataDir: getDataDir(), port, host: '0.0.0.0' });
  await instance.start();
  embeddedServer = instance;
  return embeddedServer;
};

const stopEmbeddedServer = async () => {
  if (!embeddedServer) return;
  const current = embeddedServer;
  embeddedServer = null;
  await current.stop();
};

const isServerHealthy = async (serverUrl) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch(`${serverUrl}/healthz`, { signal: controller.signal });
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
};

const loadServerOrOffline = async () => {
  if (!mainWindow) return;
  let config = loadConfig(getConfigPath());

  // First launch: default to standalone Main Server PC so double-clicking the .exe works immediately.
  if (!config) {
    await mainWindow.loadFile(path.join(__dirname, 'setup.html'));
    return;
  }

  if (config.role === 'server') {
    try {
      await ensureEmbeddedServer(3000);
    } catch {
      // Port may already be running an existing SimpleDeck server instance.
    }
  } else {
    await stopEmbeddedServer();
  }

  const healthy = await isServerHealthy(config.serverUrl);
  if (healthy) {
    await mainWindow.loadURL(config.serverUrl);
  } else {
    await mainWindow.loadFile(path.join(__dirname, 'offline.html'), {
      query: { serverUrl: config.serverUrl, counterId: config.counterId },
    });
  }
};

const createWindow = async () => {
  mainWindow = new BrowserWindow({
    width: 1366,
    height: 820,
    minWidth: 1024,
    minHeight: 640,
    title: 'SimpleDeck Wholesale CRM',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://wa.me/') || url.startsWith('https://api.whatsapp.com/')) {
      void shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  const menu = Menu.buildFromTemplate([
    {
      label: 'SimpleDeck',
      submenu: [
        { label: 'Reconnect / Reload', click: () => void loadServerOrOffline() },
        {
          label: 'Counter & Printer Setup',
          click: () => void mainWindow.loadFile(path.join(__dirname, 'setup.html')),
        },
        { type: 'separator' },
        { role: 'quit' },
      ],
    },
    { role: 'editMenu' },
    { role: 'viewMenu' },
  ]);
  Menu.setApplicationMenu(menu);

  await loadServerOrOffline();
};

ipcMain.handle('simpledeck:get-config', () => loadConfig(getConfigPath()));

ipcMain.handle('simpledeck:save-config', async (_event, cfg) => {
  const saved = saveConfig(getConfigPath(), cfg);
  await loadServerOrOffline();
  return saved;
});

ipcMain.handle('simpledeck:open-setup', async () => {
  if (mainWindow) {
    await mainWindow.loadFile(path.join(__dirname, 'setup.html'));
  }
});

ipcMain.handle('simpledeck:retry-connect', async () => {
  await loadServerOrOffline();
});

ipcMain.handle('simpledeck:list-printers', async () => {
  if (!mainWindow) return [];
  return mainWindow.webContents.getPrintersAsync();
});

ipcMain.handle('simpledeck:open-external', async (_event, url) => {
  if (typeof url === 'string' && /^https?:\/\//i.test(url)) {
    await shell.openExternal(url);
    return { ok: true };
  }
  return { ok: false, error: 'Unsupported URL protocol' };
});

// Silent PDF print bridge for rapid 80mm thermal receipts and A4 tax invoices.
ipcMain.handle('simpledeck:print-pdf', async (_event, payload) => {
  const config = loadConfig(getConfigPath());
  const pdfBase64 = payload?.pdfBase64;
  if (!pdfBase64 || typeof pdfBase64 !== 'string') {
    return { ok: false, error: 'Missing pdfBase64 payload' };
  }

  const targetPrinter =
    payload?.printerType === 'thermal'
      ? payload?.deviceName || config?.thermalPrinterName || ''
      : payload?.deviceName || config?.a4PrinterName || '';

  const tmpFile = path.join(os.tmpdir(), `simpledeck-print-${Date.now()}.pdf`);
  fs.writeFileSync(tmpFile, Buffer.from(pdfBase64, 'base64'));

  const printWin = new BrowserWindow({ show: false });
  try {
    await printWin.loadURL(`file://${tmpFile}`);
    return await new Promise((resolve) => {
      printWin.webContents.print(
        {
          silent: true,
          printBackground: true,
          ...(targetPrinter ? { deviceName: targetPrinter } : {}),
        },
        (success, failureReason) => {
          resolve({ ok: success, error: success ? undefined : failureReason });
        },
      );
    });
  } finally {
    printWin.destroy();
    fs.rmSync(tmpFile, { force: true });
  }
});

app.whenReady().then(() => void createWindow());

app.on('before-quit', () => {
  void stopEmbeddedServer();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
