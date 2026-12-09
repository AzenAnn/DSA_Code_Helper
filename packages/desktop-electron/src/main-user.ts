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
import { registerUserIpc, type UserIpcHandle } from './ipcUser';

// NOTE: DSA-User.exe MUST NEVER import ipcAdmin or @dsa/server.

const APP_TITLE = 'DSA 上机备考助手 · 学生端';

// Isolate app identity, userData, and single-instance lock from DSA-Admin.exe
app.setName('DSA-Code-Helper-User');
app.setPath('userData', path.join(app.getPath('appData'), 'DSA-Code-Helper-User'));

let mainWindow: BrowserWindow | null = null;
let splashWindow: BrowserWindow | null = null;
let userIpc: UserIpcHandle | null = null;
let ipcInitialized = false;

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
    splashWindow = createSplashWindow('user', APP_TITLE);
    try {
      const engine = await bootstrapEngine('user', (msg) => {
        updateSplashStatus(splashWindow, msg);
      });

      if (!ipcInitialized) {
        registerCommonIpc(engine, 'user');
        userIpc = registerUserIpc(engine, () => mainWindow);
        ipcInitialized = true;
      }

      const closeSplash = () => {
        if (splashWindow && !splashWindow.isDestroyed()) {
          splashWindow.close();
        }
        splashWindow = null;
      };

      mainWindow = await createAppWindow('user', APP_TITLE);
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
          mainWindow = await createAppWindow('user', APP_TITLE);
          mainWindow.on('closed', () => {
            mainWindow = null;
          });
        }
      });
    } catch (err) {
      const detail = err instanceof Error ? err.stack || err.message : String(err);
      try {
        const logPath = path.join(resolveDataDir('user'), 'startup-error.log');
        fs.mkdirSync(path.dirname(logPath), { recursive: true });
        fs.writeFileSync(logPath, `[${new Date().toISOString()}]\n${detail}\n`, 'utf8');
      } catch {
        // ignore log write failure
      }
      if (splashWindow && !splashWindow.isDestroyed()) {
        splashWindow.close();
        splashWindow = null;
      }
      dialog.showErrorBox('DSA 上机助手启动失败', detail);
      app.quit();
    }
  });

  app.on('before-quit', async () => {
    if (userIpc) {
      await userIpc.dispose().catch(() => undefined);
    }
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
