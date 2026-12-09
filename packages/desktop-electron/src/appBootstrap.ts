import * as fs from 'fs';
import * as path from 'path';
import { execFile } from 'child_process';
import { app, BrowserWindow, Menu } from 'electron';
import { createEngine, findProjectRoot, type DsaEngine } from '@dsa/core';
import type { AppMode } from './ipcCommon';

interface BundledBankMeta {
  bank_version?: string;
  mode?: string;
  problem_count?: number;
  file_count?: number;
  built_at?: string;
}

async function isDir(targetPath: string): Promise<boolean> {
  try {
    return (await fs.promises.stat(targetPath)).isDirectory();
  } catch {
    return false;
  }
}

async function isFile(targetPath: string): Promise<boolean> {
  try {
    return (await fs.promises.stat(targetPath)).isFile();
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

async function readJsonSafe<T>(filePath: string): Promise<T | null> {
  try {
    const raw = await fs.promises.readFile(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function compareSemver(a: string, b: string): number {
  const pa = a.split(/[^0-9]+/).filter(Boolean).map((n) => parseInt(n, 10) || 0);
  const pb = b.split(/[^0-9]+/).filter(Boolean).map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const va = pa[i] ?? 0;
    const vb = pb[i] ?? 0;
    if (va !== vb) return va > vb ? 1 : -1;
  }
  return 0;
}

function extractTarGz(archivePath: string, destDir: string): Promise<void> {
  return new Promise((resolve, reject) => {
    fs.mkdirSync(destDir, { recursive: true });
    const tarCmd = process.platform === 'win32' ? 'tar.exe' : 'tar';
    execFile(
      tarCmd,
      ['-xzf', archivePath, '-C', destDir],
      { windowsHide: true, maxBuffer: 16 * 1024 * 1024 },
      (err, _stdout, stderr) => {
        if (err) {
          reject(new Error(`解压题库失败 (${tarCmd}): ${stderr || err.message}`));
          return;
        }
        resolve();
      }
    );
  });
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

export function createSplashWindow(mode: AppMode, title: string): BrowserWindow {
  const accent = mode === 'admin' ? '#f59e0b' : '#6366f1';
  const badge = mode === 'admin' ? '管理员专用版' : '学生端 · 离线/校园网双模';
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: #0f172a;
    color: #f1f5f9;
    font-family: "Microsoft YaHei UI", "Segoe UI", sans-serif;
    height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border: 1px solid #1e293b;
    border-radius: 12px;
    user-select: none;
    overflow: hidden;
  }
  .badge {
    font-size: 11px;
    font-weight: 600;
    color: ${accent};
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.12);
    padding: 3px 10px;
    border-radius: 999px;
    margin-bottom: 12px;
  }
  h1 { font-size: 20px; font-weight: 700; letter-spacing: 0.5px; margin-bottom: 10px; }
  #status { font-size: 13px; color: #94a3b8; margin-bottom: 18px; min-height: 20px; }
  .bar-wrap { width: 280px; height: 5px; background: #1e293b; border-radius: 999px; overflow: hidden; }
  .bar {
    width: 45%;
    height: 100%;
    background: ${accent};
    border-radius: 999px;
    animation: slide 1.2s ease-in-out infinite;
  }
  @keyframes slide {
    0% { transform: translateX(-110%); }
    100% { transform: translateX(260%); }
  }
</style>
</head>
<body>
  <div class="badge">${badge}</div>
  <h1>${title}</h1>
  <div id="status">正在启动引擎...</div>
  <div class="bar-wrap"><div class="bar"></div></div>
</body>
</html>`;

  const splash = new BrowserWindow({
    width: 420,
    height: 210,
    frame: false,
    resizable: false,
    center: true,
    alwaysOnTop: false,
    show: true,
    backgroundColor: '#0f172a',
    icon: resolveIconPath(mode),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  void splash.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
  return splash;
}

export function updateSplashStatus(splash: BrowserWindow | null, message: string): void {
  if (!splash || splash.isDestroyed()) return;
  const safe = JSON.stringify(message);
  void splash.webContents
    .executeJavaScript(`var el=document.getElementById('status'); if(el) el.textContent=${safe};`)
    .catch(() => undefined);
}

export async function bootstrapEngine(
  mode: AppMode,
  onStatus?: (message: string) => void
): Promise<DsaEngine> {
  const dataDir = resolveDataDir(mode);
  await fs.promises.mkdir(dataDir, { recursive: true });

  const bankDir = path.join(dataDir, 'bank');
  const workspaceDir = path.join(dataDir, 'workspace');

  if (app.isPackaged) {
    const bundledArchive = path.join(process.resourcesPath, 'bank.tar.gz');
    const bundledMetaPath = path.join(process.resourcesPath, 'bank-meta.json');
    const bundledLooseDir = path.join(process.resourcesPath, 'bank');

    const bundledMeta = await readJsonSafe<BundledBankMeta>(bundledMetaPath);
    const localManifest = await readJsonSafe<{ bank_version?: string }>(
      path.join(bankDir, 'manifest.json')
    );
    const localBundledMeta = await readJsonSafe<BundledBankMeta>(
      path.join(bankDir, '.bundled-meta.json')
    );
    const hasLocalBank = await isFile(path.join(bankDir, 'syllabus.json'));

    const bundledVer = bundledMeta?.bank_version || '3.0.0';
    const localVer = localManifest?.bank_version || '0.0.0';
    const verCmp = compareSemver(bundledVer, localVer);
    const bundledNewerSameVer =
      verCmp === 0 &&
      Boolean(bundledMeta?.built_at) &&
      bundledMeta?.built_at !== localBundledMeta?.built_at &&
      (bundledMeta?.file_count ?? 0) > (localBundledMeta?.file_count ?? 0);
    const needsExtract = !hasLocalBank || verCmp > 0 || bundledNewerSameVer;

    if (needsExtract) {
      const countHint = bundledMeta?.problem_count ? `（${bundledMeta.problem_count} 题）` : '';
      if (await isFile(bundledArchive)) {
        onStatus?.(`首次初始化/升级内置题库 v${bundledVer}${countHint}，请稍候数秒...`);
        await extractTarGz(bundledArchive, bankDir);
      } else if (await isDir(bundledLooseDir)) {
        onStatus?.(`首次初始化内置题库 v${bundledVer}${countHint}...`);
        await copyDirRecursive(bundledLooseDir, bankDir);
      }
      if (bundledMeta) {
        await fs.promises
          .writeFile(
            path.join(bankDir, '.bundled-meta.json'),
            JSON.stringify(bundledMeta, null, 2) + '\n',
            'utf8'
          )
          .catch(() => undefined);
      }
    }
  }

  // Ensure workspace dir exists (student template files are loaded lazily on open/save,
  // avoiding blocking startup on hashing thousands of files!)
  await fs.promises.mkdir(workspaceDir, { recursive: true });

  onStatus?.('正在加载界面与题库索引...');
  return createEngine(dataDir);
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
