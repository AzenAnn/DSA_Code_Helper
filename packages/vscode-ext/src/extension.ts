import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';
import {
  createEngine,
  findProjectRoot,
  type DsaEngine,
  type JudgeEvent,
  type LanguageId,
  type ProblemDetail,
  type SyncDiffReport,
} from '@dsa/core';
import { JudgeCodeLensProvider } from './codeLens';
import { StatusBarManager } from './statusBar';
import {
  ChapterTreeProvider,
  NotesTreeItem,
  ProblemTreeItem,
} from './treeProvider';
import {
  JudgeReportPanel,
  showDashboardWebview,
  showProblemWebview,
} from './webviews';

let engineInstance: DsaEngine | null = null;

function initEngine(): DsaEngine | null {
  const folders = vscode.workspace.workspaceFolders;
  if (!folders || folders.length === 0) {
    return null;
  }

  const firstDir = folders[0].uri.fsPath;
  try {
    const rootDir = findProjectRoot(firstDir);
    return createEngine(rootDir);
  } catch {
    // Fallback to workspace folder root if bank/syllabus.json hasn't been synced yet
    return createEngine(firstDir);
  }
}

function getEngine(): DsaEngine | null {
  if (!engineInstance) {
    engineInstance = initEngine();
  }
  return engineInstance;
}

function requireEngine(): DsaEngine | null {
  const engine = getEngine();
  if (!engine) {
    void vscode.window.showWarningMessage(
      '未检测到打开的工作区目录，请先在 VS Code 中打开 DSA 题库项目文件夹。'
    );
    return null;
  }
  return engine;
}

function getConfiguredLanguage(): LanguageId {
  const val = vscode.workspace
    .getConfiguration('dsaHelper')
    .get<string>('defaultLanguage', 'cpp');
  if (val === 'c' || val === 'py' || val === 'cpp') {
    return val;
  }
  return 'cpp';
}

function inferLanguageFromPath(filePath: string): LanguageId | undefined {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.cpp' || ext === '.cc' || ext === '.cxx') {
    return 'cpp';
  }
  if (ext === '.c') {
    return 'c';
  }
  if (ext === '.py') {
    return 'py';
  }
  return undefined;
}

function pickLanguageForProblem(
  detail: ProblemDetail,
  preferred: LanguageId
): LanguageId {
  if (detail.languages.includes(preferred)) {
    return preferred;
  }
  return detail.languages[0] ?? 'cpp';
}

function getExpectedSolutionPath(detail: ProblemDetail, lang: LanguageId): string {
  const entry = detail.meta.entry_files[lang];
  const fileName = entry?.target_filename ?? `solution.${lang}`;
  return path.join(detail.workspaceDir, fileName);
}

async function ensureSolutionFile(
  engine: DsaEngine,
  detail: ProblemDetail,
  lang: LanguageId
): Promise<string> {
  const targetPath = getExpectedSolutionPath(detail, lang);
  if (fs.existsSync(targetPath)) {
    return targetPath;
  }
  return engine.sync.resetProblemTemplate(detail.id, lang);
}

async function saveDocumentIfDirty(filePath: string): Promise<void> {
  const autoSave = vscode.workspace
    .getConfiguration('dsaHelper')
    .get<boolean>('autoSaveBeforeJudge', true);
  if (!autoSave) {
    return;
  }

  const normalized = path.resolve(filePath);
  for (const doc of vscode.workspace.textDocuments) {
    if (
      doc.uri.scheme === 'file' &&
      path.resolve(doc.uri.fsPath) === normalized &&
      doc.isDirty
    ) {
      await doc.save();
    }
  }
}

function formatSyncSummary(report: SyncDiffReport): string {
  const parts: string[] = [
    `题库已更新 (${report.previousVersion || '初始'} → ${report.currentVersion})`,
  ];
  if (report.addedProblems.length > 0) {
    parts.push(`新增 ${report.addedProblems.length} 题`);
  }
  if (report.updatedProblems.length > 0) {
    parts.push(`更新 ${report.updatedProblems.length} 题`);
  }
  if (report.templateConflicts.length > 0) {
    parts.push(`模板冲突 ${report.templateConflicts.length} 处 (已保留原文件并生成新模板副本)`);
  }
  if (report.archivedProblems.length > 0) {
    parts.push(`归档 ${report.archivedProblems.length} 题`);
  }
  if (
    report.addedProblems.length === 0 &&
    report.updatedProblems.length === 0 &&
    report.templateConflicts.length === 0 &&
    report.archivedProblems.length === 0
  ) {
    parts.push(`共 ${report.unchangedCount} 题无变化`);
  }
  return parts.join('，');
}

export function activate(context: vscode.ExtensionContext): void {
  engineInstance = initEngine();

  const treeProvider = new ChapterTreeProvider(() => getEngine());
  const codeLensProvider = new JudgeCodeLensProvider(() => getEngine());
  const statusBar = new StatusBarManager(() => getEngine());

  const treeView = vscode.window.createTreeView('dsaChaptersView', {
    treeDataProvider: treeProvider,
    showCollapseAll: true,
  });

  const codeLensReg = vscode.languages.registerCodeLensProvider(
    { scheme: 'file', pattern: '**/*.{cpp,c,py}' },
    codeLensProvider
  );

  const refreshAll = async (): Promise<void> => {
    treeProvider.refresh();
    codeLensProvider.refresh();
    await statusBar.refresh();
  };

  const openProblemCommand = async (
    arg?: string | ProblemTreeItem
  ): Promise<void> => {
    const engine = requireEngine();
    if (!engine) {
      return;
    }

    let problemId: string | undefined;
    if (typeof arg === 'string') {
      problemId = arg;
    } else if (arg instanceof ProblemTreeItem) {
      problemId = arg.problem.id;
    } else {
      const problems = await engine.repo.listProblems();
      if (problems.length === 0) {
        void vscode.window.showInformationMessage('题库中暂无题目，请先同步题库。');
        return;
      }
      const picked = await vscode.window.showQuickPick(
        problems.map((p) => ({
          label: `[${p.code}] ${p.title}`,
          description: `${p.difficulty} · ${p.judgeMode === 'function' ? '函数题' : '标准IO'}`,
          detail: p.id,
          problemId: p.id,
        })),
        { placeHolder: '选择要打开的题目' }
      );
      if (!picked) {
        return;
      }
      problemId = picked.problemId;
    }

    try {
      const [detail, progress] = await Promise.all([
        engine.repo.getProblemDetail(problemId),
        engine.progress.getProgress(),
      ]);

      const preferredLang = getConfiguredLanguage();
      const lang = pickLanguageForProblem(detail, preferredLang);
      const solutionPath = await ensureSolutionFile(engine, detail, lang);

      const doc = await vscode.workspace.openTextDocument(
        vscode.Uri.file(solutionPath)
      );
      await vscode.window.showTextDocument(doc, {
        viewColumn: vscode.ViewColumn.One,
        preserveFocus: false,
      });

      showProblemWebview(detail, progress.problems[problemId], {
        viewColumn: vscode.ViewColumn.Two,
        preserveFocus: true,
        onAction: (action, pid) => {
          if (action === 'judgeSamples') {
            void vscode.commands.executeCommand(
              'dsaHelper.judgeSamples',
              pid,
              solutionPath
            );
          } else if (action === 'judgeCurrent') {
            void vscode.commands.executeCommand(
              'dsaHelper.judgeCurrent',
              pid,
              solutionPath
            );
          } else if (action === 'resetTemplate') {
            void vscode.commands.executeCommand('dsaHelper.resetTemplate', pid);
          }
        },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      void vscode.window.showErrorMessage(`打开题目失败：${msg}`);
    }
  };

  const openChapterNotesCommand = async (
    arg?: string | NotesTreeItem
  ): Promise<void> => {
    const engine = requireEngine();
    if (!engine) {
      return;
    }

    let notesPath: string | undefined;
    if (typeof arg === 'string') {
      notesPath = arg;
    } else if (arg instanceof NotesTreeItem) {
      notesPath = arg.notesPath;
    } else {
      const chapters = await engine.repo.listChapters();
      const withNotes = chapters.filter((c) => c.notesPath && fs.existsSync(c.notesPath));
      if (withNotes.length === 0) {
        void vscode.window.showInformationMessage('当前题库中没有章节笔记文件。');
        return;
      }
      const picked = await vscode.window.showQuickPick(
        withNotes.map((c) => ({
          label: `${String(c.order).padStart(2, '0')} ${c.title}`,
          description: c.description,
          notesPath: c.notesPath as string,
        })),
        { placeHolder: '选择要查看的章节考点笔记' }
      );
      if (!picked) {
        return;
      }
      notesPath = picked.notesPath;
    }

    if (!fs.existsSync(notesPath)) {
      void vscode.window.showWarningMessage(`找不到章节笔记文件：${notesPath}`);
      return;
    }

    await vscode.commands.executeCommand(
      'markdown.showPreview',
      vscode.Uri.file(notesPath)
    );
  };

  const runJudgeCommand = async (
    mode: 'samples' | 'all',
    arg0?: string | vscode.Uri | ProblemTreeItem,
    arg1?: string
  ): Promise<void> => {
    const engine = requireEngine();
    if (!engine) {
      return;
    }

    let problemId: string | undefined;
    let sourceFilePath: string | undefined;

    if (arg0 instanceof vscode.Uri) {
      sourceFilePath = arg0.fsPath;
    } else if (arg0 instanceof ProblemTreeItem) {
      problemId = arg0.problem.id;
    } else if (typeof arg0 === 'string') {
      problemId = arg0;
      if (typeof arg1 === 'string') {
        sourceFilePath = arg1;
      }
    }

    if (!sourceFilePath) {
      const activeDoc = vscode.window.activeTextEditor?.document;
      if (activeDoc && activeDoc.uri.scheme === 'file') {
        const activePath = activeDoc.uri.fsPath;
        if (!problemId) {
          sourceFilePath = activePath;
        } else {
          const resolvedActive = await engine.repo.resolveProblemByFilePath(activePath);
          if (resolvedActive === problemId) {
            sourceFilePath = activePath;
          }
        }
      }
    }

    if (!problemId && sourceFilePath) {
      problemId = (await engine.repo.resolveProblemByFilePath(sourceFilePath)) ?? undefined;
    }

    if (problemId && !sourceFilePath) {
      try {
        const detail = await engine.repo.getProblemDetail(problemId);
        const lang = pickLanguageForProblem(detail, getConfiguredLanguage());
        sourceFilePath = await ensureSolutionFile(engine, detail, lang);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        void vscode.window.showErrorMessage(`无法定位题目代码文件：${msg}`);
        return;
      }
    }

    if (!problemId || !sourceFilePath) {
      void vscode.window.showWarningMessage(
        '无法识别当前文件对应的 DSA 题目，请先从侧边栏打开一道题目后再评测。'
      );
      return;
    }

    const resolvedProblemId = problemId;
    const resolvedSourcePath = sourceFilePath;

    await saveDocumentIfDirty(resolvedSourcePath);

    const language = inferLanguageFromPath(resolvedSourcePath);
    const modeLabel = mode === 'samples' ? '公开样例' : '全部测试点';
    const reportPanel = JudgeReportPanel.createOrShow(vscode.ViewColumn.Beside);
    reportPanel.startRun(resolvedProblemId, mode);

    const abortController = new AbortController();

    try {
      const summary = await vscode.window.withProgress(
        {
          location: vscode.ProgressLocation.Notification,
          title: `DSA 评测 (${modeLabel})`,
          cancellable: true,
        },
        async (progress, token) => {
          token.onCancellationRequested(() => {
            abortController.abort();
          });

          const onEvent = (event: JudgeEvent): void => {
            reportPanel.postEvent(event);
            switch (event.type) {
              case 'start':
                progress.report({
                  message: `${event.title} (共 ${event.totalCases} 个测试点)`,
                });
                break;
              case 'compiling':
                progress.report({
                  message: `正在编译 (${event.language.toUpperCase()})...`,
                });
                break;
              case 'case_start':
                progress.report({
                  message: `正在运行测试点 ${event.index}/${event.total} (${event.caseId})...`,
                });
                break;
              default:
                break;
            }
          };

          return engine.judge.judge(
            {
              problemId: resolvedProblemId,
              sourceFilePath: resolvedSourcePath,
              language,
              mode,
              recordProgress: mode === 'all',
              signal: abortController.signal,
            },
            onEvent
          );
        }
      );

      if (summary.verdict === 'AC') {
        void vscode.window.showInformationMessage(
          `[AC] ${summary.code} ${summary.title}：通过 ${summary.passed}/${summary.total} (${summary.score}/${summary.maxScore}分，最大耗时 ${summary.maxTimeMs}ms)`
        );
      } else {
        void vscode.window.showWarningMessage(
          `[${summary.verdict}] ${summary.code} ${summary.title}：通过 ${summary.passed}/${summary.total} (${summary.score}/${summary.maxScore}分)`
        );
      }

      await refreshAll();
    } catch (err) {
      if (abortController.signal.aborted) {
        reportPanel.postEvent({
          type: 'error',
          code: 'CANCELLED',
          message: '评测已被用户取消。',
        });
        void vscode.window.showInformationMessage('已取消本次评测。');
      } else {
        const msg = err instanceof Error ? err.message : String(err);
        reportPanel.postEvent({
          type: 'error',
          code: 'JUDGE_ERROR',
          message: msg,
        });
        void vscode.window.showErrorMessage(`评测过程发生错误：${msg}`);
      }
    }
  };

  const resetTemplateCommand = async (
    arg?: string | ProblemTreeItem | vscode.Uri
  ): Promise<void> => {
    const engine = requireEngine();
    if (!engine) {
      return;
    }

    let problemId: string | undefined;
    let detectedLang: LanguageId | undefined;

    if (typeof arg === 'string') {
      problemId = arg;
    } else if (arg instanceof ProblemTreeItem) {
      problemId = arg.problem.id;
    } else if (arg instanceof vscode.Uri) {
      problemId =
        (await engine.repo.resolveProblemByFilePath(arg.fsPath)) ?? undefined;
      detectedLang = inferLanguageFromPath(arg.fsPath);
    } else {
      const activePath = vscode.window.activeTextEditor?.document.uri.fsPath;
      if (activePath) {
        problemId =
          (await engine.repo.resolveProblemByFilePath(activePath)) ?? undefined;
        detectedLang = inferLanguageFromPath(activePath);
      }
    }

    if (!problemId) {
      void vscode.window.showWarningMessage(
        '请先选择一道题目或在题目代码文件中执行重置模板。'
      );
      return;
    }

    const confirmed = await vscode.window.showWarningMessage(
      `确定要重置题目 ${problemId} 的代码模板吗？当前解题代码将被覆盖。`,
      { modal: true },
      '确认重置'
    );
    if (confirmed !== '确认重置') {
      return;
    }

    try {
      const detail = await engine.repo.getProblemDetail(problemId);
      const lang = pickLanguageForProblem(
        detail,
        detectedLang ?? getConfiguredLanguage()
      );
      const resetPath = await engine.sync.resetProblemTemplate(problemId, lang);

      const doc = await vscode.workspace.openTextDocument(
        vscode.Uri.file(resetPath)
      );
      await vscode.window.showTextDocument(doc, {
        viewColumn: vscode.ViewColumn.One,
        preserveFocus: false,
      });

      void vscode.window.showInformationMessage(
        `已重置 [${detail.code}] ${detail.title} (${lang.toUpperCase()}) 的代码模板。`
      );
      codeLensProvider.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      void vscode.window.showErrorMessage(`重置代码模板失败：${msg}`);
    }
  };

  const syncBankCommand = async (): Promise<void> => {
    const engine = requireEngine();
    if (!engine) {
      return;
    }

    try {
      const report = await vscode.window.withProgress(
        {
          location: vscode.ProgressLocation.Notification,
          title: '正在更新 DSA 题库...',
          cancellable: false,
        },
        async (progress) => {
          let lastPercent = 0;
          return engine.sync.syncNow((msg, percent) => {
            const clamped = Math.max(lastPercent, Math.min(100, percent));
            const increment = clamped - lastPercent;
            lastPercent = clamped;
            progress.report({ message: msg, increment });
          });
        }
      );

      statusBar.setSyncUpToDate(report.currentVersion);
      await refreshAll();

      const summaryText = formatSyncSummary(report);
      if (report.templateConflicts.length > 0) {
        const conflictFiles = report.templateConflicts
          .map((c) => `${c.problemId} → ${c.newTemplatePath}`)
          .join('\n');
        void vscode.window.showWarningMessage(
          `${summaryText}\n新模板文件：\n${conflictFiles}`
        );
      } else {
        void vscode.window.showInformationMessage(summaryText);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      void vscode.window.showErrorMessage(`更新题库失败：${msg}`);
    }
  };

  const openDashboardCommand = async (): Promise<void> => {
    const engine = requireEngine();
    if (!engine) {
      return;
    }

    try {
      const [chapters, progress, weakPoints] = await Promise.all([
        engine.repo.listChapters(),
        engine.progress.getProgress(),
        engine.progress.getWeakKnowledgePoints(),
      ]);

      showDashboardWebview(chapters, progress, weakPoints, {
        viewColumn: vscode.ViewColumn.One,
        onOpenProblem: (pid) => {
          void vscode.commands.executeCommand('dsaHelper.openProblem', pid);
        },
        onSyncBank: () => {
          void vscode.commands.executeCommand('dsaHelper.syncBank');
        },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      void vscode.window.showErrorMessage(`打开备考看板失败：${msg}`);
    }
  };

  const switchLanguageCommand = async (): Promise<void> => {
    const current = getConfiguredLanguage();
    const picked = await vscode.window.showQuickPick(
      [
        {
          label: 'C++ (cpp)',
          description: current === 'cpp' ? '当前默认' : 'g++ -std=c++17',
          lang: 'cpp' as LanguageId,
        },
        {
          label: 'C (c)',
          description: current === 'c' ? '当前默认' : 'gcc -std=c11',
          lang: 'c' as LanguageId,
        },
        {
          label: 'Python (py)',
          description: current === 'py' ? '当前默认' : 'Python 3',
          lang: 'py' as LanguageId,
        },
      ],
      { placeHolder: '选择默认作答编程语言' }
    );

    if (!picked) {
      return;
    }

    const configTarget = vscode.workspace.workspaceFolders?.length
      ? vscode.ConfigurationTarget.Workspace
      : vscode.ConfigurationTarget.Global;
    await vscode.workspace
      .getConfiguration('dsaHelper')
      .update('defaultLanguage', picked.lang, configTarget);

    const engine = getEngine();
    if (engine) {
      try {
        const cfg = await engine.getConfig();
        await engine.saveConfig({ ...cfg, defaultLanguage: picked.lang });
      } catch {
        // Ignore if project config cannot be written yet
      }
    }

    void vscode.window.showInformationMessage(
      `已切换默认作答语言为：${picked.label}`
    );
  };

  const startExamCommand = async (): Promise<void> => {
    const engine = requireEngine();
    if (!engine) {
      return;
    }

    try {
      const [activeSession, exams] = await Promise.all([
        engine.exam.getActiveSession(),
        engine.exam.listExams(),
      ]);

      if (activeSession) {
        const remainMin = Math.max(
          0,
          Math.ceil((Date.parse(activeSession.endsAt) - Date.now()) / 60000)
        );
        const action = await vscode.window.showQuickPick(
          [
            {
              label: '$(window) 在独立新窗口打开考场工作区',
              description: activeSession.workspaceDir,
              action: 'openNewWindow' as const,
            },
            {
              label: '$(book) 打开本次考试导览 (EXAM_GUIDE.md)',
              description: `剩余约 ${remainMin} 分钟`,
              action: 'openGuide' as const,
            },
            {
              label: '$(check-all) 立即交卷并汇总成绩',
              description: `场次 ${activeSession.sessionId}`,
              action: 'finish' as const,
            },
          ],
          {
            placeHolder: `进行中的模拟考试：${activeSession.title}（剩余约 ${remainMin} 分钟）`,
          }
        );

        if (!action) {
          return;
        }

        if (action.action === 'openNewWindow') {
          await vscode.commands.executeCommand(
            'vscode.openFolder',
            vscode.Uri.file(activeSession.workspaceDir),
            { forceNewWindow: true }
          );
          return;
        }

        if (action.action === 'openGuide') {
          const guidePath = path.join(activeSession.workspaceDir, 'EXAM_GUIDE.md');
          if (fs.existsSync(guidePath)) {
            await vscode.commands.executeCommand(
              'markdown.showPreview',
              vscode.Uri.file(guidePath)
            );
          } else {
            void vscode.window.showInformationMessage(
              `当前考场工作区位于：${activeSession.workspaceDir}`
            );
          }
          return;
        }

        const confirmed = await vscode.window.showWarningMessage(
          `确定结束模拟考试「${activeSession.title}」并交卷计分吗？`,
          { modal: true },
          '确认交卷'
        );
        if (confirmed !== '确认交卷') {
          return;
        }
        const finished = await engine.exam.finishExam(activeSession.sessionId);
        void vscode.window.showInformationMessage(
          `模拟考试「${finished.title}」已交卷！总分：${finished.totalScore ?? 0}/${finished.maxTotalScore ?? 0}`
        );
        return;
      }

      if (exams.length === 0) {
        const readmePath = path.join(engine.bankDir, 'exams', 'README.md');
        const choice = await vscode.window.showInformationMessage(
          '当前 bank/exams/ 目录尚未配置模拟考试蓝图。可将符合规范的 *.json 蓝图文件放入 bank/exams/ 开启限时独立考场。',
          '查看蓝图格式说明'
        );
        if (choice === '查看蓝图格式说明' && fs.existsSync(readmePath)) {
          await vscode.commands.executeCommand(
            'markdown.showPreview',
            vscode.Uri.file(readmePath)
          );
        }
        return;
      }

      const picked = await vscode.window.showQuickPick(
        exams.map((exam) => {
          const totalWeight = exam.questions.reduce((sum, q) => sum + q.weight, 0);
          return {
            label: `$(watch) ${exam.title}`,
            description: `${exam.durationMinutes} 分钟 · ${exam.questions.length} 题 · 满分 ${totalWeight}`,
            detail: exam.description || `ID: ${exam.id} · 语言: ${exam.allowedLanguages.join(', ')}`,
            examId: exam.id,
          };
        }),
        { placeHolder: '选择要开始的限时模拟考试' }
      );

      if (!picked) {
        return;
      }

      const session = await engine.exam.startExam(picked.examId);
      const openChoice = await vscode.window.showInformationMessage(
        `模拟考试「${session.title}」已开启！已初始化独立考场目录：${session.workspaceDir}`,
        '在独立新窗口打开考场',
        '查看考试导览'
      );

      if (openChoice === '在独立新窗口打开考场') {
        await vscode.commands.executeCommand(
          'vscode.openFolder',
          vscode.Uri.file(session.workspaceDir),
          { forceNewWindow: true }
        );
      } else if (openChoice === '查看考试导览') {
        const guidePath = path.join(session.workspaceDir, 'EXAM_GUIDE.md');
        if (fs.existsSync(guidePath)) {
          await vscode.commands.executeCommand(
            'markdown.showPreview',
            vscode.Uri.file(guidePath)
          );
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      void vscode.window.showErrorMessage(`模拟考试操作失败：${msg}`);
    }
  };

  const configWatcher = vscode.workspace.onDidChangeConfiguration((e) => {
    if (e.affectsConfiguration('dsaHelper.showCodeLens')) {
      codeLensProvider.refresh();
    }
  });

  const workspaceWatcher = vscode.workspace.onDidChangeWorkspaceFolders(() => {
    engineInstance = initEngine();
    void refreshAll();
  });

  context.subscriptions.push(
    treeView,
    treeProvider,
    codeLensReg,
    codeLensProvider,
    statusBar,
    configWatcher,
    workspaceWatcher,
    vscode.commands.registerCommand('dsaHelper.refresh', () => refreshAll()),
    vscode.commands.registerCommand('dsaHelper.syncBank', syncBankCommand),
    vscode.commands.registerCommand(
      'dsaHelper.judgeCurrent',
      (arg0?: string | vscode.Uri | ProblemTreeItem, arg1?: string) =>
        runJudgeCommand('all', arg0, arg1)
    ),
    vscode.commands.registerCommand(
      'dsaHelper.judgeSamples',
      (arg0?: string | vscode.Uri | ProblemTreeItem, arg1?: string) =>
        runJudgeCommand('samples', arg0, arg1)
    ),
    vscode.commands.registerCommand('dsaHelper.openProblem', openProblemCommand),
    vscode.commands.registerCommand(
      'dsaHelper.openChapterNotes',
      openChapterNotesCommand
    ),
    vscode.commands.registerCommand(
      'dsaHelper.resetTemplate',
      resetTemplateCommand
    ),
    vscode.commands.registerCommand(
      'dsaHelper.openDashboard',
      openDashboardCommand
    ),
    vscode.commands.registerCommand(
      'dsaHelper.switchLanguage',
      switchLanguageCommand
    ),
    vscode.commands.registerCommand('dsaHelper.startExam', startExamCommand)
  );

  statusBar.show();
  void statusBar.refresh();
  void statusBar.checkSyncStatus();
}

export function deactivate(): void {
  engineInstance = null;
}
