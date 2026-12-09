import * as path from 'path';
import { app, BrowserWindow } from 'electron';
import { bootstrapEngine, createAppWindow } from './appBootstrap';
import { registerCommonIpc } from './ipcCommon';
import { registerUserIpc, type UserIpcHandle } from './ipcUser';

// NOTE: DSA-User.exe MUST NEVER import ipcAdmin or @dsa/server.

const APP_TITLE = 'DSA 上机备考助手 · 学生端';

// Isolate app identity, userData, and single-instance lock from DSA-Admin.exe
app.setName('DSA-Code-Helper-User');
app.setPath('userData', path.join(app.getPath('appData'), 'DSA-Code-Helper-User'));

let mainWindow: BrowserWindow | null = null;
let userIpc: UserIpcHandle | null = null;
let ipcInitialized = false;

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
    const engine = await bootstrapEngine('user');

    if (!ipcInitialized) {
      registerCommonIpc(engine, 'user');
      userIpc = registerUserIpc(engine, () => mainWindow);
      ipcInitialized = true;
    }

    mainWindow = await createAppWindow('user', APP_TITLE);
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
