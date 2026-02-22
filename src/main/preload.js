const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  detectPort: () => ipcRenderer.invoke('detect-port'),
  verifyCode: (code) => ipcRenderer.invoke('verify-code', code),
  uploadCode: (code, port) => ipcRenderer.invoke('upload-code', { code, port }),
  onCompileProgress: (callback) => {
    ipcRenderer.on('compile-progress', (event, data) => callback(data));
    return () => ipcRenderer.removeAllListeners('compile-progress');
  }
});
