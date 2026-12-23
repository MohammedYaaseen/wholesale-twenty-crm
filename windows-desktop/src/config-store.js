const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_CONFIG = {
  role: 'counter',
  serverUrl: 'http://127.0.0.1:3000',
  counterId: 'C1',
  thermalPrinterName: '',
  a4PrinterName: '',
};

const normalizeServerUrl = (rawUrl) => {
  const trimmed = String(rawUrl ?? '').trim().replace(/\/+$/, '');
  if (!trimmed) {
    throw new Error('Server URL is required');
  }
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed);
  const withScheme = hasScheme ? trimmed : `http://${trimmed}`;
  const parsed = new URL(withScheme);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Server URL must use http:// or https://');
  }
  return parsed.origin;
};

const validateDesktopConfig = (input) => {
  const role = input?.role === 'server' ? 'server' : 'counter';
  const serverUrl =
    role === 'server'
      ? 'http://127.0.0.1:3000'
      : normalizeServerUrl(input?.serverUrl ?? DEFAULT_CONFIG.serverUrl);
  const counterId = String(input?.counterId ?? 'C1').trim().toUpperCase() || 'C1';

  return {
    role,
    serverUrl,
    counterId,
    thermalPrinterName: String(input?.thermalPrinterName ?? '').trim(),
    a4PrinterName: String(input?.a4PrinterName ?? '').trim(),
  };
};

const loadConfig = (configPath) => {
  if (!fs.existsSync(configPath)) {
    return null;
  }
  const raw = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  return validateDesktopConfig(raw);
};

const saveConfig = (configPath, input) => {
  const validated = validateDesktopConfig(input);
  fs.mkdirSync(path.dirname(configPath), { recursive: true });
  fs.writeFileSync(configPath, JSON.stringify(validated, null, 2), 'utf8');
  return validated;
};

module.exports = {
  DEFAULT_CONFIG,
  normalizeServerUrl,
  validateDesktopConfig,
  loadConfig,
  saveConfig,
};
