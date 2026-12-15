const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('wwDesktop', {
  load: () => ipcRenderer.sendSync('ww-load'),
  save: text => ipcRenderer.send('ww-save', text),
  path: () => ipcRenderer.sendSync('ww-path'),
  loadDocs: () => ipcRenderer.sendSync('ww-load-docs'),
  saveDocs: text => ipcRenderer.send('ww-save-docs', text),
  fetchUrl: url => ipcRenderer.invoke('ww-fetch', url),
  apiBaseUrl: () => ipcRenderer.sendSync('ww-api-base')
});
