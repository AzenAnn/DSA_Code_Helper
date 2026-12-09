import * as fs from 'fs';
import * as path from 'path';
import { app, BrowserWindow, Menu } from 'electron';
import { createEngine, findProjectRoot, type DsaEngine } from '@dsa/core';
import type { AppMode } from './ipcCommon';

async function isDir(targetPath: string): Promise<boolean> {
  try {
    return (await fs.promises.stat(targetPath)).isDirectory();
  } catch {
    return false;
  }
}

function isWritableDirSync(dirPath: string): boolean {
  try {
    fs.mkdirSync(dirPath, { recursive: true });
    fs.accessSync(dirPath, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

async function copyDirRecursive(srcDir: string, destDir: string): Promise<void> {
  await fs.promises.mkdir(destDir, { recursive: true });
  const entries = await fs.promises.readdir(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      await copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      await fs.promises.copyFile(srcPath, destPath);
    }
  }
}

export function resolveDataDir(mode: AppMode): string {
  if (!app.isPackaged) {
    return findProjectRoot(path.resolve(__dirname, '../../..'));
  }

  const portableDir = process.env.PORTABLE_EXECUTABLE_DIR;
  if (portableDir && portableDir.trim().length > 0) {
    const candidate = path.join(
      portableDir.trim(),
      mode === 'admin' ? 'DSA-Admin-Data' : 'DSA-User-Data'
    );
    if (isWritableDirSync(candidate)) {
      return candidate;
    }
  }

  return path.join(app.getPath('userData'), 'data');
}

export async function bootstrapEngine(mode: AppMode): Promise<DsaEngine> {
  const dataDir = resolveDataDir(mode);
  await fs.promises.mkdir(dataDir, { recursive: true });

  const bankDir = path.join(dataDir, 'bank');
  const workspaceDir = path.join(dataDir, 'workspace');
  let seededBank = false;

  if (app.isPackaged && !(await isDir(bankDir))) {
    const bundledBankDir = path.join(process.resourcesPath, 'bank');
    if (await isDir(bundledBankDir)) {
      await copyDirRecursive(bundledBankDir, bankDir);
      seededBank = true;
    }
  }

  const engine = createEngine(dataDir);

  if (seededBank || ((await isDir(bankDir)) && !(await isDir(workspaceDir)))) {
    try {
      await engine.sync.syncNow();
    } catch (err) {
      console.warn(
        `[appBootstrap] Initial sync skipped or failed: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  }

  return engine;
}

export function resolveIconPath(mode: AppMode): string | undefined {
  const ext = process.platform === 'win32' ? 'ico' : 'png';
  const fileName = mode === 'admin' ? `icon-admin.${ext}` : `icon-user.${ext}`;
  const candidates = [
    path.resolve(__dirname, '../assets', fileName),
    path.resolve(__dirname, '../assets', mode === 'admin' ? 'icon-admin.png' : 'icon-user.png'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      return p;
    }
  }
  return undefined;
}

export async function loadRenderer(win: BrowserWindow, mode: AppMode): Promise<void> {
  const devUrl = process.env.DSA_UI_DEV_URL?.trim();
  if (devUrl) {
    const parsed = new URL(devUrl);
    parsed.searchParams.set('mode', mode);
    await win.loadURL(parsed.toString());
    return;
  }

  const htmlPath = app.isPackaged
    ? path.join(process.resourcesPath, 'ui', 'index.html')
    : path.resolve(__dirname, '../../desktop-ui/dist/index.html');

  await win.loadFile(htmlPath, { query: { mode } });
}

export async function createAppWindow(mode: AppMode, title: string): Promise<BrowserWindow> {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 680,
    title,
    icon: resolveIconPath(mode),
    autoHideMenuBar: true,
    show: false,
    backgroundColor: '#0f172a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (app.isPackaged) {
    Menu.setApplicationMenu(null);
  }

  win.once('ready-to-show', () => {
    win.show();
  });

  await loadRenderer(win, mode);
  return win;
}
