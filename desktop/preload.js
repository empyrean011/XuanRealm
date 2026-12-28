const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("xuanRealmDesktop", Object.freeze({
  isDesktop: true,
  reload: () => ipcRenderer.invoke("desktop:reload"),
  retryConnection: () => ipcRenderer.invoke("desktop:retry-health"),
  checkForUpdates: () => ipcRenderer.invoke("desktop:check-for-updates"),
  downloadUpdate: () => ipcRenderer.invoke("desktop:download-update"),
  installUpdate: () => ipcRenderer.invoke("desktop:install-update"),
  getSettings: () => ipcRenderer.invoke("desktop:get-settings"),
  setStartup: (enabled) => ipcRenderer.invoke("desktop:set-startup", enabled),
  setCloseBehavior: (behavior) => ipcRenderer.invoke("desktop:set-close-behavior", behavior),
  setCardStyle: (style) => ipcRenderer.invoke("desktop:set-card-style", style),
  chooseBackground: () => ipcRenderer.invoke("desktop:choose-background"),
  saveBackgroundFile: (arrayBuffer, extension) => ipcRenderer.invoke("desktop:save-background-file", arrayBuffer, extension),
  resetBackground: () => ipcRenderer.invoke("desktop:reset-background"),
  minimizeWindow: () => ipcRenderer.invoke("desktop:minimize"),
  maximizeWindow: () => ipcRenderer.invoke("desktop:maximize"),
  closeWindow: () => ipcRenderer.invoke("desktop:close"),
  onConnectionStatus: (callback) => {
    if (typeof callback !== "function") return;
    ipcRenderer.on("desktop:connection-status", (_event, status) => callback(status));
  },
  onUpdateStatus: (callback) => {
    if (typeof callback !== "function") return;
    ipcRenderer.on("desktop:update-status", (_event, status) => callback(status));
  }
}));
