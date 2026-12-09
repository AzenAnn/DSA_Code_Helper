import * as fs from 'fs';
import * as path from 'path';
import { BrowserWindow, dialog, ipcMain, type SaveDialogOptions } from 'electron';
import type {
  CampusServerStatus,
  CampusWsMessage,
  CreateCampusExamInput,
  Difficulty,
  DsaEngine,
  ExamBlueprint,
  JudgeMode,
  LanguageId,
} from '@dsa/core';
import { CampusDb, CampusHubServer, defaultJudgeConcurrency } from '@dsa/server';

export interface AdminIpcHandle {
  stopServer: () => Promise<void>;
}

interface StartServerOpts {
  port?: number;
  name?: string;
  workerConcurrency?: number;
}

interface AdminExamUpdatePatch {
  extendMinutes?: number;
  forceEnd?: boolean;
  title?: string;
  description?: string;
  showLeaderboard?: boolean;
}

function sanitizeFilenameSegment(raw: string): string {
  return (
    raw
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '') || 'exam'
  );
}

async function readTextSafe(filePath: string): Promise<string> {
  try {
    return await fs.promises.readFile(filePath, 'utf8');
  } catch {
    return '';
  }
}

export function registerAdminIpc(
  engine: DsaEngine,
  getWindow: () => BrowserWindow | null
): AdminIpcHandle {
  let server: CampusHubServer | null = null;
  let lastOpts: StartServerOpts = {
    port: 18600,
    name: 'DSA 校园题库与考试中心',
    workerConcurrency: defaultJudgeConcurrency(),
  };

  const hubDataDir = path.join(engine.stateDir, 'campus_hub');

  const sendToRenderer = (msg: CampusWsMessage) => {
    const win = getWindow();
    if (win && !win.isDestroyed() && !win.webContents.isDestroyed()) {
      win.webContents.send('dsa:adminServerEvent', msg);
    }
  };

  const getOfflineStatus = async (): Promise<CampusServerStatus> => {
    if (server) {
      return server.getStatus();
    }
    const db = new CampusDb(hubDataDir);
    await db.load();
    const latest = db.getLatestBankRelease();
    return {
      running: false,
      serverId: db.getServerId(),
      name: lastOpts.name || 'DSA 校园题库与考试中心',
      port: lastOpts.port || 18600,
      urls: [],
      adminSecret: db.getAdminSecret(),
      bankVersion: latest?.version || '0.0.0',
      onlineStudents: 0,
      totalStudents: db.getStudentCount(),
      queuePending: 0,
      queueActive: 0,
      workerConcurrency: lastOpts.workerConcurrency ?? defaultJudgeConcurrency(),
      activeExamCount: 0,
    };
  };

  const requireRunningServer = (): CampusHubServer => {
    if (!server) {
      throw new Error('校园局域网服务端尚未启动，请先在控制台启动服务端');
    }
    return server;
  };

  // === Embedded Campus Hub Server ===
  ipcMain.handle(
    'admin:startServer',
    async (_event, opts?: StartServerOpts): Promise<CampusServerStatus> => {
      const nextOpts: StartServerOpts = {
        port: opts?.port ?? lastOpts.port ?? 18600,
        name: opts?.name?.trim() || lastOpts.name || 'DSA 校园题库与考试中心',
        workerConcurrency:
          opts?.workerConcurrency ?? lastOpts.workerConcurrency ?? defaultJudgeConcurrency(),
      };

      const configChanged =
        nextOpts.port !== lastOpts.port ||
        nextOpts.name !== lastOpts.name ||
        nextOpts.workerConcurrency !== lastOpts.workerConcurrency;

      if (server) {
        const curStatus = server.getStatus();
        if (curStatus.running && !configChanged) {
          return curStatus;
        }
        await server.stop();
        server = null;
      }

      lastOpts = nextOpts;
      server = new CampusHubServer(engine, {
        dataDir: hubDataDir,
        port: nextOpts.port,
        name: nextOpts.name,
        workerConcurrency: nextOpts.workerConcurrency,
        onEvent: (msg) => sendToRenderer(msg),
      });

      return server.start();
    }
  );

  ipcMain.handle('admin:stopServer', async (): Promise<CampusServerStatus> => {
    if (server) {
      await server.stop();
      return server.getStatus();
    }
    return getOfflineStatus();
  });

  ipcMain.handle('admin:getServerStatus', async (): Promise<CampusServerStatus> => {
    return getOfflineStatus();
  });

  ipcMain.handle('admin:listStudents', async () => {
    if (server) {
      return server.listStudents();
    }
    const db = new CampusDb(hubDataDir);
    await db.load();
    return db.listStudents(new Set());
  });

  ipcMain.handle('admin:listExams', async () => {
    if (server) {
      return server.listExams();
    }
    const db = new CampusDb(hubDataDir);
    await db.load();
    return db.listExams();
  });

  ipcMain.handle('admin:createExam', async (_event, input: CreateCampusExamInput) => {
    return requireRunningServer().createExam(input);
  });

  ipcMain.handle(
    'admin:updateExam',
    async (_event, examId: string, patch: AdminExamUpdatePatch) => {
      const srv = requireRunningServer();
      return srv.updateExam(examId, {
        title: patch.title,
        description: patch.description,
        extendMinutes: patch.extendMinutes,
        showLeaderboard: patch.showLeaderboard,
        status: patch.forceEnd ? 'ended' : undefined,
      });
    }
  );

  ipcMain.handle('admin:deleteExam', async (_event, examId: string): Promise<{ ok: boolean }> => {
    const ok = requireRunningServer().deleteExam(examId);
    return { ok };
  });

  ipcMain.handle('admin:getExamLeaderboard', async (_event, examId: string) => {
    if (server) {
      return server.getLeaderboard(examId);
    }
    const db = new CampusDb(hubDataDir);
    await db.load();
    return db.computeLeaderboard(examId);
  });

  ipcMain.handle('admin:getExamSubmissions', async (_event, examId: string) => {
    if (server) {
      return server.getExamSubmissions(examId);
    }
    const db = new CampusDb(hubDataDir);
    await db.load();
    return db.listExamSubmissions(examId);
  });

  ipcMain.handle(
    'admin:exportExamCsv',
    async (_event, examId: string): Promise<{ savedPath: string | null; rowCount: number }> => {
      let exported: { csv: string; rowCount: number };
      if (server) {
        exported = server.exportExamCsv(examId);
      } else {
        const db = new CampusDb(hubDataDir);
        await db.load();
        exported = db.exportExamCsv(examId);
      }

      const win = getWindow();
      const safeName = sanitizeFilenameSegment(examId);
      const dialogOpts: SaveDialogOptions = {
        title: '导出考试成绩 CSV',
        defaultPath: `exam_${safeName}_grades.csv`,
        filters: [
          { name: 'CSV 文件 (*.csv)', extensions: ['csv'] },
          { name: '所有文件', extensions: ['*'] },
        ],
      };

      const result = win
        ? await dialog.showSaveDialog(win, dialogOpts)
        : await dialog.showSaveDialog(dialogOpts);

      if (result.canceled || !result.filePath) {
        return { savedPath: null, rowCount: exported.rowCount };
      }

      // Ensure UTF-8 BOM so Microsoft Excel displays Chinese headers/names cleanly
      const content = exported.csv.startsWith('\uFEFF') ? exported.csv : `\uFEFF${exported.csv}`;
      await fs.promises.writeFile(result.filePath, content, 'utf8');
      return { savedPath: result.filePath, rowCount: exported.rowCount };
    }
  );

  ipcMain.handle(
    'admin:broadcast',
    async (_event, params: { title: string; message: string; examId?: string }) => {
      return requireRunningServer().broadcastNotice(params.title, params.message, params.examId);
    }
  );

  ipcMain.handle('admin:listNotices', async () => {
    if (server) {
      return server.listNotices();
    }
    const db = new CampusDb(hubDataDir);
    await db.load();
    return db.listNotices();
  });

  ipcMain.handle(
    'admin:publishBank',
    async (_event, params: { version?: string; changelog?: string }) => {
      return requireRunningServer().publishBank(params);
    }
  );

  ipcMain.handle('admin:listBankReleases', async () => {
    if (server) {
      return server.listBankReleases();
    }
    const db = new CampusDb(hubDataDir);
    await db.load();
    return db.listBankReleases();
  });

  // === Exam Blueprints (bank/exams/*.json) ===
  ipcMain.handle('admin:listBlueprints', async (): Promise<ExamBlueprint[]> => {
    return engine.exam.listExams();
  });

  ipcMain.handle(
    'admin:saveBlueprint',
    async (_event, blueprint: ExamBlueprint): Promise<ExamBlueprint> => {
      const id = sanitizeFilenameSegment(blueprint.id || blueprint.title || 'exam');
      const normalized: ExamBlueprint = {
        id,
        title: (blueprint.title || id).trim(),
        description: blueprint.description || '',
        durationMinutes:
          typeof blueprint.durationMinutes === 'number' && blueprint.durationMinutes > 0
            ? Math.round(blueprint.durationMinutes)
            : 120,
        allowedLanguages:
          Array.isArray(blueprint.allowedLanguages) && blueprint.allowedLanguages.length > 0
            ? blueprint.allowedLanguages
            : ['cpp', 'c', 'py'],
        questions: Array.isArray(blueprint.questions) ? blueprint.questions : [],
      };

      const examsDir = path.join(engine.bankDir, 'exams');
      await fs.promises.mkdir(examsDir, { recursive: true });
      const filePath = path.join(examsDir, `${id}.json`);
      await fs.promises.writeFile(filePath, JSON.stringify(normalized, null, 2) + '\n', 'utf8');
      return normalized;
    }
  );

  // === Bank Authoring & Quality Control ===
  ipcMain.handle(
    'admin:createChapter',
    async (
      _event,
      opts: { id: string; order: number; title: string; description?: string }
    ): Promise<{ path: string }> => {
      const createdPath = await engine.admin.createChapter(opts);
      return { path: createdPath };
    }
  );

  ipcMain.handle(
    'admin:createProblem',
    async (
      _event,
      opts: {
        chapterId: string;
        folderName: string;
        code: string;
        title: string;
        difficulty?: Difficulty;
        judgeMode?: JudgeMode;
        languages?: LanguageId[];
        knowledgePoints?: string[];
      }
    ): Promise<{ path: string }> => {
      const createdPath = await engine.admin.createProblem(opts);
      return { path: createdPath };
    }
  );

  ipcMain.handle(
    'admin:readProblemRaw',
    async (
      _event,
      problemId: string
    ): Promise<{ readme: string; templateCpp: string; problemJson: string }> => {
      const detail = await engine.repo.getProblemDetail(problemId);
      const readmePath = path.join(detail.bankDir, 'README.md');
      const problemJsonPath = path.join(detail.bankDir, 'problem.json');
      const cppRel = detail.meta.entry_files.cpp?.template || path.join('templates', 'solution.cpp');
      const templateCppPath = path.join(detail.bankDir, cppRel);

      const [readme, templateCpp, problemJson] = await Promise.all([
        readTextSafe(readmePath),
        readTextSafe(templateCppPath),
        readTextSafe(problemJsonPath),
      ]);

      return { readme, templateCpp, problemJson };
    }
  );

  ipcMain.handle(
    'admin:saveProblemRaw',
    async (
      _event,
      problemId: string,
      data: { readme?: string; templateCpp?: string; problemJson?: string }
    ): Promise<{ ok: boolean }> => {
      const detail = await engine.repo.getProblemDetail(problemId);

      if (typeof data.problemJson === 'string') {
        // Validate JSON syntax before saving
        try {
          JSON.parse(data.problemJson);
        } catch (err) {
          throw new Error(
            `problem.json 格式错误: ${err instanceof Error ? err.message : String(err)}`
          );
        }
        await fs.promises.writeFile(
          path.join(detail.bankDir, 'problem.json'),
          data.problemJson,
          'utf8'
        );
      }

      if (typeof data.readme === 'string') {
        await fs.promises.writeFile(path.join(detail.bankDir, 'README.md'), data.readme, 'utf8');
      }

      if (typeof data.templateCpp === 'string') {
        const cppRel =
          detail.meta.entry_files.cpp?.template || path.join('templates', 'solution.cpp');
        const templateCppPath = path.join(detail.bankDir, cppRel);
        await fs.promises.mkdir(path.dirname(templateCppPath), { recursive: true });
        await fs.promises.writeFile(templateCppPath, data.templateCpp, 'utf8');
      }

      return { ok: true };
    }
  );

  ipcMain.handle('admin:verifyBank', async (_event, problemId?: string) => {
    return engine.admin.verify(problemId);
  });

  ipcMain.handle('admin:getCoverage', async () => {
    return engine.admin.getCoverage();
  });

  ipcMain.handle(
    'admin:buildManifest',
    async (_event, opts?: { version?: string; changelog?: string }) => {
      return engine.admin.buildManifest(opts);
    }
  );

  return {
    stopServer: async () => {
      if (server) {
        const srv = server;
        server = null;
        await srv.stop();
      }
    },
  };
}
