const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const {
  loadConfig,
  normalizeServerUrl,
  saveConfig,
  validateDesktopConfig,
} = require('./config-store');

test('normalizes LAN server URLs and enforces http/https', () => {
  assert.equal(normalizeServerUrl('192.168.1.50:3000/'), 'http://192.168.1.50:3000');
  assert.equal(normalizeServerUrl('https://shop.local:8443/app'), 'https://shop.local:8443');
  assert.throws(() => normalizeServerUrl('ftp://192.168.1.50'), /http/);
  assert.throws(() => normalizeServerUrl(''), /required/);
});

test('validates server vs counter roles and persists config JSON', () => {
  const serverCfg = validateDesktopConfig({ role: 'server', counterId: 'c1' });
  assert.equal(serverCfg.serverUrl, 'http://127.0.0.1:3000');
  assert.equal(serverCfg.counterId, 'C1');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'simpledeck-cfg-'));
  const cfgPath = path.join(tmpDir, 'config.json');
  assert.equal(loadConfig(cfgPath), null);

  saveConfig(cfgPath, {
    role: 'counter',
    serverUrl: '192.168.1.10:3000',
    counterId: 'c2',
    thermalPrinterName: 'EPSON TM-T82',
  });
  const loaded = loadConfig(cfgPath);
  assert.equal(loaded.role, 'counter');
  assert.equal(loaded.serverUrl, 'http://192.168.1.10:3000');
  assert.equal(loaded.counterId, 'C2');
  assert.equal(loaded.thermalPrinterName, 'EPSON TM-T82');
  fs.rmSync(tmpDir, { recursive: true, force: true });
});
