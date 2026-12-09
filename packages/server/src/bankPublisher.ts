import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { CampusBankRelease, DsaEngine, runProcess } from '@dsa/core';

export interface PublishBankOptions {
  version?: string;
  changelog?: string;
  skipVerify?: boolean;
}

function escapePowerShellSingleQuoted(str: string): string {
  return str.replace(/'/g, "''");
}

async function createZipFromDirectory(srcDir: string, zipPath: string): Promise<void> {
  const resolvedSrc = path.resolve(srcDir);
  const resolvedZip = path.resolve(zipPath);

  await fs.promises.mkdir(path.dirname(resolvedZip), { recursive: true });
  await fs.promises.rm(resolvedZip, { force: true }).catch(() => undefined);

  if (process.platform === 'win32') {
    const srcPattern = escapePowerShellSingleQuoted(path.join(resolvedSrc, '*'));
    const destEsc = escapePowerShellSingleQuoted(resolvedZip);
    const psCmd = `Compress-Archive -Path '${srcPattern}' -DestinationPath '${destEsc}' -Force`;

    const res = await runProcess({
      command: 'powershell',
      args: ['-NoProfile', '-NonInteractive', '-Command', psCmd],
      cwd: resolvedSrc,
      timeLimitMs: 120000,
      maxOutputKb: 1024,
    });

    if (res.spawnError || res.timedOut || res.exitCode !== 0) {
      throw new Error(
        `Windows 打包题库 ZIP 失败: ${res.spawnError || res.stderr || res.stdout || `exitCode=${res.exitCode}`}`
      );
    }
    return;
  }

  // POSIX: try python3 zipfile module first (universally available on Linux/macOS)
  const pyScript = [
    'import os, sys, zipfile',
    'src_dir, zip_path = sys.argv[1], sys.argv[2]',
    'with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:',
    '    for root, dirs, files in os.walk(src_dir):',
    '        dirs.sort()',
    '        files.sort()',
    '        for fn in files:',
    '            full = os.path.join(root, fn)',
    '            rel = os.path.relpath(full, src_dir).replace(os.sep, "/")',
    '            zf.write(full, rel)',
  ].join('\n');

  const pyRes = await runProcess({
    command: 'python3',
    args: ['-c', pyScript, resolvedSrc, resolvedZip],
    cwd: resolvedSrc,
    timeLimitMs: 120000,
    maxOutputKb: 1024,
  });

  if (!pyRes.spawnError && !pyRes.timedOut && pyRes.exitCode === 0) {
    return;
  }

  // Fallback to `zip` CLI
  const zipRes = await runProcess({
    command: 'zip',
    args: ['-r', '-q', resolvedZip, '.'],
    cwd: resolvedSrc,
    timeLimitMs: 120000,
    maxOutputKb: 1024,
  });

  if (zipRes.spawnError || zipRes.timedOut || zipRes.exitCode !== 0) {
    throw new Error(
      `打包题库 ZIP 失败（python3 与 zip 均不可用或报错）: ${zipRes.spawnError || zipRes.stderr || pyRes.stderr || 'unknown error'}`
    );
  }
}

export async function publishStudentBankZip(
  engine: DsaEngine,
  releaseDir: string,
  opts?: PublishBankOptions
): Promise<{ release: CampusBankRelease; zipPath: string }> {
  if (!opts?.skipVerify) {
    const report = await engine.admin.verify();
    if (!report.ok) {
      const errorIssues = report.issues.filter((i) => i.level === 'error');
      const preview = errorIssues
        .slice(0, 8)
        .map((i) => `- [${i.problemId ?? 'bank'}] ${i.message}`)
        .join('\n');
      const more = errorIssues.length > 8 ? `\n... 以及其余 ${errorIssues.length - 8} 项错误` : '';
      throw new Error(
        `题库校验未通过（共 ${errorIssues.length} 项错误，${report.passedProblems}/${report.checkedProblems} 题通过），已中止发布：\n${preview}${more}`
      );
    }
  }

  const manifest = await engine.admin.buildManifest({
    version: opts?.version,
    changelog: opts?.changelog,
  });

  const resolvedReleaseDir = path.resolve(releaseDir);
  await fs.promises.mkdir(resolvedReleaseDir, { recursive: true });

  const safeVersion = manifest.bank_version.replace(/[^a-zA-Z0-9._-]/g, '_') || '1.0.0';
  const zipPath = path.join(resolvedReleaseDir, `student-bank-${safeVersion}.zip`);
  const tmpExportDir = path.join(
    resolvedReleaseDir,
    `_student_bank_tmp_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`
  );

  try {
    await engine.admin.exportStudentBank(tmpExportDir);
    await createZipFromDirectory(tmpExportDir, zipPath);

    let exportedProblemCount = Object.keys(manifest.problems).length;
    let exportedChapterCount = manifest.chapters.length;
    try {
      const exportedManifestRaw = await fs.promises.readFile(
        path.join(tmpExportDir, 'manifest.json'),
        'utf8'
      );
      const exportedManifest = JSON.parse(exportedManifestRaw) as {
        problems?: Record<string, unknown>;
        chapters?: unknown[];
      };
      if (exportedManifest.problems) {
        exportedProblemCount = Object.keys(exportedManifest.problems).length;
      }
      if (Array.isArray(exportedManifest.chapters)) {
        exportedChapterCount = exportedManifest.chapters.length;
      }
    } catch {
      // fallback to full manifest count
    }

    const stat = await fs.promises.stat(zipPath);
    const release: CampusBankRelease = {
      version: manifest.bank_version,
      changelog: manifest.changelog,
      publishedAt: new Date().toISOString(),
      problemCount: exportedProblemCount,
      chapterCount: exportedChapterCount,
      zipSizeBytes: stat.size,
    };

    return { release, zipPath };
  } finally {
    await fs.promises.rm(tmpExportDir, { recursive: true, force: true }).catch(() => undefined);
  }
}
