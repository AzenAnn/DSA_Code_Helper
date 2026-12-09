import * as fs from 'fs';
import * as path from 'path';
import { spawnSync } from 'child_process';
import { CompilerPreset, LanguageId, ProjectConfig } from './types';

let cachedPythonCmd: string | null = null;

function isCommandAvailable(command: string): boolean {
  try {
    const result = spawnSync(command, ['--version'], {
      stdio: 'ignore',
      windowsHide: true,
      timeout: 3000,
    });
    return !result.error && result.status === 0;
  } catch {
    return false;
  }
}

export function detectPythonCommand(): string {
  if (cachedPythonCmd) {
    return cachedPythonCmd;
  }
  const candidates =
    process.platform === 'win32' ? ['python', 'python3', 'py'] : ['python3', 'python'];
  for (const candidate of candidates) {
    if (isCommandAvailable(candidate)) {
      cachedPythonCmd = candidate;
      return candidate;
    }
  }
  cachedPythonCmd = process.platform === 'win32' ? 'python' : 'python3';
  return cachedPythonCmd;
}

export function resolvePythonFallback(configuredCommand: string): string {
  if (configuredCommand !== 'python' && configuredCommand !== 'python3') {
    return configuredCommand;
  }
  if (isCommandAvailable(configuredCommand)) {
    return configuredCommand;
  }
  const alt = configuredCommand === 'python' ? 'python3' : 'python';
  if (isCommandAvailable(alt)) {
    return alt;
  }
  return configuredCommand;
}

export function getDefaultConfig(): ProjectConfig {
  const pyCmd = detectPythonCommand();
  return {
    defaultLanguage: 'cpp',
    compilers: {
      cpp: {
        command: 'g++',
        args: ['-O2', '-std=c++17', '-Wall', '-Wno-unused-result', '{src}', '-o', '{bin}'],
        isCompiled: true,
      },
      c: {
        command: 'gcc',
        args: ['-O2', '-std=c11', '-Wall', '{src}', '-o', '{bin}'],
        isCompiled: true,
      },
      py: {
        command: pyCmd,
        args: ['-m', 'py_compile', '{src}'],
        runCommand: pyCmd,
        runArgs: ['{src}'],
        isCompiled: false,
      },
    },
    sync: {
      type: 'local',
      localPath: '',
    },
  };
}

export async function loadConfig(rootDir: string): Promise<ProjectConfig> {
  const defaults = getDefaultConfig();
  const configPath = path.join(rootDir, '.ds-judge', 'config.json');

  let raw: Partial<ProjectConfig> | null = null;
  try {
    const content = await fs.promises.readFile(configPath, 'utf8');
    raw = JSON.parse(content) as Partial<ProjectConfig>;
  } catch {
    return defaults;
  }

  const mergedCompilers: Record<LanguageId, CompilerPreset> = {
    cpp: { ...defaults.compilers.cpp, ...(raw.compilers?.cpp ?? {}) },
    c: { ...defaults.compilers.c, ...(raw.compilers?.c ?? {}) },
    py: { ...defaults.compilers.py, ...(raw.compilers?.py ?? {}) },
  };

  // Auto-resolve python vs python3 cross-platform if needed
  mergedCompilers.py.command = resolvePythonFallback(mergedCompilers.py.command);
  if (mergedCompilers.py.runCommand) {
    mergedCompilers.py.runCommand = resolvePythonFallback(mergedCompilers.py.runCommand);
  } else {
    mergedCompilers.py.runCommand = mergedCompilers.py.command;
  }

  return {
    defaultLanguage: raw.defaultLanguage ?? defaults.defaultLanguage,
    compilers: mergedCompilers,
    sync: {
      ...defaults.sync,
      ...(raw.sync ?? {}),
    },
  };
}

export async function saveConfig(rootDir: string, config: ProjectConfig): Promise<void> {
  const stateDir = path.join(rootDir, '.ds-judge');
  await fs.promises.mkdir(stateDir, { recursive: true });
  const configPath = path.join(stateDir, 'config.json');
  const tmpPath = `${configPath}.tmp.${process.pid}.${Date.now()}`;
  const serialized = JSON.stringify(config, null, 2) + '\n';
  await fs.promises.writeFile(tmpPath, serialized, 'utf8');
  try {
    await fs.promises.rename(tmpPath, configPath);
  } catch {
    await fs.promises.writeFile(configPath, serialized, 'utf8');
    await fs.promises.rm(tmpPath, { force: true }).catch(() => undefined);
  }
}
