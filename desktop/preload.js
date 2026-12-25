const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("xuanRealmDesktop", Object.freeze({
  isDesktop: true,
  reload: () => ipcRenderer.invoke("desktop:reload"),
  retryConnection: () => ipcRenderer.invoke("desktop:retry-health"),
  onConnectionStatus: (callback) => {
    if (typeof callback !== "function") return;
    ipcRenderer.on("desktop:connection-status", (_event, status) => callback(status));
  }
}));
