const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("xuanRealmDesktop", Object.freeze({
  isDesktop: true,
  reload: () => ipcRenderer.invoke("desktop:reload"),
  retryConnection: () => ipcRenderer.invoke("desktop:retry-health"),
  checkForUpdates: () => ipcRenderer.invoke("desktop:check-for-updates"),
  installUpdate: () => ipcRenderer.invoke("desktop:install-update"),
  onConnectionStatus: (callback) => {
    if (typeof callback !== "function") return;
    ipcRenderer.on("desktop:connection-status", (_event, status) => callback(status));
  },
  onUpdateStatus: (callback) => {
    if (typeof callback !== "function") return;
    ipcRenderer.on("desktop:update-status", (_event, status) => callback(status));
  }
}));
