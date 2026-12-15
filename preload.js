const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('store', {
  list: () => ipcRenderer.invoke('list'),
  load: id => ipcRenderer.invoke('load', id),
  save: (meta, content) => ipcRenderer.invoke('save', meta, content),
  remove: ids => ipcRenderer.invoke('remove', ids),
  getTasks: () => ipcRenderer.invoke('getTasks'),
  setTasks: list => ipcRenderer.invoke('setTasks', list),
  getSettings: () => ipcRenderer.invoke('getSettings'),
  setSettings: patch => ipcRenderer.invoke('setSettings', patch),
  setTitleBar: colors => ipcRenderer.invoke('setTitleBar', colors),
  exportFile: opts => ipcRenderer.invoke('export', opts),
  copyImage: dataUrl => ipcRenderer.invoke('copyImage', dataUrl),
  openLink: url => ipcRenderer.invoke('openLink', url),
  openDir: () => ipcRenderer.invoke('openDir'),
  saveAsset: dataUrl => ipcRenderer.invoke('saveAsset', dataUrl),
  reload: () => ipcRenderer.invoke('reload'),
  appVersion: () => ipcRenderer.invoke('appVersion'),
  updateState: () => ipcRenderer.invoke('updateState'),
  updateCheck: () => ipcRenderer.invoke('updateCheck'),
  updateDownload: () => ipcRenderer.invoke('updateDownload'),
  updateInstall: () => ipcRenderer.invoke('updateInstall'),
  onUpdate: cb => ipcRenderer.on('update', (e, s) => cb(s)),
  onFlush: cb => ipcRenderer.on('flush', async () => {
    try { await cb(); } catch {}
    ipcRenderer.send('flushed');
  })
});
