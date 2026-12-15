// Wordwarden desktop shell: opens the game in a window and stores the save file on this device.
const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const fs = require('fs');
const path = require('path');

const SAVE = () => path.join(app.getPath('userData'), 'wordwarden-save.json');
const BACKUP = () => SAVE() + '.bak';
const API_BASE = (() => {
  const raw = process.env.WORDWARDEN_API_URL || 'http://127.0.0.1:8080/api';
  try {
    const url = new URL(raw);
    if (!/^https?:$/.test(url.protocol)) throw new Error('Unsupported API protocol');
    return url.href.replace(/\/+$/, '');
  } catch {
    console.error('Invalid WORDWARDEN_API_URL; using the default local API');
    return 'http://127.0.0.1:8080/api';
  }
})();

function readSave() {
  for (const f of [SAVE(), BACKUP()]) {
    try { const t = fs.readFileSync(f, 'utf8'); JSON.parse(t); return t; } catch (e) { /* try next */ }
  }
  return null;
}
function writeSave(text) {
  try {
    JSON.parse(text);
    const tmp = SAVE() + '.tmp';
    fs.mkdirSync(path.dirname(SAVE()), { recursive: true });
    fs.writeFileSync(tmp, text);
    try { if (fs.existsSync(SAVE())) fs.copyFileSync(SAVE(), BACKUP()); } catch (e) { /* ignore */ }
    fs.renameSync(tmp, SAVE());
  } catch (e) { console.error('save failed', e); }
}

ipcMain.on('ww-load', e => { e.returnValue = readSave(); });
ipcMain.on('ww-save', (e, text) => { if (typeof text === 'string' && text.length < 5e6) writeSave(text); });
ipcMain.on('ww-path', e => { e.returnValue = SAVE(); });
const DOCSF = () => path.join(app.getPath('userData'), 'wordwarden-files.json');
ipcMain.handle('ww-fetch', async (e, raw) => {
  try {
    const res = await fetch(API_BASE + '/fetch-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: raw }),
      signal: AbortSignal.timeout(22000)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { error: data.error || 'Could not fetch that address.' };
    return { text: data.text, type: data.type || '', url: data.url || raw };
  } catch (err) { return { error: err && err.name === 'AbortError' ? 'The site took too long to answer.' : 'Could not reach that address. Check the link and your connection.' }; }
});
ipcMain.on('ww-api-base', e => { e.returnValue = API_BASE; });
ipcMain.on('ww-load-docs', e => { try { const t = fs.readFileSync(DOCSF(), 'utf8'); JSON.parse(t); e.returnValue = t; } catch (err) { e.returnValue = null; } });
ipcMain.on('ww-save-docs', (e, text) => { try { if (typeof text === 'string' && text.length < 4e7) { JSON.parse(text); const tmp = DOCSF() + '.tmp'; fs.writeFileSync(tmp, text); fs.renameSync(tmp, DOCSF()); } } catch (err) { console.error('docs save failed', err); } });

function createWindow() {
  const win = new BrowserWindow({
    width: 1180, height: 820, minWidth: 760, minHeight: 560,
    backgroundColor: '#14151c', title: 'Wordwarden', autoHideMenuBar: true,
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: false, spellcheck: false }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', e => e.preventDefault());
  return win;
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.quit();
else {
  app.on('second-instance', () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      { label: 'Game', submenu: [
        { label: 'Toggle full screen', accelerator: 'F11', click: () => { const w = BrowserWindow.getFocusedWindow(); if (w) w.setFullScreen(!w.isFullScreen()); } },
        { label: 'Show save file location', click: () => shell.showItemInFolder(SAVE()) },
        { role: 'quit' } ] },
      { label: 'View', submenu: [{ role: 'zoomIn' }, { role: 'zoomOut' }, { role: 'resetZoom' }] }
    ]));
    createWindow();
    app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
  });
  app.on('window-all-closed', () => app.quit());
}
