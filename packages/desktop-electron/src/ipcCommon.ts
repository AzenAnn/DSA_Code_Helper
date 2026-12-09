import * as fs from 'fs';
import * as path from 'path';
import { app, ipcMain, shell } from 'electron';
import type {
  DsaEngine,
  JudgeEvent,
  LanguageId,
  ProblemDetail,
  ProjectConfig,
} from '@dsa/core';
import { detectCompilerEnvironment } from './envDetector';

export type AppMode = 'user' | 'admin';

export interface AppInfo {
  mode: AppMode;
  version: string;
  dataDir: string;
  bankDir: string;
  workspaceDir: string;
  platform: string;
}

export interface ProblemDetailPayload {
  detail: ProblemDetail;
  samplesWithContent: Array<{ id: string; input: string; output: string; label?: string }>;
  knowledgePointsDetail: Array<{ id: string; name: string; tags: string[]; pitfalls: string[] }>;
}

function defaultTargetFilename(lang: LanguageId): string {
  switch (lang) {
    case 'cpp':
      return 'solution.cpp';
    case 'c':
      return 'solution.c';
    case 'py':
      return 'solution.py';
  }
}

async function resolveWorkspaceTarget(
  engine: DsaEngine,
  problemId: string,
  requestedLanguage?: LanguageId
): Promise<{ detail: ProblemDetail; language: LanguageId; filePath: string }> {
  const [config, detail] = await Promise.all([
    engine.getConfig(),
    engine.repo.getProblemDetail(problemId),
  ]);

  const language: LanguageId =
    requestedLanguage ??
    (detail.languages.includes(config.defaultLanguage)
      ? config.defaultLanguage
      : detail.languages[0] ?? 'cpp');

  const entry = detail.meta.entry_files[language];
  const targetFilename = entry?.target_filename || defaultTargetFilename(language);
  const filePath = path.join(detail.workspaceDir, targetFilename);

  return { detail, language, filePath };
}

async function readTextSafe(filePath: string): Promise<string> {
  try {
    return await fs.promises.readFile(filePath, 'utf8');
  } catch {
    return '';
  }
}

export function registerCommonIpc(engine: DsaEngine, mode: AppMode): void {
  // === Common / App ===
  ipcMain.handle('app:info', async (): Promise<AppInfo> => {
    return {
      mode,
      version: app.getVersion(),
      dataDir: engine.rootDir,
      bankDir: engine.bankDir,
      workspaceDir: engine.workspaceDir,
      platform: process.platform,
    };
  });

  ipcMain.handle('config:get', async (): Promise<ProjectConfig> => {
    return engine.getConfig();
  });

  ipcMain.handle('config:save', async (_event, config: ProjectConfig): Promise<ProjectConfig> => {
    await engine.saveConfig(config);
    return engine.getConfig();
  });

  ipcMain.handle('env:detect', async () => {
    const config = await engine.getConfig();
    return detectCompilerEnvironment(config);
  });

  ipcMain.handle('shell:openExternal', async (_event, url: string): Promise<void> => {
    if (typeof url !== 'string') return;
    const trimmed = url.trim();
    if (!/^(https?:|mailto:)/i.test(trimmed)) {
      throw new Error(`Unsupported external URL protocol: ${trimmed}`);
    }
    await shell.openExternal(trimmed);
  });

  ipcMain.handle('shell:openPath', async (_event, targetPath: string): Promise<void> => {
    if (typeof targetPath !== 'string' || !targetPath.trim()) return;
    const resolved = path.resolve(targetPath);
    try {
      const stat = await fs.promises.stat(resolved);
      if (stat.isFile()) {
        shell.showItemInFolder(resolved);
        return;
      }
    } catch {
      // fall through to openPath
    }
    await shell.openPath(resolved);
  });

  // === Bank & Local Workspace ===
  ipcMain.handle('bank:syllabus', async () => {
    return engine.repo.getSyllabus();
  });

  ipcMain.handle('bank:chapters', async () => {
    return engine.repo.listChapters();
  });

  ipcMain.handle(
    'bank:chapterNotes',
    async (
      _event,
      chapterId: string
    ): Promise<{ chapterId: string; title: string; content: string }> => {
      const chapters = await engine.repo.listChapters();
      const chapter = chapters.find((c) => c.id === chapterId);
      if (!chapter) {
        return { chapterId, title: chapterId, content: '' };
      }
      const content = chapter.notesPath ? await readTextSafe(chapter.notesPath) : '';
      return {
        chapterId: chapter.id,
        title: chapter.title,
        content,
      };
    }
  );

  ipcMain.handle(
    'bank:problemDetail',
    async (_event, problemId: string): Promise<ProblemDetailPayload> => {
      const [detail, syllabus] = await Promise.all([
        engine.repo.getProblemDetail(problemId),
        engine.repo.getSyllabus(),
      ]);

      const samplesWithContent = await Promise.all(
        detail.samples.map(async (sample) => ({
          id: sample.id,
          input: await readTextSafe(sample.inPath),
          output: await readTextSafe(sample.outPath),
          label: sample.label,
        }))
      );

      const kpMap = new Map(syllabus.knowledge_points.map((kp) => [kp.id, kp]));
      const knowledgePointsDetail = detail.knowledgePoints
        .map((kpId) => kpMap.get(kpId))
        .filter((kp): kp is NonNullable<typeof kp> => Boolean(kp))
        .map((kp) => ({
          id: kp.id,
          name: kp.name,
          tags: kp.tags,
          pitfalls: kp.pitfalls,
        }));

      return {
        detail,
        samplesWithContent,
        knowledgePointsDetail,
      };
    }
  );

  ipcMain.handle(
    'workspace:readCode',
    async (
      _event,
      problemId: string,
      language?: LanguageId
    ): Promise<{ filePath: string; language: LanguageId; code: string; exists: boolean }> => {
      const { detail, language: resolvedLang, filePath } = await resolveWorkspaceTarget(
        engine,
        problemId,
        language
      );

      const entry = detail.meta.entry_files[resolvedLang];
      const templateRel = entry?.template || path.join('templates', defaultTargetFilename(resolvedLang));
      const templatePath = path.join(detail.bankDir, templateRel);

      try {
        const code = await fs.promises.readFile(filePath, 'utf8');
        if (detail.meta.judge_mode === 'stdio') {
          const templateCode = await readTextSafe(templatePath);
          if (templateCode && code.trim() === templateCode.trim()) {
            return { filePath, language: resolvedLang, code: '', exists: false };
          }
        }
        return { filePath, language: resolvedLang, code, exists: true };
      } catch {
        // Stdio problems start with a clean blank editor; function-mode problems keep struct/signature template
        if (detail.meta.judge_mode === 'stdio') {
          return { filePath, language: resolvedLang, code: '', exists: false };
        }
        const templateCode = await readTextSafe(templatePath);
        return { filePath, language: resolvedLang, code: templateCode, exists: false };
      }
    }
  );

  ipcMain.handle(
    'workspace:saveCode',
    async (
      _event,
      problemId: string,
      language: LanguageId,
      code: string
    ): Promise<{ filePath: string }> => {
      const { filePath } = await resolveWorkspaceTarget(engine, problemId, language);
      await fs.promises.mkdir(path.dirname(filePath), { recursive: true });
      await fs.promises.writeFile(filePath, code, 'utf8');
      return { filePath };
    }
  );

  ipcMain.handle(
    'workspace:resetCode',
    async (
      _event,
      problemId: string,
      language: LanguageId
    ): Promise<{ filePath: string; code: string }> => {
      const { detail, filePath } = await resolveWorkspaceTarget(engine, problemId, language);
      if (detail.meta.judge_mode === 'stdio') {
        await fs.promises.mkdir(path.dirname(filePath), { recursive: true });
        await fs.promises.writeFile(filePath, '', 'utf8');
        return { filePath, code: '' };
      }
      const resetPath = await engine.sync.resetProblemTemplate(problemId, language);
      const code = await readTextSafe(resetPath);
      return { filePath: resetPath, code };
    }
  );

  // === Local Judging & Custom Run ===
  ipcMain.handle(
    'judge:run',
    async (
      event,
      params: {
        problemId: string;
        language: LanguageId;
        code: string;
        mode: 'samples' | 'all';
      }
    ) => {
      const { filePath } = await resolveWorkspaceTarget(engine, params.problemId, params.language);
      await fs.promises.mkdir(path.dirname(filePath), { recursive: true });
      await fs.promises.writeFile(filePath, params.code, 'utf8');

      return engine.judge.judge(
        {
          problemId: params.problemId,
          sourceFilePath: filePath,
          language: params.language,
          mode: params.mode,
          recordProgress: true,
        },
        (ev: JudgeEvent) => {
          if (!event.sender.isDestroyed()) {
            event.sender.send('dsa:judgeEvent', ev);
          }
        }
      );
    }
  );

  ipcMain.handle(
    'judge:customRun',
    async (
      _event,
      params: {
        problemId?: string;
        language: LanguageId;
        code: string;
        stdin: string;
      }
    ) => {
      return engine.judge.customRun({
        problemId: params.problemId,
        language: params.language,
        sourceCode: params.code,
        stdin: params.stdin,
      });
    }
  );

  // === Local Progress & Sync ===
  ipcMain.handle('progress:get', async () => {
    return engine.progress.getProgress();
  });

  ipcMain.handle('progress:weakPoints', async () => {
    return engine.progress.getWeakKnowledgePoints();
  });

  ipcMain.handle('progress:history', async (_event, limit?: number) => {
    return engine.progress.getHistory(limit);
  });

  ipcMain.handle('sync:check', async () => {
    return engine.sync.checkUpdate();
  });

  ipcMain.handle('sync:apply', async () => {
    return engine.sync.syncNow();
  });
}
