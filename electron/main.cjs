const { app, BrowserWindow, ipcMain, screen, Tray, Menu, nativeImage } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

const APP_NAME = 'Cross Air X Evolution 3D';
const DEV_URL = process.env.VITE_DEV_SERVER_URL;
const isDev = Boolean(DEV_URL);

app.setName(APP_NAME);
if (process.platform === 'win32') app.setAppUserModelId('de.crossairx.evolution3d');

let editorWindow = null;
let overlayWindow = null;
let tray = null;
let isQuitting = false;

/** @type {{ visible: boolean, size: number, svg: string }} */
let overlayState = { visible: false, size: 128, svg: '' };

function resolveIcon() {
  const candidates = [
    path.join(__dirname, '..', 'build', 'icon.png'),
    path.join(__dirname, '..', 'public', 'icon-512.png'),
  ];
  return candidates.find((candidate) => fs.existsSync(candidate));
}

function clampNumber(value, min, max, fallback) {
  const numeric = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  return Math.min(max, Math.max(min, numeric));
}

function sanitizeOverlayPayload(payload) {
  const source = payload && typeof payload === 'object' ? payload : {};
  return {
    visible: source.visible === true,
    size: Math.round(clampNumber(source.size, 24, 480, overlayState.size)),
    svg: typeof source.svg === 'string' && source.svg.length <= 30000 ? source.svg : overlayState.svg,
  };
}

function createEditorWindow() {
  const icon = resolveIcon();
  editorWindow = new BrowserWindow({
    width: 1500,
    height: 940,
    minWidth: 1140,
    minHeight: 720,
    show: false,
    backgroundColor: '#05060c',
    title: APP_NAME,
    icon,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      spellcheck: false,
    },
  });

  editorWindow.once('ready-to-show', () => editorWindow?.show());
  editorWindow.on('closed', () => {
    editorWindow = null;
    if (!isQuitting) app.quit();
  });
  editorWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) {
      require('electron').shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  if (isDev) {
    editorWindow.loadURL(DEV_URL);
  } else {
    editorWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

function overlayBounds() {
  return screen.getPrimaryDisplay().bounds;
}

function applyOverlayBounds() {
  if (!overlayWindow || overlayWindow.isDestroyed()) return;
  const bounds = overlayBounds();
  overlayWindow.setBounds(bounds);
}

function createOverlayWindow() {
  if (overlayWindow && !overlayWindow.isDestroyed()) return overlayWindow;

  overlayWindow = new BrowserWindow({
    ...overlayBounds(),
    transparent: true,
    frame: false,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    focusable: false,
    alwaysOnTop: true,
    hasShadow: false,
    show: false,
    backgroundColor: '#00000000',
    title: 'Crosshair Overlay',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      backgroundThrottling: false,
      spellcheck: false,
    },
  });

  overlayWindow.setIgnoreMouseEvents(true, { forward: false });
  overlayWindow.setAlwaysOnTop(true, 'screen-saver');
  overlayWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  overlayWindow.setContentProtection(false);

  overlayWindow.on('closed', () => {
    overlayWindow = null;
    if (overlayState.visible) {
      overlayState = { ...overlayState, visible: false };
      notifyEditorVisibility(false);
      refreshTrayMenu();
    }
  });

  const ready = () => {
    if (!overlayWindow || overlayWindow.isDestroyed()) return;
    overlayWindow.setAlwaysOnTop(true, 'screen-saver');
    sendOverlayState();
    if (overlayState.visible) {
      overlayWindow.showInactive();
    } else {
      overlayWindow.hide();
    }
  };

  overlayWindow.once('ready-to-show', ready);
  overlayWindow.webContents.on('did-finish-load', ready);
  overlayWindow.loadFile(path.join(__dirname, '..', 'dist', 'overlay.html'));
  return overlayWindow;
}

function sendOverlayState() {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.webContents.send('overlay:update', overlayState);
  }
}

function notifyEditorVisibility(visible) {
  if (editorWindow && !editorWindow.isDestroyed()) {
    editorWindow.webContents.send('overlay:visibility', visible);
  }
}

function setOverlay(payload) {
  overlayState = sanitizeOverlayPayload(payload);
  if (overlayState.visible) {
    const win = createOverlayWindow();
    applyOverlayBounds();
    win.setAlwaysOnTop(true, 'screen-saver');
    if (win.isVisible()) {
      sendOverlayState();
    } else {
      // Show once the overlay page has rendered its content.
      if (win.webContents.isLoading()) {
        sendOverlayState();
      } else {
        sendOverlayState();
        win.showInactive();
      }
    }
  } else if (overlayWindow && !overlayWindow.isDestroyed()) {
    sendOverlayState();
    overlayWindow.hide();
  }
  refreshTrayMenu();
  return { visible: overlayState.visible };
}

function toggleOverlayFromTray() {
  overlayState = { ...overlayState, visible: !overlayState.visible };
  if (overlayState.visible) {
    const win = createOverlayWindow();
    if (!win.webContents.isLoading()) {
      sendOverlayState();
      win.showInactive();
    }
  } else if (overlayWindow && !overlayWindow.isDestroyed()) {
    sendOverlayState();
    overlayWindow.hide();
  }
  notifyEditorVisibility(overlayState.visible);
  refreshTrayMenu();
}

function showEditor() {
  if (!editorWindow) return;
  if (editorWindow.isMinimized()) editorWindow.restore();
  editorWindow.show();
  editorWindow.focus();
}

function refreshTrayMenu() {
  if (!tray) return;
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: 'Cross Air X öffnen', click: showEditor },
      { type: 'separator' },
      {
        label: 'Crosshair-Overlay anzeigen',
        type: 'checkbox',
        checked: overlayState.visible,
        click: toggleOverlayFromTray,
      },
      { type: 'separator' },
      {
        label: 'Beenden',
        click: () => {
          isQuitting = true;
          app.quit();
        },
      },
    ]),
  );
}

function createTray() {
  const iconPath = resolveIcon();
  if (!iconPath) return;
  let image = nativeImage.createFromPath(iconPath);
  if (image.isEmpty()) return;
  image = image.resize({ width: 32, height: 32, quality: 'best' });
  tray = new Tray(image);
  tray.setToolTip(APP_NAME);
  tray.on('click', showEditor);
  refreshTrayMenu();
}

ipcMain.handle('overlay:set', (_event, payload) => setOverlay(payload));
ipcMain.handle('overlay:get-state', () => overlayState);

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', showEditor);
  app.whenReady().then(() => {
    createEditorWindow();
    createTray();
    screen.on('display-metrics-changed', applyOverlayBounds);
    screen.on('display-added', applyOverlayBounds);
    screen.on('display-removed', applyOverlayBounds);
  });

  app.on('before-quit', () => {
    isQuitting = true;
    if (tray) {
      tray.destroy();
      tray = null;
    }
    if (overlayWindow && !overlayWindow.isDestroyed()) {
      overlayWindow.destroy();
      overlayWindow = null;
    }
  });

  app.on('window-all-closed', () => {
    app.quit();
  });

  app.on('activate', () => {
    if (!editorWindow) createEditorWindow();
    else showEditor();
  });
}
