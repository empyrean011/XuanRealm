const path = require("path");
const { fileURLToPath } = require("url");
const fs = require("fs");
const { app, BrowserWindow, dialog, ipcMain, Menu, Tray, net, session, shell } = require("electron");
const { autoUpdater } = require("electron-updater");

const WEBSITE_URL = "https://xuanrealm.onrender.com";
const HEALTH_URL = `${WEBSITE_URL}/healthz`;
const WEBSITE_HOST = "xuanrealm.onrender.com";
const STEAM_HOST = "steamcommunity.com";
const SESSION_PARTITION = "persist:xuanrealm";
const ERROR_PAGE = path.join(__dirname, "src", "error.html");
const LOADING_PAGE = path.join(__dirname, "src", "loading.html");
const HEALTH_TIMEOUT_MS = 60000;
const HEALTH_RETRY_MS = 5000;

let mainWindow = null;
let healthRetryTimer = null;
let healthCheckRunning = false;
let healthCheckRequest = null;
let endpointMissing = false;
let updateCheckStarted = false;
let tray = null;
let latestUpdateStatus = null;

function showMainWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) {
    createMainWindow();
    return;
  }
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}

function createTray() {
  if (tray) return;
  tray = new Tray(path.join(__dirname, "assets", "icon.ico"));
  tray.setToolTip("玄域 XuanRealm");
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: "显示 XuanRealm", click: showMainWindow },
    { type: "separator" },
    { label: "退出", click: () => app.quit() }
  ]));
  tray.on("click", showMainWindow);
}

function getSettingsPath() {
  return path.join(app.getPath("userData"), "desktop-settings.json");
}

function loadDesktopSettings() {
  try {
    return JSON.parse(fs.readFileSync(getSettingsPath(), "utf8"));
  } catch {
    return {};
  }
}

function saveDesktopSettings(settings) {
  fs.mkdirSync(path.dirname(getSettingsPath()), { recursive: true });
  fs.writeFileSync(getSettingsPath(), JSON.stringify(settings, null, 2), "utf8");
}

function applyStartupSetting(enabled) {
  app.setLoginItemSettings({
    openAtLogin: Boolean(enabled),
    path: process.execPath,
    args: []
  });
}

function getBackgroundData(backgroundPath) {
  if (!backgroundPath || !fs.existsSync(backgroundPath)) return null;
  const extension = path.extname(backgroundPath).toLowerCase();
  if (![".jpg", ".jpeg", ".png"].includes(extension)) return null;
  const mime = extension === ".png" ? "image/png" : "image/jpeg";
  return `data:${mime};base64,${fs.readFileSync(backgroundPath).toString("base64")}`;
}

function sendUpdateStatus(status, detail = {}) {
  latestUpdateStatus = { status, ...detail };
  if (!mainWindow || mainWindow.isDestroyed() || mainWindow.webContents.isDestroyed()) return;
  mainWindow.webContents.send("desktop:update-status", latestUpdateStatus);
}

function configureAutoUpdater() {
  if (!app.isPackaged || updateCheckStarted) return;
  updateCheckStarted = true;
  autoUpdater.autoDownload = false;

  autoUpdater.on("checking-for-update", () => sendUpdateStatus("checking"));
  autoUpdater.on("update-available", (info) => sendUpdateStatus("available", { version: info.version }));
  autoUpdater.on("update-not-available", (info) => {
    sendUpdateStatus("not-available", { version: info.version });
  });
  autoUpdater.on("download-progress", (progress) => {
    sendUpdateStatus("downloading", { percent: progress.percent });
  });
  autoUpdater.on("update-downloaded", (info) => {
    sendUpdateStatus("downloaded", { version: info.version });
  });
  autoUpdater.on("error", (error) => {
    sendUpdateStatus("error", { message: error?.message || String(error) });
  });

  autoUpdater.checkForUpdates().catch((error) => {
    sendUpdateStatus("error", { message: error?.message || String(error) });
  });
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    applyStartupSetting(Boolean(loadDesktopSettings().startup));
    createTray();
    createMainWindow();
  });

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });

  app.on("before-quit", () => {
    tray?.destroy();
    tray = null;
  });
}

function commonWebPreferences(overrides = {}) {
  return {
    preload: path.join(__dirname, "preload.js"),
    nodeIntegration: false,
    contextIsolation: true,
    sandbox: true,
    ...overrides
  };
}

ipcMain.handle("desktop:get-settings", () => {
  const settings = loadDesktopSettings();
  return {
    startup: Boolean(settings.startup),
    closeBehavior: settings.closeBehavior === "exit" ? "exit" : "tray",
    cardStyle: settings.cardStyle === "transparent" ? "transparent" : "original",
    backgroundData: getBackgroundData(settings.backgroundPath)
  };
});

ipcMain.handle("desktop:set-startup", (_event, enabled) => {
  const settings = loadDesktopSettings();
  settings.startup = Boolean(enabled);
  applyStartupSetting(settings.startup);
  saveDesktopSettings(settings);
  return settings.startup;
});

ipcMain.handle("desktop:set-close-behavior", (_event, behavior) => {
  const settings = loadDesktopSettings();
  settings.closeBehavior = behavior === "exit" ? "exit" : "tray";
  saveDesktopSettings(settings);
  return settings.closeBehavior;
});

ipcMain.handle("desktop:set-card-style", (_event, style) => {
  const settings = loadDesktopSettings();
  settings.cardStyle = style === "transparent" ? "transparent" : "original";
  saveDesktopSettings(settings);
  return settings.cardStyle;
});

ipcMain.handle("desktop:choose-background", async () => {
  if (!mainWindow || mainWindow.isDestroyed()) return null;
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "选择桌面背景",
    properties: ["openFile"],
    filters: [{ name: "图片", extensions: ["jpg", "jpeg", "png"] }]
  });
  if (result.canceled || !result.filePaths.length) return null;

  const source = result.filePaths[0];
  const extension = path.extname(source).toLowerCase();
  if (![".jpg", ".jpeg", ".png"].includes(extension)) return null;
  return getBackgroundData(source);
});

ipcMain.handle("desktop:save-background-file", (_event, arrayBuffer, extension) => {
  const normalizedExtension = String(extension).toLowerCase();
  if (![".jpg", ".jpeg", ".png"].includes(normalizedExtension)) return null;

  let buffer;
  if (Buffer.isBuffer(arrayBuffer)) {
    buffer = arrayBuffer;
  } else if (arrayBuffer instanceof ArrayBuffer) {
    buffer = Buffer.from(arrayBuffer);
  } else if (ArrayBuffer.isView(arrayBuffer)) {
    buffer = Buffer.from(arrayBuffer.buffer, arrayBuffer.byteOffset, arrayBuffer.byteLength);
  } else if (arrayBuffer?.type === "Buffer" && Array.isArray(arrayBuffer.data)) {
    buffer = Buffer.from(arrayBuffer.data);
  } else {
    return null;
  }
  if (!buffer.length) return null;
  const isPng = buffer.length >= 8 &&
    buffer[0] === 0x89 && buffer.toString("ascii", 1, 4) === "PNG";
  const isJpeg = buffer.length >= 3 &&
    buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (!isPng && !isJpeg) return null;

  const destination = path.join(app.getPath("userData"), `desktop-background${normalizedExtension}`);
  fs.writeFileSync(destination, buffer);

  const settings = loadDesktopSettings();
  settings.backgroundPath = destination;
  saveDesktopSettings(settings);
  return getBackgroundData(destination);
});

ipcMain.handle("desktop:reset-background", () => {
  const settings = loadDesktopSettings();
  delete settings.backgroundPath;
  saveDesktopSettings(settings);
  return true;
});

ipcMain.handle("desktop:minimize", () => mainWindow?.minimize());
ipcMain.handle("desktop:maximize", () => {
  if (!mainWindow) return;
  if (mainWindow.isMaximized()) mainWindow.unmaximize();
  else mainWindow.maximize();
});
ipcMain.handle("desktop:close", () => {
  if (!mainWindow) return;
  if (loadDesktopSettings().closeBehavior === "exit") mainWindow.close();
  else mainWindow.hide();
});

function isXuanRealmUrl(rawUrl) {
  try {
    const url = new URL(rawUrl);
    return url.protocol === "https:" && url.hostname.toLowerCase() === WEBSITE_HOST;
  } catch {
    return false;
  }
}

function isSteamOpenIdUrl(rawUrl) {
  try {
    const url = new URL(rawUrl);
    return url.protocol === "https:" &&
      (url.hostname.toLowerCase() === STEAM_HOST ||
        url.hostname.toLowerCase() === `www.${STEAM_HOST}`);
  } catch {
    return false;
  }
}

function isSteamConnectUrl(rawUrl) {
  try {
    const url = new URL(rawUrl);
    return url.protocol === "steam:" &&
      url.hostname.toLowerCase() === "connect" &&
      /^\/?[^/]+:\d+$/.test(url.pathname);
  } catch {
    return false;
  }
}

function isAllowedRemoteUrl(rawUrl) {
  return isXuanRealmUrl(rawUrl) || isSteamOpenIdUrl(rawUrl);
}

function isLocalDesktopUrl(rawUrl) {
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "file:") return false;
    const localPath = path.normalize(fileURLToPath(url)).toLowerCase();
    return [LOADING_PAGE, ERROR_PAGE].some((page) => path.normalize(page).toLowerCase() === localPath);
  } catch {
    return false;
  }
}

function openExternalSafely(rawUrl) {
  try {
    const url = new URL(rawUrl);
    if (url.protocol === "http:" || url.protocol === "https:" || url.protocol === "mailto:") {
      shell.openExternal(url.toString());
    }
  } catch {
    // Ignore malformed URLs.
  }
}

function showErrorPage(win) {
  if (win && !win.isDestroyed() && !win.webContents.isDestroyed()) {
    win.loadFile(ERROR_PAGE).catch(() => {});
  }
}

function loadWebsite(win) {
  win.loadURL(WEBSITE_URL).catch(() => showErrorPage(win));
}

function hideDesktopDownloadButton(win) {
  if (!win || win.isDestroyed() || win.webContents.isDestroyed()) return;

  win.webContents.executeJavaScript(`
    document.documentElement.classList.add("xuanrealm-desktop");
    document.querySelectorAll(".desktop-download-button").forEach((button) => button.remove());
  `).catch(() => {});
}

function clearHealthRetryTimer() {
  if (healthRetryTimer) {
    clearTimeout(healthRetryTimer);
    healthRetryTimer = null;
  }
}

function sendConnectionStatus(kind) {
  if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.webContents.isDestroyed()) {
    mainWindow.webContents.send("desktop:connection-status", { kind });
  }
}

function scheduleHealthRetry() {
  clearHealthRetryTimer();
  if (endpointMissing) return;
  healthRetryTimer = setTimeout(() => {
    healthRetryTimer = null;
    checkHealth();
  }, HEALTH_RETRY_MS);
}

async function checkHealth() {
  if (healthCheckRunning) return;

  healthCheckRunning = true;
  sendConnectionStatus("checking");
  console.log(`[Health] Starting health check: ${HEALTH_URL}`);
  const startedAt = Date.now();
  console.log(`[Health] Request sent: ${new Date(startedAt).toISOString()}`);

  try {
    const status = await requestHealth();
    const elapsedMs = Date.now() - startedAt;
    console.log(`[Health] Request completed: ${new Date().toISOString()}`);
    console.log(`[Health] HTTP Status: ${status}; elapsed: ${elapsedMs}ms`);

    if (status === 200) {
      clearHealthRetryTimer();
      endpointMissing = false;
      sendConnectionStatus("connected");
      console.log(`[Health] Website opened successfully: ${WEBSITE_URL}`);
      if (mainWindow && !mainWindow.isDestroyed()) {
        loadWebsite(mainWindow);
      }
      return;
    }

    if (status === 404) {
      clearHealthRetryTimer();
      endpointMissing = true;
      sendConnectionStatus("not-found");
      return;
    }

    sendConnectionStatus("waking");
    scheduleHealthRetry();
  } catch (error) {
    const elapsedMs = Date.now() - startedAt;
    console.log(`[Health] Request completed: ${new Date().toISOString()}; elapsed: ${elapsedMs}ms`);
    logHealthError(error);
    if (error?.code === "HEALTH_TIMEOUT") {
      sendConnectionStatus("timeout");
    } else {
      sendConnectionStatus(endpointMissing ? "not-found" : "waking");
    }
    if (!endpointMissing) scheduleHealthRetry();
  } finally {
    healthCheckRunning = false;
  }
}

function requestHealth() {
  return new Promise((resolve, reject) => {
    let settled = false;
    let timedOut = false;
    let request;

    const timeout = setTimeout(() => {
      timedOut = true;
      console.log(`[Health] timeout: ${HEALTH_TIMEOUT_MS}ms`);
      if (!settled) {
        settled = true;
        request?.abort();
        if (healthCheckRequest === request) healthCheckRequest = null;
        const error = new Error(`Health check timed out after ${HEALTH_TIMEOUT_MS}ms`);
        error.code = "HEALTH_TIMEOUT";
        reject(error);
      }
    }, HEALTH_TIMEOUT_MS);

    try {
      request = net.request({
        method: "GET",
        url: HEALTH_URL,
        redirect: "follow",
        session: session.fromPartition(SESSION_PARTITION)
      });
      healthCheckRequest = request;
    } catch (error) {
      clearTimeout(timeout);
      reject(error);
      return;
    }

    request.on("response", (response) => {
      if (settled) {
        response.resume();
        return;
      }
      settled = true;
      clearTimeout(timeout);
      if (healthCheckRequest === request) healthCheckRequest = null;
      response.resume();
      resolve(response.statusCode);
    });

    request.on("abort", () => {
      if (!timedOut && !settled) {
        settled = true;
        clearTimeout(timeout);
        if (healthCheckRequest === request) healthCheckRequest = null;
        const error = new Error("Health check request was aborted");
        error.code = "HEALTH_ABORTED";
        reject(error);
      }
    });

    request.on("error", (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      if (healthCheckRequest === request) healthCheckRequest = null;
      reject(error);
    });

    request.end();
  });
}

function logHealthError(error) {
  const code = error?.code || error?.errno || "UNKNOWN";
  const message = error?.message || String(error);
  const combined = `${code} ${message}`.toUpperCase();

  if (/NAME_NOT_RESOLVED|DNS|ENOTFOUND|EAI_AGAIN/.test(combined)) {
    console.error(`[Health] DNS error: ${code} ${message}`);
  } else if (/CERT|TLS|SSL|ERR_SSL/.test(combined)) {
    console.error(`[Health] TLS / certificate error: ${code} ${message}`);
  } else if (/HEALTH_TIMEOUT/.test(combined)) {
    console.error(`[Health] Request timeout: ${code} ${message}`);
  } else {
    console.error(`[Health] Network connection error: ${code} ${message}`);
  }
}

function startColdStart(win) {
  clearHealthRetryTimer();
  endpointMissing = false;
  win.loadFile(LOADING_PAGE).then(() => {
    checkHealth();
  }).catch(() => showErrorPage(win));
}

function configureMainWindowNavigation(win) {
  win.webContents.on("did-finish-load", () => {
    if (isXuanRealmUrl(win.webContents.getURL())) hideDesktopDownloadButton(win);
  });

  win.webContents.on("will-navigate", (event, url) => {
    if (isLocalDesktopUrl(url)) return;

    if (url.startsWith("file:")) {
      event.preventDefault();
      return;
    }

    if (isSteamConnectUrl(url)) {
      event.preventDefault();
      shell.openExternal(url);
      return;
    }

    if (!isXuanRealmUrl(url) && url !== WEBSITE_URL) {
      event.preventDefault();
      openExternalSafely(url);
    }
  });

  win.webContents.on("did-fail-load", (_event, errorCode, errorDescription, validatedURL, isMainFrame) => {
    if (!isMainFrame || errorCode === -3) return;
    if (validatedURL && isAllowedRemoteUrl(validatedURL)) showErrorPage(win);
  });

  win.webContents.on("render-process-gone", (_event, details) => {
    if (details.reason !== "clean-exit") showErrorPage(win);
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isSteamConnectUrl(url)) {
      shell.openExternal(url);
      return { action: "deny" };
    }

    const steamFlow =
      isSteamOpenIdUrl(url) ||
      (isXuanRealmUrl(url) &&
        (url.includes("/auth/steam") || url.includes("/auth/steam/callback") || url.includes("/auth/complete")));

    if (!steamFlow) {
      openExternalSafely(url);
      return { action: "deny" };
    }

    return {
      action: "allow",
      overrideBrowserWindowOptions: {
        width: 520,
        height: 720,
        title: "Steam Login",
        icon: path.join(__dirname, "assets", "icon.ico"),
        webPreferences: commonWebPreferences({
          partition: SESSION_PARTITION,
          preload: undefined
        })
      }
    };
  });

  win.webContents.on("did-create-window", (popupWindow) => {
    configurePopupWindow(popupWindow);
  });
}

function configurePopupWindow(popupWindow) {
  popupWindow.webContents.on("will-navigate", (event, url) => {
    if (isXuanRealmUrl(url) || isSteamOpenIdUrl(url)) return;

    event.preventDefault();
    openExternalSafely(url);
  });

  popupWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isXuanRealmUrl(url) || isSteamOpenIdUrl(url)) {
      return { action: "allow" };
    }

    openExternalSafely(url);
    return { action: "deny" };
  });
}

function createMainWindow() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.show();
    mainWindow.focus();
    return;
  }

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1000,
    minHeight: 650,
    title: "玄域 XuanRealm",
    icon: path.join(__dirname, "assets", "icon.ico"),
    backgroundColor: "#10111B",
    autoHideMenuBar: true,
    frame: false,
    webPreferences: commonWebPreferences({
      partition: SESSION_PARTITION
    })
  });

  mainWindow.removeMenu();
  configureMainWindowNavigation(mainWindow);
  mainWindow.webContents.on("did-finish-load", () => {
    if (latestUpdateStatus) {
      mainWindow.webContents.send("desktop:update-status", latestUpdateStatus);
    }
  });
  startColdStart(mainWindow);
  configureAutoUpdater();

  mainWindow.on("closed", () => {
    clearHealthRetryTimer();
    healthCheckRequest?.abort();
    mainWindow = null;
  });
}

ipcMain.handle("desktop:reload", () => {
  if (mainWindow && !mainWindow.isDestroyed()) startColdStart(mainWindow);
});

ipcMain.handle("desktop:retry-health", () => {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  endpointMissing = false;
  clearHealthRetryTimer();
  checkHealth();
});

ipcMain.handle("desktop:check-for-updates", () => {
  if (!app.isPackaged) return;
  autoUpdater.checkForUpdates().catch((error) => {
    sendUpdateStatus("error", { message: error?.message || String(error) });
  });
});

ipcMain.handle("desktop:download-update", () => {
  sendUpdateStatus("downloading", { percent: 0 });
  autoUpdater.downloadUpdate().catch((error) => {
    sendUpdateStatus("error", { message: error?.message || String(error) });
  });
});

ipcMain.handle("desktop:install-update", () => {
  autoUpdater.quitAndInstall(true, true);
});
