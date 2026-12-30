const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('hwfDesktop', {
  isDesktopApp: true,
  platform: process.platform,
});
