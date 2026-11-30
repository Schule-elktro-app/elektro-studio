const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');

let autoUpdater = null;
try {
  autoUpdater = require('electron-updater').autoUpdater;
} catch (err) {
  autoUpdater = null;
}

const APP_TITLE = 'Elektro Studio';
let mainWindow = null;

// Ensure single instance so user never opens two conflicting copies
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
}

function getWorkspacePaths() {
  const userDataDir = app.getPath('userData');
  return {
    dir: userDataDir,
    primary: path.join(userDataDir, 'workspace.json'),
    temp: path.join(userDataDir, 'workspace.tmp.json'),
    backup: path.join(userDataDir, 'workspace.backup.json')
  };
}

function sendUpdateStatus(status, extra = {}) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('update:status', { status, ...extra });
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1024,
    minHeight: 700,
    title: APP_TITLE,
    icon: path.join(__dirname, 'assets', 'icon.ico'),
    autoHideMenuBar: true,
    backgroundColor: '#cbd5e1',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'app', 'index.html'));
  mainWindow.maximize();

  mainWindow.on('page-title-updated', (e) => {
    e.preventDefault();
    mainWindow.setTitle(`${APP_TITLE} v${app.getVersion()}`);
  });
}

function setupAutoUpdater() {
  if (!autoUpdater) return;
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('checking-for-update', () => {
    sendUpdateStatus('checking', { message: 'Suche nach neuer Version...' });
  });
  autoUpdater.on('update-available', (info) => {
    sendUpdateStatus('available', {
      version: info.version,
      releaseDate: info.releaseDate,
      message: `Neue Version v${info.version} verfügbar!`
    });
  });
  autoUpdater.on('update-not-available', (info) => {
    sendUpdateStatus('not-available', {
      version: info?.version || app.getVersion(),
      message: `Elektro Studio v${app.getVersion()} ist auf dem neuesten Stand.`
    });
  });
  autoUpdater.on('download-progress', (prog) => {
    sendUpdateStatus('progress', {
      percent: Math.round(prog.percent || 0),
      message: `Lade Update herunter... (${Math.round(prog.percent || 0)}%)`
    });
  });
  autoUpdater.on('update-downloaded', (info) => {
    sendUpdateStatus('downloaded', {
      version: info.version,
      message: `Update v${info.version} heruntergeladen! Bereit zum Installieren.`
    });
  });
  autoUpdater.on('error', (err) => {
    sendUpdateStatus('error', {
      message: err?.message || 'Update-Server nicht erreichbar (Internet/GitHub prüfen oder manuell herunterladen).'
    });
  });
}

app.whenReady().then(() => {
  app.setName(APP_TITLE);
  createWindow();
  setupAutoUpdater();

  // Check silently for updates 4 seconds after start when packaged
  if (app.isPackaged && autoUpdater) {
    setTimeout(() => {
      autoUpdater.checkForUpdates().catch(() => {});
    }, 4000);
  }

  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// ---------------------------------------------------------------------------
// PERSISTENT FILE STORAGE IN %APPDATA%\Elektro Studio\workspace.json
// ---------------------------------------------------------------------------
ipcMain.handle('storage:load', async () => {
  const paths = getWorkspacePaths();
  try {
    if (fs.existsSync(paths.primary)) {
      const raw = fs.readFileSync(paths.primary, 'utf8');
      JSON.parse(raw); // Verify valid JSON
      return { ok: true, data: raw, path: paths.primary };
    }
  } catch (e) {
    // Fallback to backup if primary was somehow corrupted
  }
  try {
    if (fs.existsSync(paths.backup)) {
      const rawBak = fs.readFileSync(paths.backup, 'utf8');
      JSON.parse(rawBak);
      return { ok: true, data: rawBak, path: paths.backup };
    }
  } catch (e) {}
  return { ok: true, data: null, path: paths.primary };
});

ipcMain.handle('storage:save', async (_event, jsonStr) => {
  const paths = getWorkspacePaths();
  try {
    fs.mkdirSync(paths.dir, { recursive: true });
    if (fs.existsSync(paths.primary)) {
      try {
        fs.copyFileSync(paths.primary, paths.backup);
      } catch (e) {}
    }
    fs.writeFileSync(paths.temp, jsonStr, 'utf8');
    fs.renameSync(paths.temp, paths.primary);
    return { ok: true, path: paths.primary };
  } catch (err) {
    return { ok: false, error: err?.message || 'Save failed' };
  }
});

ipcMain.handle('storage:openDataDir', async () => {
  const paths = getWorkspacePaths();
  fs.mkdirSync(paths.dir, { recursive: true });
  await shell.openPath(paths.dir);
  return paths.dir;
});

// ---------------------------------------------------------------------------
// APP INFO & HYBRID UPDATES (AUTO-UPDATER + MANUAL INSTALLER FILE)
// ---------------------------------------------------------------------------
ipcMain.handle('app:getInfo', () => {
  const pkgPath = path.join(__dirname, 'package.json');
  let repoUrl = 'https://github.com/Schule-elktro-app/elektro-studio/releases';
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    const pub = pkg?.build?.publish?.[0];
    if (pub && pub.owner && pub.repo) {
      repoUrl = `https://github.com/${pub.owner}/${pub.repo}/releases`;
    }
  } catch (e) {}
  return {
    name: APP_TITLE,
    version: app.getVersion(),
    isPackaged: app.isPackaged,
    userDataPath: getWorkspacePaths().dir,
    releasesUrl: repoUrl
  };
});

ipcMain.handle('update:check', async () => {
  if (!app.isPackaged) {
    sendUpdateStatus('dev', {
      version: app.getVersion(),
      message: 'Entwicklungsmodus: Auto-Update ist in der gebauten .exe aktiv. Du kannst Updates auch manuell herunterladen!'
    });
    return { ok: false, dev: true };
  }
  if (!autoUpdater) {
    sendUpdateStatus('error', { message: 'electron-updater ist nicht verfügbar.' });
    return { ok: false };
  }
  try {
    await autoUpdater.checkForUpdates();
    return { ok: true };
  } catch (err) {
    sendUpdateStatus('error', { message: err?.message || 'Fehler bei der Update-Suche.' });
    return { ok: false };
  }
});

ipcMain.handle('update:download', async () => {
  if (!autoUpdater || !app.isPackaged) return { ok: false };
  try {
    await autoUpdater.downloadUpdate();
    return { ok: true };
  } catch (err) {
    sendUpdateStatus('error', { message: err?.message || 'Download fehlgeschlagen.' });
    return { ok: false };
  }
});

ipcMain.handle('update:install', () => {
  if (autoUpdater && app.isPackaged) {
    autoUpdater.quitAndInstall(false, true);
  }
});

ipcMain.handle('update:openReleases', async (_event, customUrl) => {
  const pkgPath = path.join(__dirname, 'package.json');
  let targetUrl = customUrl || 'https://github.com/Schule-elktro-app/elektro-studio/releases';
  if (!customUrl) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      const pub = pkg?.build?.publish?.[0];
      if (pub && pub.owner && pub.repo) {
        targetUrl = `https://github.com/${pub.owner}/${pub.repo}/releases`;
      }
    } catch (e) {}
  }
  await shell.openExternal(targetUrl);
  return { ok: true };
});

ipcMain.handle('update:manualFile', async () => {
  const res = await dialog.showOpenDialog(mainWindow, {
    title: 'Heruntergeladene Elektro Studio Update-Datei (.exe) auswählen',
    filters: [
      { name: 'Elektro Studio Setup / Portable (.exe)', extensions: ['exe'] }
    ],
    properties: ['openFile']
  });
  if (res.canceled || !res.filePaths || res.filePaths.length === 0) {
    return { ok: false, canceled: true };
  }
  const exePath = res.filePaths[0];
  await shell.openPath(exePath);
  return { ok: true, path: exePath };
});
