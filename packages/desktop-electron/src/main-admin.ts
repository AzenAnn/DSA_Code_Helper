import * as path from 'path';
import { app, BrowserWindow } from 'electron';
import { bootstrapEngine, createAppWindow } from './appBootstrap';
import { registerCommonIpc } from './ipcCommon';
import { registerAdminIpc, type AdminIpcHandle } from './ipcAdmin';

const APP_TITLE = 'DSA 上机备考控制台 · 管理员专用';

// Isolate app identity, userData, and single-instance lock from DSA-User.exe
app.setName('DSA-Code-Helper-Admin');
app.setPath('userData', path.join(app.getPath('appData'), 'DSA-Code-Helper-Admin'));

let mainWindow: BrowserWindow | null = null;
let adminIpc: AdminIpcHandle | null = null;
let ipcInitialized = false;
let isQuitting = false;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    const engine = await bootstrapEngine('admin');

    if (!ipcInitialized) {
      registerCommonIpc(engine, 'admin');
      adminIpc = registerAdminIpc(engine, () => mainWindow);
      ipcInitialized = true;
    }

    mainWindow = await createAppWindow('admin', APP_TITLE);
    mainWindow.on('closed', () => {
      mainWindow = null;
    });

    app.on('activate', async () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        mainWindow = await createAppWindow('admin', APP_TITLE);
        mainWindow.on('closed', () => {
          mainWindow = null;
        });
      }
    });
  });

  app.on('before-quit', (event) => {
    if (isQuitting || !adminIpc) return;
    isQuitting = true;
    event.preventDefault();
    adminIpc
      .stopServer()
      .catch(() => undefined)
      .finally(() => {
        app.quit();
      });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
