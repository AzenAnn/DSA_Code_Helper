import * as crypto from 'crypto';
import * as fs from 'fs';
import * as http from 'http';
import * as https from 'https';
import * as path from 'path';
import { URL } from 'url';
import {
  BankManifest,
  IProblemRepository,
  IProgressStore,
  ISyncService,
  LanguageId,
  ManifestProblemEntry,
  ProblemMeta,
  SyncCheckResult,
  SyncDiffReport,
} from './types';
import { loadConfig } from './config';
import { defaultFilenameForLanguage } from './judge';
import { naturalCompare, normalizePosix } from './scanner';
import { runProcess } from './sandbox';

interface SyncStateProblem {
  hash: string;
  templateHash: string;
  testsHash: string;
  targetFilename: string;
  language: LanguageId;
  chapterId: string;
  folderName: string;
}

interface SyncState {
  bankVersion: string;
  lastSyncedAt: string;
  problems: Record<string, SyncStateProblem>;
}

async function pathExists(p: string): Promise<boolean> {
  try {
    await fs.promises.access(p);
    return true;
  } catch {
    return false;
  }
}

async function isDirectory(p: string): Promise<boolean> {
  try {
    const stat = await fs.promises.stat(p);
    return stat.isDirectory();
  } catch {
    return false;
  }
}

export async function hashFile(filePath: string): Promise<string> {
  const buf = await fs.promises.readFile(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

export async function hashDirectory(
  dirPath: string,
  excludeDirs: string[] = []
): Promise<{ hash: string; latestMtimeMs: number }> {
  const hash = crypto.createHash('sha256');
  let latestMtimeMs = 0;

  if (!(await isDirectory(dirPath))) {
    return { hash: hash.digest('hex'), latestMtimeMs: 0 };
  }

  const excludeSet = new Set(excludeDirs);
  const files: string[] = [];

  async function walk(currentDir: string, relPrefix: string): Promise<void> {
    const entries = await fs.promises.readdir(currentDir, { withFileTypes: true });
    entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

    for (const entry of entries) {
      if (entry.name === '.git' || entry.name === '.DS_Store' || entry.name === 'Thumbs.db') {
        continue;
      }
      const fullPath = path.join(currentDir, entry.name);
      const relPath = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (excludeSet.has(entry.name)) continue;
        await walk(fullPath, relPath);
      } else if (entry.isFile()) {
        files.push(relPath);
      }
    }
  }

  await walk(dirPath, '');
  files.sort();

  for (const relPath of files) {
    const fullPath = path.join(dirPath, ...relPath.split('/'));
    const stat = await fs.promises.stat(fullPath);
    if (stat.mtimeMs > latestMtimeMs) {
      latestMtimeMs = stat.mtimeMs;
    }
    const content = await fs.promises.readFile(fullPath);
    hash.update(relPath);
    hash.update('\0');
    hash.update(content);
    hash.update('\0');
  }

  return { hash: hash.digest('hex'), latestMtimeMs };
}

export async function computeManifest(
  bankDir: string,
  opts?: { version?: string; changelog?: string }
): Promise<BankManifest> {
  const chaptersDir = path.join(bankDir, 'chapters');
  const chapters: string[] = [];
  const problems: Record<string, ManifestProblemEntry> = {};

  if (await isDirectory(chaptersDir)) {
    const chapterEntries = await fs.promises.readdir(chaptersDir, { withFileTypes: true });
    const chapterNames = chapterEntries
      .filter((e) => e.isDirectory() && !e.name.startsWith('.') && !e.name.startsWith('_'))
      .map((e) => e.name)
      .sort(naturalCompare);

    for (const chapterName of chapterNames) {
      const chapterPath = path.join(chaptersDir, chapterName);
      const hasChapterJson = await pathExists(path.join(chapterPath, 'chapter.json'));
      const problemsPath = path.join(chapterPath, 'problems');
      const hasProblemsDir = await isDirectory(problemsPath);
      if (!hasChapterJson && !hasProblemsDir) continue;

      chapters.push(chapterName);

      if (!hasProblemsDir) continue;
      const probEntries = await fs.promises.readdir(problemsPath, { withFileTypes: true });
      const probNames = probEntries
        .filter((e) => e.isDirectory() && !e.name.startsWith('.') && !e.name.startsWith('_'))
        .map((e) => e.name)
        .sort(naturalCompare);

      for (const probName of probNames) {
        const probDir = path.join(problemsPath, probName);
        const metaPath = path.join(probDir, 'problem.json');
        if (!(await pathExists(metaPath))) continue;

        let problemId = `${chapterName}/${probName}`;
        try {
          const meta = JSON.parse(await fs.promises.readFile(metaPath, 'utf8')) as Partial<ProblemMeta>;
          if (meta.id) problemId = normalizePosix(meta.id);
        } catch {
          // keep folder-based id
        }

        const [overall, tmpl, tests] = await Promise.all([
          hashDirectory(probDir, ['editorial']),
          hashDirectory(path.join(probDir, 'templates')),
          hashDirectory(path.join(probDir, 'tests')),
        ]);

        problems[problemId] = {
          hash: overall.hash,
          template_hash: tmpl.hash,
          tests_hash: tests.hash,
          updated_at: new Date(overall.latestMtimeMs || Date.now()).toISOString(),
        };
      }
    }
  }

  // Compute aggregate digest for version if not specified
  const aggHash = crypto.createHash('sha256');
  for (const key of Object.keys(problems).sort()) {
    aggHash.update(key);
    aggHash.update(':');
    aggHash.update(problems[key].hash);
    aggHash.update('\n');
  }
  const shortDigest = aggHash.digest('hex').slice(0, 8);

  let existingManifest: Partial<BankManifest> | null = null;
  try {
    const raw = await fs.promises.readFile(path.join(bankDir, 'manifest.json'), 'utf8');
    existingManifest = JSON.parse(raw) as Partial<BankManifest>;
  } catch {
    existingManifest = null;
  }

  const now = new Date();
  const dateTag = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
  const version = opts?.version || existingManifest?.bank_version || `${dateTag}-${shortDigest}`;
  const changelog = opts?.changelog ?? existingManifest?.changelog ?? '题库同步更新';

  return {
    bank_version: version,
    generated_at: now.toISOString(),
    changelog,
    chapters,
    problems,
  };
}

function formatArchiveTimestamp(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_` +
    `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  );
}

async function copyDirRecursive(
  srcDir: string,
  destDir: string,
  excludeDirs: Set<string> = new Set(['.git'])
): Promise<void> {
  await fs.promises.mkdir(destDir, { recursive: true });
  const entries = await fs.promises.readdir(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    if (excludeDirs.has(entry.name)) continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      await copyDirRecursive(srcPath, destPath, excludeDirs);
    } else if (entry.isFile()) {
      await fs.promises.copyFile(srcPath, destPath);
    }
  }
}

async function mirrorBankDirectory(srcBankDir: string, destBankDir: string): Promise<void> {
  await fs.promises.mkdir(destBankDir, { recursive: true });

  // Remove old chapters and files in destBankDir except .git
  const existing = await fs.promises.readdir(destBankDir, { withFileTypes: true });
  for (const entry of existing) {
    if (entry.name === '.git') continue;
    await fs.promises.rm(path.join(destBankDir, entry.name), { recursive: true, force: true });
  }

  await copyDirRecursive(srcBankDir, destBankDir, new Set(['.git']));
}

async function locateBankRootInDir(dir: string): Promise<string> {
  if (await isDirectory(path.join(dir, 'chapters'))) {
    return dir;
  }
  if (await isDirectory(path.join(dir, 'bank', 'chapters'))) {
    return path.join(dir, 'bank');
  }
  // Check single top-level wrapper folder (common in zip archives)
  const entries = await fs.promises.readdir(dir, { withFileTypes: true });
  const subDirs = entries.filter((e) => e.isDirectory() && !e.name.startsWith('.') && e.name !== '__MACOSX');
  if (subDirs.length === 1) {
    const inner = path.join(dir, subDirs[0].name);
    if (await isDirectory(path.join(inner, 'chapters'))) {
      return inner;
    }
    if (await isDirectory(path.join(inner, 'bank', 'chapters'))) {
      return path.join(inner, 'bank');
    }
  }
  return dir;
}

function downloadToFile(urlStr: string, destPath: string, maxRedirects = 5): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(urlStr);
    } catch {
      reject(new Error(`无效的下载 URL: ${urlStr}`));
      return;
    }

    const onResponse = (res: http.IncomingMessage) => {
      const status = res.statusCode ?? 0;
      if (status >= 300 && status < 400 && res.headers.location && maxRedirects > 0) {
        res.resume();
        const nextUrl = new URL(res.headers.location, parsedUrl).toString();
        downloadToFile(nextUrl, destPath, maxRedirects - 1).then(resolve, reject);
        return;
      }
      if (status < 200 || status >= 300) {
        res.resume();
        reject(new Error(`下载失败，HTTP 状态码: ${status}`));
        return;
      }
      const out = fs.createWriteStream(destPath);
      res.pipe(out);
      out.on('finish', () => {
        out.close((err) => {
          if (err) reject(err);
          else resolve();
        });
      });
      out.on('error', (err) => {
        res.resume();
        reject(err);
      });
    };

    const req =
      parsedUrl.protocol === 'https:'
        ? https.get(parsedUrl, onResponse)
        : http.get(parsedUrl, onResponse);

    req.on('error', reject);
    req.setTimeout(30000, () => {
      req.destroy(new Error('下载超时 (30s)'));
    });
  });
}

function fetchJson(urlStr: string, maxRedirects = 5): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(urlStr);
    } catch {
      reject(new Error(`无效 URL: ${urlStr}`));
      return;
    }

    const onResponse = (res: http.IncomingMessage) => {
      const status = res.statusCode ?? 0;
      if (status >= 300 && status < 400 && res.headers.location && maxRedirects > 0) {
        res.resume();
        const nextUrl = new URL(res.headers.location, parsedUrl).toString();
        fetchJson(nextUrl, maxRedirects - 1).then(resolve, reject);
        return;
      }
      if (status < 200 || status >= 300) {
        res.resume();
        reject(new Error(`HTTP ${status}`));
        return;
      }
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk: string | Buffer) => {
        body += chunk.toString();
      });
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (err) {
          reject(err);
        }
      });
    };

    const req =
      parsedUrl.protocol === 'https:'
        ? https.get(parsedUrl, onResponse)
        : http.get(parsedUrl, onResponse);

    req.on('error', reject);
    req.setTimeout(10000, () => {
      req.destroy(new Error('请求超时'));
    });
  });
}

async function moveDirectoryCrossDevice(src: string, dest: string): Promise<void> {
  await fs.promises.mkdir(path.dirname(dest), { recursive: true });
  try {
    await fs.promises.rename(src, dest);
  } catch {
    await copyDirRecursive(src, dest, new Set());
    await fs.promises.rm(src, { recursive: true, force: true });
  }
}

export class SyncManager implements ISyncService {
  private readonly bankDir: string;
  private readonly workspaceDir: string;
  private readonly stateDir: string;
  private readonly syncStatePath: string;

  constructor(
    private readonly rootDir: string,
    private readonly repo: IProblemRepository,
    private readonly progressStore: IProgressStore
  ) {
    this.bankDir = path.join(rootDir, 'bank');
    this.workspaceDir = path.join(rootDir, 'workspace');
    this.stateDir = path.join(rootDir, '.ds-judge');
    this.syncStatePath = path.join(this.stateDir, 'sync_state.json');
  }

  async checkUpdate(): Promise<SyncCheckResult> {
    const config = await loadConfig(this.rootDir);
    const prevState = await this.loadSyncState();
    const currentVersion = prevState?.bankVersion || '0.0.0';
    const syncCfg = config.sync;

    if (syncCfg.type === 'local') {
      const hasExternalLocal = Boolean(syncCfg.localPath && syncCfg.localPath.trim().length > 0);
      let targetBankDir = this.bankDir;

      if (hasExternalLocal) {
        const resolvedLocal = path.isAbsolute(syncCfg.localPath!)
          ? syncCfg.localPath!
          : path.resolve(this.rootDir, syncCfg.localPath!);
        if (await isDirectory(resolvedLocal)) {
          targetBankDir = await locateBankRootInDir(resolvedLocal);
        }
      }

      const manifest = await computeManifest(targetBankDir);
      const hasDiff = await this.hasLocalBankOrWorkspaceDiff(manifest, prevState);

      return {
        hasUpdate: hasDiff,
        currentVersion,
        latestVersion: manifest.bank_version,
        changelog: manifest.changelog,
        sourceType: hasExternalLocal ? 'local_external' : 'local',
      };
    }

    if (syncCfg.type === 'git') {
      const branch = syncCfg.branch || 'main';
      if (await isDirectory(path.join(this.bankDir, '.git'))) {
        await runProcess({
          command: 'git',
          args: ['fetch', 'origin', branch],
          cwd: this.bankDir,
          timeLimitMs: 30000,
          maxOutputKb: 256,
        });
        const localHead = await runProcess({
          command: 'git',
          args: ['rev-parse', '--short', 'HEAD'],
          cwd: this.bankDir,
          timeLimitMs: 10000,
          maxOutputKb: 64,
        });
        const remoteHead = await runProcess({
          command: 'git',
          args: ['rev-parse', '--short', `origin/${branch}`],
          cwd: this.bankDir,
          timeLimitMs: 10000,
          maxOutputKb: 64,
        });
        const localSha = localHead.stdout.trim() || currentVersion;
        const remoteSha = remoteHead.stdout.trim() || localSha;
        return {
          hasUpdate: localSha !== remoteSha || !prevState,
          currentVersion: localSha,
          latestVersion: remoteSha,
          changelog: `Git 分支 origin/${branch} 最新提交 ${remoteSha}`,
          sourceType: 'git',
        };
      }

      if (syncCfg.url) {
        const res = await runProcess({
          command: 'git',
          args: ['ls-remote', syncCfg.url, `refs/heads/${branch}`],
          cwd: this.rootDir,
          timeLimitMs: 20000,
          maxOutputKb: 64,
        });
        const remoteSha = res.stdout.trim().split(/\s+/)[0]?.slice(0, 8) || 'unknown';
        return {
          hasUpdate: remoteSha !== 'unknown' && remoteSha !== currentVersion,
          currentVersion,
          latestVersion: remoteSha,
          changelog: `远程仓库 ${syncCfg.url} (${branch})`,
          sourceType: 'git',
        };
      }

      return {
        hasUpdate: false,
        currentVersion,
        latestVersion: currentVersion,
        changelog: '未配置 Git 题库地址',
        sourceType: 'git',
      };
    }

    if (syncCfg.type === 'http_zip') {
      if (!syncCfg.url) {
        return {
          hasUpdate: false,
          currentVersion,
          latestVersion: currentVersion,
          changelog: '未配置 HTTP 题库包 URL',
          sourceType: 'http_zip',
        };
      }

      // Try sibling manifest.json if URL points to a zip
      const manifestUrl = syncCfg.url.endsWith('.json')
        ? syncCfg.url
        : syncCfg.url.replace(/[^/]+$/, 'manifest.json');
      try {
        const remote = (await fetchJson(manifestUrl)) as Partial<BankManifest>;
        const latestVersion = remote.bank_version || 'remote';
        return {
          hasUpdate: latestVersion !== currentVersion,
          currentVersion,
          latestVersion,
          changelog: remote.changelog || '远程题库包有更新',
          sourceType: 'http_zip',
        };
      } catch {
        return {
          hasUpdate: true,
          currentVersion,
          latestVersion: 'unknown',
          changelog: `可从 ${syncCfg.url} 下载最新题库包`,
          sourceType: 'http_zip',
        };
      }
    }

    return {
      hasUpdate: false,
      currentVersion,
      latestVersion: currentVersion,
      changelog: '',
      sourceType: String(syncCfg.type),
    };
  }

  async syncNow(onProgress?: (msg: string, percent: number) => void): Promise<SyncDiffReport> {
    const report = (msg: string, percent: number) => {
      if (onProgress) {
        try {
          onProgress(msg, percent);
        } catch {
          // ignore callback errors
        }
      }
    };

    const config = await loadConfig(this.rootDir);
    const prevState = await this.loadSyncState();
    const previousVersion = prevState?.bankVersion || '0.0.0';

    report('正在检查题库同步源...', 5);

    // Step 1: Pull remote source if applicable
    if (config.sync.type === 'local' && config.sync.localPath && config.sync.localPath.trim()) {
      const resolvedLocal = path.isAbsolute(config.sync.localPath)
        ? config.sync.localPath
        : path.resolve(this.rootDir, config.sync.localPath);
      if (!(await isDirectory(resolvedLocal))) {
        throw new Error(`本地同步源目录不存在: ${resolvedLocal}`);
      }
      const sourceBankDir = await locateBankRootInDir(resolvedLocal);
      if (path.resolve(sourceBankDir) !== path.resolve(this.bankDir)) {
        report(`正在从本地源同步题库: ${sourceBankDir}`, 20);
        await mirrorBankDirectory(sourceBankDir, this.bankDir);
      }
    } else if (config.sync.type === 'git') {
      const branch = config.sync.branch || 'main';
      if (await isDirectory(path.join(this.bankDir, '.git'))) {
        report(`正在拉取 Git 题库更新 (origin/${branch})...`, 15);
        const fetchRes = await runProcess({
          command: 'git',
          args: ['fetch', 'origin', branch],
          cwd: this.bankDir,
          timeLimitMs: 60000,
          maxOutputKb: 512,
        });
        if (fetchRes.spawnError || fetchRes.exitCode !== 0) {
          throw new Error(`git fetch 失败: ${fetchRes.spawnError || fetchRes.stderr}`);
        }
        const resetRes = await runProcess({
          command: 'git',
          args: ['reset', '--hard', `origin/${branch}`],
          cwd: this.bankDir,
          timeLimitMs: 30000,
          maxOutputKb: 512,
        });
        if (resetRes.spawnError || resetRes.exitCode !== 0) {
          throw new Error(`git reset 失败: ${resetRes.spawnError || resetRes.stderr}`);
        }
      } else if (config.sync.url) {
        report(`正在克隆 Git 题库: ${config.sync.url}`, 15);
        const tmpCloneDir = path.join(this.stateDir, 'build_cache', `_git_sync_${Date.now()}`);
        await fs.promises.rm(tmpCloneDir, { recursive: true, force: true }).catch(() => undefined);
        await fs.promises.mkdir(path.dirname(tmpCloneDir), { recursive: true });
        try {
          const cloneRes = await runProcess({
            command: 'git',
            args: ['clone', '--depth', '1', '--branch', branch, config.sync.url, tmpCloneDir],
            cwd: this.rootDir,
            timeLimitMs: 120000,
            maxOutputKb: 512,
          });
          if (cloneRes.spawnError || cloneRes.exitCode !== 0) {
            throw new Error(`git clone 失败: ${cloneRes.spawnError || cloneRes.stderr}`);
          }
          const sourceBank = await locateBankRootInDir(tmpCloneDir);
          await mirrorBankDirectory(sourceBank, this.bankDir);
        } finally {
          await fs.promises.rm(tmpCloneDir, { recursive: true, force: true }).catch(() => undefined);
        }
      }
    } else if (config.sync.type === 'http_zip') {
      if (!config.sync.url) {
        throw new Error('未配置 http_zip 同步 URL');
      }
      const cacheDir = path.join(this.stateDir, 'build_cache');
      await fs.promises.mkdir(cacheDir, { recursive: true });
      const zipPath = path.join(cacheDir, `bank_sync_${Date.now()}.zip`);
      const extractDir = path.join(cacheDir, `bank_extract_${Date.now()}`);

      try {
        report(`正在下载题库压缩包: ${config.sync.url}`, 15);
        await downloadToFile(config.sync.url, zipPath);

        report('正在解压题库包...', 30);
        await fs.promises.mkdir(extractDir, { recursive: true });
        if (process.platform === 'win32') {
          const psCmd = `Expand-Archive -Path '${zipPath.replace(/'/g, "''")}' -DestinationPath '${extractDir.replace(/'/g, "''")}' -Force`;
          const res = await runProcess({
            command: 'powershell',
            args: ['-NoProfile', '-NonInteractive', '-Command', psCmd],
            timeLimitMs: 60000,
            maxOutputKb: 512,
          });
          if (res.spawnError || res.exitCode !== 0) {
            throw new Error(`解压失败: ${res.spawnError || res.stderr}`);
          }
        } else {
          const res = await runProcess({
            command: 'unzip',
            args: ['-o', zipPath, '-d', extractDir],
            timeLimitMs: 60000,
            maxOutputKb: 512,
          });
          if (res.spawnError || res.exitCode !== 0) {
            throw new Error(`解压失败: ${res.spawnError || res.stderr}`);
          }
        }

        const sourceBank = await locateBankRootInDir(extractDir);
        await mirrorBankDirectory(sourceBank, this.bankDir);
      } finally {
        await fs.promises.rm(zipPath, { force: true }).catch(() => undefined);
        await fs.promises.rm(extractDir, { recursive: true, force: true }).catch(() => undefined);
      }
    }

    report('正在扫描最新题库结构并计算指纹...', 45);
    const manifest = await computeManifest(this.bankDir);
    const allProblems = await this.repo.listProblems();
    const currentProblemIds = new Set(allProblems.map((p) => p.id));

    const addedProblems: string[] = [];
    const updatedProblems: string[] = [];
    const templateConflicts: Array<{ problemId: string; newTemplatePath: string }> = [];
    const archivedProblems: string[] = [];
    let unchangedCount = 0;
    let workspaceInitializedCount = 0;

    const nextStateProblems: Record<string, SyncStateProblem> = {};
    const prevProblems = prevState?.problems ?? {};

    await fs.promises.mkdir(this.workspaceDir, { recursive: true });

    // Step 2: Sync added and updated problems
    for (let i = 0; i < allProblems.length; i++) {
      const summary = allProblems[i];
      const pct = 50 + Math.round(((i + 1) / Math.max(1, allProblems.length)) * 35);
      report(`正在同步题目 (${i + 1}/${allProblems.length}): ${summary.code} ${summary.title}`, pct);

      const detail = await this.repo.getProblemDetail(summary.id);
      const prevEntry = prevProblems[summary.id];
      const manifestEntry = manifest.problems[summary.id];

      const preferredLang: LanguageId =
        prevEntry?.language && detail.languages.includes(prevEntry.language)
          ? prevEntry.language
          : detail.languages.includes(config.defaultLanguage)
            ? config.defaultLanguage
            : detail.languages[0] ?? 'cpp';

      const entryCfg = detail.meta.entry_files[preferredLang];
      const targetFilename =
        entryCfg?.target_filename ||
        prevEntry?.targetFilename ||
        defaultFilenameForLanguage(preferredLang);

      const templatePath = entryCfg?.template
        ? path.join(detail.bankDir, entryCfg.template)
        : null;
      const hasTemplate = Boolean(templatePath && (await pathExists(templatePath)));
      const newTemplateFileHash = hasTemplate ? await hashFile(templatePath!) : '';

      const wsDir = detail.workspaceDir;
      const studentFilePath = path.join(wsDir, targetFilename);
      const studentFileExists = await pathExists(studentFilePath);

      await fs.promises.mkdir(wsDir, { recursive: true });

      if (!prevEntry) {
        // New problem (or first sync)
        addedProblems.push(summary.id);
        if (!studentFileExists && hasTemplate) {
          await fs.promises.copyFile(templatePath!, studentFilePath);
          workspaceInitializedCount++;
        }
      } else {
        // Existing problem: handle template changes safely
        if (!studentFileExists && hasTemplate) {
          await fs.promises.copyFile(templatePath!, studentFilePath);
          workspaceInitializedCount++;
        } else if (
          studentFileExists &&
          hasTemplate &&
          prevEntry.templateHash &&
          prevEntry.templateHash !== newTemplateFileHash
        ) {
          const currentStudentHash = await hashFile(studentFilePath);
          if (currentStudentHash === prevEntry.templateHash) {
            // Student has not modified template -> update cleanly
            await fs.promises.copyFile(templatePath!, studentFilePath);
          } else {
            // Student modified file -> write .new without overwriting student work
            const newPath = `${studentFilePath}.new`;
            await fs.promises.copyFile(templatePath!, newPath);
            templateConflicts.push({
              problemId: summary.id,
              newTemplatePath: newPath,
            });
          }
        }

        if (manifestEntry && prevEntry.hash !== manifestEntry.hash) {
          updatedProblems.push(summary.id);
        } else {
          unchangedCount++;
        }
      }

      nextStateProblems[summary.id] = {
        hash: manifestEntry?.hash ?? '',
        templateHash: newTemplateFileHash,
        testsHash: manifestEntry?.tests_hash ?? '',
        targetFilename,
        language: preferredLang,
        chapterId: summary.chapterId,
        folderName: summary.folderName,
      };
    }

    // Step 3: Handle deleted problems safely
    report('正在清理或归档已下架题目...', 88);
    const archiveStamp = formatArchiveTimestamp();

    for (const [oldId, oldEntry] of Object.entries(prevProblems)) {
      if (currentProblemIds.has(oldId)) continue;

      const wsDir = path.join(this.workspaceDir, oldEntry.chapterId, oldEntry.folderName);
      if (!(await isDirectory(wsDir))) continue;

      let studentModified = false;
      const entries = await fs.promises.readdir(wsDir, { withFileTypes: true });
      const studentFilePath = path.join(wsDir, oldEntry.targetFilename);

      for (const entry of entries) {
        if (entry.name === '.DS_Store' || entry.name === 'Thumbs.db') continue;
        if (entry.isDirectory()) {
          studentModified = true;
          break;
        }
        if (entry.name !== oldEntry.targetFilename) {
          studentModified = true;
          break;
        }
      }

      if (!studentModified && (await pathExists(studentFilePath))) {
        const currentHash = await hashFile(studentFilePath);
        if (!oldEntry.templateHash || currentHash !== oldEntry.templateHash) {
          studentModified = true;
        }
      }

      if (studentModified) {
        const archiveDest = path.join(
          this.workspaceDir,
          '_archived',
          oldEntry.chapterId,
          `${oldEntry.folderName}_${archiveStamp}`
        );
        await moveDirectoryCrossDevice(wsDir, archiveDest);
        archivedProblems.push(oldId);
      } else {
        await fs.promises.rm(wsDir, { recursive: true, force: true });
      }

      // Remove parent chapter dir in workspace if empty
      const wsChapterDir = path.join(this.workspaceDir, oldEntry.chapterId);
      if (await isDirectory(wsChapterDir)) {
        const remaining = await fs.promises.readdir(wsChapterDir);
        if (remaining.length === 0) {
          await fs.promises.rmdir(wsChapterDir).catch(() => undefined);
        }
      }
    }

    // Step 4: Mark updated problems as needing rejudge if previously accepted
    if (updatedProblems.length > 0) {
      await this.progressStore.markNeedsRejudge(updatedProblems);
    }

    // Step 5: Persist new sync state
    const nextState: SyncState = {
      bankVersion: manifest.bank_version,
      lastSyncedAt: new Date().toISOString(),
      problems: nextStateProblems,
    };
    await this.saveSyncState(nextState);

    report('题库同步完成', 100);

    return {
      previousVersion,
      currentVersion: manifest.bank_version,
      addedProblems,
      updatedProblems,
      templateConflicts,
      archivedProblems,
      unchangedCount,
      workspaceInitializedCount,
    };
  }

  async resetProblemTemplate(problemId: string, language?: LanguageId): Promise<string> {
    const config = await loadConfig(this.rootDir);
    const detail = await this.repo.getProblemDetail(problemId);

    const lang: LanguageId =
      language ??
      (detail.languages.includes(config.defaultLanguage)
        ? config.defaultLanguage
        : detail.languages[0] ?? 'cpp');

    const entryCfg = detail.meta.entry_files[lang];
    if (!entryCfg || !entryCfg.template) {
      throw new Error(`题目 ${detail.id} 未配置语言 ${lang} 的模板文件`);
    }

    const templatePath = path.join(detail.bankDir, entryCfg.template);
    if (!(await pathExists(templatePath))) {
      throw new Error(`模板文件不存在: ${templatePath}`);
    }

    const targetFilename = entryCfg.target_filename || defaultFilenameForLanguage(lang);
    await fs.promises.mkdir(detail.workspaceDir, { recursive: true });
    const targetPath = path.join(detail.workspaceDir, targetFilename);

    // Back up existing student file to .bak
    if (await pathExists(targetPath)) {
      const backupPath = `${targetPath}.bak`;
      await fs.promises.copyFile(targetPath, backupPath);
    }

    await fs.promises.copyFile(templatePath, targetPath);

    // Update sync state templateHash if state exists
    const state = await this.loadSyncState();
    if (state) {
      const newHash = await hashFile(templatePath);
      const prev = state.problems[detail.id];
      state.problems[detail.id] = {
        hash: prev?.hash ?? '',
        templateHash: newHash,
        testsHash: prev?.testsHash ?? '',
        targetFilename,
        language: lang,
        chapterId: detail.chapterId,
        folderName: detail.folderName,
      };
      await this.saveSyncState(state);
    }

    return targetPath;
  }

  private async hasLocalBankOrWorkspaceDiff(
    manifest: BankManifest,
    prevState: SyncState | null
  ): Promise<boolean> {
    if (!prevState) {
      return Object.keys(manifest.problems).length > 0;
    }

    const prevProblems = prevState.problems;
    const currentKeys = Object.keys(manifest.problems);
    const prevKeys = Object.keys(prevProblems);

    if (currentKeys.length !== prevKeys.length) {
      return true;
    }

    for (const id of currentKeys) {
      const prev = prevProblems[id];
      const curr = manifest.problems[id];
      if (!prev || prev.hash !== curr.hash) {
        return true;
      }
      // Also check if workspace student file is missing
      const studentFile = path.join(this.workspaceDir, prev.chapterId, prev.folderName, prev.targetFilename);
      if (!(await pathExists(studentFile))) {
        return true;
      }
    }

    return false;
  }

  private async loadSyncState(): Promise<SyncState | null> {
    try {
      const content = await fs.promises.readFile(this.syncStatePath, 'utf8');
      const parsed = JSON.parse(content) as Partial<SyncState>;
      if (parsed && typeof parsed === 'object' && parsed.problems && typeof parsed.problems === 'object') {
        return {
          bankVersion: typeof parsed.bankVersion === 'string' ? parsed.bankVersion : '0.0.0',
          lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : '',
          problems: parsed.problems as Record<string, SyncStateProblem>,
        };
      }
    } catch {
      // missing or corrupt
    }
    return null;
  }

  private async saveSyncState(state: SyncState): Promise<void> {
    await fs.promises.mkdir(this.stateDir, { recursive: true });
    const serialized = JSON.stringify(state, null, 2) + '\n';
    const tmpPath = `${this.syncStatePath}.tmp.${process.pid}.${Date.now()}`;
    await fs.promises.writeFile(tmpPath, serialized, 'utf8');
    try {
      await fs.promises.rename(tmpPath, this.syncStatePath);
    } catch {
      await fs.promises.writeFile(this.syncStatePath, serialized, 'utf8');
      await fs.promises.rm(tmpPath, { force: true }).catch(() => undefined);
    }
  }
}
