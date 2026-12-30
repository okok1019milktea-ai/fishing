const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('hwfDesktop', {
  isDesktopApp: true,
  platform: process.platform,
  startDesktopAuth: () => ipcRenderer.invoke('hwf:start-desktop-auth'),
  cancelDesktopAuth: () => ipcRenderer.invoke('hwf:cancel-desktop-auth'),
});
