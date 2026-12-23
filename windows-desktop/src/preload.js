const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('simpleDeckDesktop', {
  getConfig: () => ipcRenderer.invoke('simpledeck:get-config'),
  saveConfig: (cfg) => ipcRenderer.invoke('simpledeck:save-config', cfg),
  openSetup: () => ipcRenderer.invoke('simpledeck:open-setup'),
  retryConnect: () => ipcRenderer.invoke('simpledeck:retry-connect'),
  listPrinters: () => ipcRenderer.invoke('simpledeck:list-printers'),
  printPdfBase64: (payload) => ipcRenderer.invoke('simpledeck:print-pdf', payload),
  openExternalUrl: (url) => ipcRenderer.invoke('simpledeck:open-external', url),
});
