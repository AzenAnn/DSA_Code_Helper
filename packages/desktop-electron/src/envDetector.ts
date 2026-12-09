import * as fs from 'fs';
import * as path from 'path';
import { execFile } from 'child_process';
import type { CompilerEnvStatus, ProjectConfig } from '@dsa/core';

interface ProbeResult {
  found: boolean;
  path: string;
  version?: string;
}

function runVersionProbe(command: string, timeoutMs = 3000): Promise<{ ok: boolean; version?: string }> {
  return new Promise((resolve) => {
    try {
      execFile(
        command,
        ['--version'],
        {
          timeout: timeoutMs,
          windowsHide: true,
          maxBuffer: 256 * 1024,
        },
        (err, stdout, stderr) => {
          if (err) {
            resolve({ ok: false });
            return;
          }
          const combined = `${stdout || ''}\n${stderr || ''}`
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean);
          resolve({
            ok: true,
            version: combined[0] || undefined,
          });
        }
      );
    } catch {
      resolve({ ok: false });
    }
  });
}

function resolveExecutablePath(command: string): Promise<string> {
  if (path.isAbsolute(command) || command.includes(path.sep) || command.includes('/')) {
    return Promise.resolve(command);
  }
  const locator = process.platform === 'win32' ? 'where' : 'which';
  return new Promise((resolve) => {
    try {
      execFile(
        locator,
        [command],
        {
          timeout: 2000,
          windowsHide: true,
        },
        (err, stdout) => {
          if (err || !stdout) {
            resolve(command);
            return;
          }
          const first = stdout
            .split(/\r?\n/)
            .map((line) => line.trim())
            .find(Boolean);
          resolve(first || command);
        }
      );
    } catch {
      resolve(command);
    }
  });
}

function expandGlobPrefixDirs(baseDir: string, prefix: string, suffix: string): string[] {
  const results: string[] = [];
  try {
    const entries = fs.readdirSync(baseDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory() && entry.name.toLowerCase().startsWith(prefix.toLowerCase())) {
        results.push(path.join(baseDir, entry.name, suffix));
      }
    }
  } catch {
    // directory may not exist
  }
  return results;
}

function getWindowsCompilerDirs(): string[] {
  if (process.platform !== 'win32') {
    return [];
  }
  const dirs: string[] = [
    ...expandGlobPrefixDirs('C:\\', 'llvm-mingw', 'bin'),
    'C:\\mingw64\\bin',
    'C:\\msys64\\mingw64\\bin',
    'C:\\msys64\\ucrt64\\bin',
    'C:\\Program Files (x86)\\Dev-Cpp\\MinGW64\\bin',
    'C:\\TDM-GCC-64\\bin',
  ];
  return dirs;
}

function getWindowsPythonCandidates(): string[] {
  if (process.platform !== 'win32') {
    return [];
  }
  const candidates: string[] = [];
  const localAppData = process.env.LOCALAPPDATA;
  if (localAppData) {
    const pyRoot = path.join(localAppData, 'Programs', 'Python');
    for (const dir of expandGlobPrefixDirs(pyRoot, 'Python', '')) {
      candidates.push(path.join(dir, 'python.exe'));
    }
  }
  for (const dir of expandGlobPrefixDirs('C:\\', 'Python', '')) {
    candidates.push(path.join(dir, 'python.exe'));
  }
  return candidates;
}

async function detectOne(
  configuredCommand: string,
  fallbackCommands: string[],
  extraFileCandidates: string[]
): Promise<ProbeResult> {
  const seen = new Set<string>();
  const ordered: string[] = [];

  const pushUnique = (cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;
    const key = process.platform === 'win32' ? trimmed.toLowerCase() : trimmed;
    if (!seen.has(key)) {
      seen.add(key);
      ordered.push(trimmed);
    }
  };

  pushUnique(configuredCommand);
  for (const cmd of fallbackCommands) {
    pushUnique(cmd);
  }
  for (const candidatePath of extraFileCandidates) {
    try {
      if (fs.existsSync(candidatePath)) {
        pushUnique(candidatePath);
      }
    } catch {
      // ignore access errors
    }
  }

  for (const cmd of ordered) {
    const probe = await runVersionProbe(cmd);
    if (probe.ok) {
      const resolvedPath = await resolveExecutablePath(cmd);
      return {
        found: true,
        path: resolvedPath,
        version: probe.version,
      };
    }
  }

  return {
    found: false,
    path: configuredCommand,
  };
}

export async function detectCompilerEnvironment(config: ProjectConfig): Promise<CompilerEnvStatus> {
  const winBins = getWindowsCompilerDirs();
  const exeSuffix = process.platform === 'win32' ? '.exe' : '';

  const cppExtra = winBins.flatMap((dir) => [
    path.join(dir, `g++${exeSuffix}`),
    path.join(dir, `clang++${exeSuffix}`),
  ]);
  const cExtra = winBins.flatMap((dir) => [
    path.join(dir, `gcc${exeSuffix}`),
    path.join(dir, `clang${exeSuffix}`),
  ]);
  const pyExtra = getWindowsPythonCandidates();

  const [cpp, c, py] = await Promise.all([
    detectOne(
      config.compilers.cpp.command,
      ['g++', 'clang++'],
      cppExtra
    ),
    detectOne(
      config.compilers.c.command,
      ['gcc', 'clang'],
      cExtra
    ),
    detectOne(
      config.compilers.py.command,
      process.platform === 'win32' ? ['python', 'python3', 'py'] : ['python3', 'python'],
      pyExtra
    ),
  ]);

  return { cpp, c, py };
}
