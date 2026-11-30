const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('elektroStudioDesktop', {
  isDesktop: true,
  loadWorkspace: () => ipcRenderer.invoke('storage:load'),
  saveWorkspace: (jsonStr) => ipcRenderer.invoke('storage:save', jsonStr),
  openDataFolder: () => ipcRenderer.invoke('storage:openDataDir'),
  getAppInfo: () => ipcRenderer.invoke('app:getInfo'),
  checkForUpdates: () => ipcRenderer.invoke('update:check'),
  downloadUpdate: () => ipcRenderer.invoke('update:download'),
  installUpdate: () => ipcRenderer.invoke('update:install'),
  openReleasesPage: (customUrl) => ipcRenderer.invoke('update:openReleases', customUrl),
  installManualUpdateFile: () => ipcRenderer.invoke('update:manualFile'),
  onUpdateStatus: (callback) => {
    const handler = (_event, payload) => callback(payload);
    ipcRenderer.on('update:status', handler);
    return () => ipcRenderer.removeListener('update:status', handler);
  }
});
