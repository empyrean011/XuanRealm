# XuanRealm Desktop

XuanRealm Windows desktop MVP. It loads the existing Render website directly and does not contain or modify the ASP.NET Core website.

## Run

Requires Node.js LTS.

```powershell
cd desktop
npm install
npm start
```

The application uses the persistent Electron session partition `persist:xuanrealm`.

The desktop assets include `assets/xr-favicon.svg`, copied from the existing website favicon. Windows packaging continues to use `assets/icon.ico` because electron-builder requires a Windows ICO for the installer/application icon.

## Cold-start connection

On startup, the desktop client checks `https://xuanrealm.onrender.com/healthz` before loading the website. It shows a local loading page while the server is waking and retries every five seconds. The Retry Now button performs an immediate check. A health endpoint HTTP 404 is reported as a missing endpoint rather than retried automatically.

The health request uses Electron's main-process network API and a 60-second single-request timeout. It uses the same `persist:xuanrealm` session partition as the desktop window and waits five seconds before scheduling another check after failure or timeout.

## Windows installer

Build the Windows NSIS installer from the `desktop` directory:

```powershell
npm install
npm run build
```

The installer is written to `desktop/dist/XuanRealm-Setup.exe` and supports a per-user installation, custom install location, desktop shortcut, and Start menu shortcut. Do not commit `node_modules/` or `dist/`.
