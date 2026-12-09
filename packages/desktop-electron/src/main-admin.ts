import * as fs from 'fs';
import * as path from 'path';
import { app, BrowserWindow, dialog } from 'electron';
import {
  bootstrapEngine,
  createAppWindow,
  createSplashWindow,
  resolveDataDir,
  updateSplashStatus,
} from './appBootstrap';
import { registerCommonIpc } from './ipcCommon';
import { registerAdminIpc, type AdminIpcHandle } from './ipcAdmin';

const APP_TITLE = 'DSA 上机备考控制台 · 管理员专用';

// Isolate app identity, userData, and single-instance lock from DSA-User.exe
app.setName('DSA-Code-Helper-Admin');
app.setPath('userData', path.join(app.getPath('appData'), 'DSA-Code-Helper-Admin'));

let mainWindow: BrowserWindow | null = null;
let splashWindow: BrowserWindow | null = null;
let adminIpc: AdminIpcHandle | null = null;
let ipcInitialized = false;
let isQuitting = false;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const target = mainWindow || splashWindow;
    if (target && !target.isDestroyed()) {
      if (target.isMinimized()) target.restore();
      target.focus();
    }
  });

  app.whenReady().then(async () => {
    splashWindow = createSplashWindow('admin', APP_TITLE);
    try {
      const engine = await bootstrapEngine('admin', (msg) => {
        updateSplashStatus(splashWindow, msg);
      });

      if (!ipcInitialized) {
        registerCommonIpc(engine, 'admin');
        adminIpc = registerAdminIpc(engine, () => mainWindow);
        ipcInitialized = true;
      }

      const closeSplash = () => {
        if (splashWindow && !splashWindow.isDestroyed()) {
          splashWindow.close();
        }
        splashWindow = null;
      };

      mainWindow = await createAppWindow('admin', APP_TITLE);
      if (mainWindow.isVisible()) {
        closeSplash();
      } else {
        mainWindow.once('ready-to-show', closeSplash);
      }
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
    } catch (err) {
      const detail = err instanceof Error ? err.stack || err.message : String(err);
      try {
        const logPath = path.join(resolveDataDir('admin'), 'startup-error.log');
        fs.mkdirSync(path.dirname(logPath), { recursive: true });
        fs.writeFileSync(logPath, `[${new Date().toISOString()}]\n${detail}\n`, 'utf8');
      } catch {
        // ignore log write failure
      }
      if (splashWindow && !splashWindow.isDestroyed()) {
        splashWindow.close();
        splashWindow = null;
      }
      dialog.showErrorBox('DSA 管理控制台启动失败', detail);
      app.quit();
    }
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
