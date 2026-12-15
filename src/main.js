// Wordwarden desktop shell: opens the game in a window and stores the save file on this device.
const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const fs = require('fs');
const path = require('path');

const SAVE = () => path.join(app.getPath('userData'), 'wordwarden-save.json');
const BACKUP = () => SAVE() + '.bak';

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
    const u = new URL(String(raw)); if (!/^https?:$/.test(u.protocol)) return { error: 'Only http and https links work.' };
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 20000);
    const res = await fetch(u.href, { signal: ctl.signal, redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Wordwarden)', 'Accept': 'text/html,text/plain;q=0.9,*/*;q=0.5' } });
    clearTimeout(t);
    if (!res.ok) return { error: 'The site answered with status ' + res.status + '.' };
    const type = res.headers.get('content-type') || '';
    if (!/html|text|xml/i.test(type)) return { error: 'That link is not a web page or text file (' + (type.split(';')[0] || 'unknown type') + ').' };
    const buf = Buffer.from(await res.arrayBuffer()); if (buf.length > 6e6) return { error: 'That page is too large.' };
    const cs = (type.match(/charset=([\w-]+)/i) || [])[1] || 'utf-8'; let text; try { text = new TextDecoder(cs).decode(buf); } catch (err) { text = buf.toString('utf8'); }
    return { text, type, url: res.url || u.href };
  } catch (err) { return { error: err && err.name === 'AbortError' ? 'The site took too long to answer.' : 'Could not reach that address. Check the link and your connection.' }; }
});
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
