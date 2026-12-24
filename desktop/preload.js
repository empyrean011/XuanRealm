const { contextBridge, ipcRenderer } = require("electron");

if (location.protocol === "file:") {
  contextBridge.exposeInMainWorld("xuanRealmDesktop", Object.freeze({
    reload: () => ipcRenderer.invoke("desktop:reload"),
    retryConnection: () => ipcRenderer.invoke("desktop:retry-health"),
    onConnectionStatus: (callback) => {
      if (typeof callback !== "function") return;
      ipcRenderer.on("desktop:connection-status", (_event, status) => callback(status));
    }
  }));
}
