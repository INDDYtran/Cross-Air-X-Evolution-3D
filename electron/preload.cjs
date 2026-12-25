const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('crossAir', {
  isDesktop: true,
  setOverlay: (payload) => ipcRenderer.invoke('overlay:set', payload),
  getOverlayState: () => ipcRenderer.invoke('overlay:get-state'),
  onOverlayUpdate: (callback) => {
    const listener = (_event, state) => callback(state);
    ipcRenderer.on('overlay:update', listener);
    return () => ipcRenderer.removeListener('overlay:update', listener);
  },
  onOverlayVisibility: (callback) => {
    const listener = (_event, visible) => callback(visible);
    ipcRenderer.on('overlay:visibility', listener);
    return () => ipcRenderer.removeListener('overlay:visibility', listener);
  },
});
