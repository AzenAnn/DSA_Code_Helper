import * as fs from 'fs';
import * as path from 'path';
import { DsaEngine, ProjectConfig } from './types';
import { loadConfig, saveConfig } from './config';
import { RepoScanner } from './scanner';
import { ProgressStore } from './progress';
import { JudgeEngine } from './judge';
import { SyncManager } from './sync';
import { AdminService } from './admin';
import { ExamService } from './exam';

export * from './types';
export * from './campus-types';
export * from './config';
export * from './scanner';
export * from './comparator';
export * from './sandbox';
export * from './judge';
export * from './sync';
export * from './progress';
export * from './admin';
export * from './exam';

function isDirSync(p: string): boolean {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
}

export function findProjectRoot(startDir?: string): string {
  const initial = path.resolve(startDir || process.cwd());
  let current = initial;

  // If startDir is a file, begin from its parent directory
  try {
    if (fs.statSync(current).isFile()) {
      current = path.dirname(current);
    }
  } catch {
    // keep current
  }

  while (true) {
    if (isDirSync(path.join(current, 'bank')) || isDirSync(path.join(current, '.ds-judge'))) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) {
      return initial;
    }
    current = parent;
  }
}

export function createEngine(rootDir: string): DsaEngine {
  const resolvedRoot = path.resolve(rootDir);
  const repo = new RepoScanner(resolvedRoot);
  const progress = new ProgressStore(resolvedRoot, repo);
  const judge = new JudgeEngine(resolvedRoot, repo, progress);
  const sync = new SyncManager(resolvedRoot, repo, progress);
  const admin = new AdminService(resolvedRoot, repo, judge);
  const exam = new ExamService(resolvedRoot, repo, judge);

  return {
    rootDir: resolvedRoot,
    bankDir: path.join(resolvedRoot, 'bank'),
    workspaceDir: path.join(resolvedRoot, 'workspace'),
    stateDir: path.join(resolvedRoot, '.ds-judge'),
    getConfig: (): Promise<ProjectConfig> => loadConfig(resolvedRoot),
    saveConfig: (config: ProjectConfig): Promise<void> => saveConfig(resolvedRoot, config),
    repo,
    judge,
    sync,
    progress,
    admin,
    exam,
  };
}
