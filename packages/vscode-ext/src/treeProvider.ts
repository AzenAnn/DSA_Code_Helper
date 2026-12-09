import * as fs from 'fs';
import * as vscode from 'vscode';
import type {
  ChapterSummary,
  DsaEngine,
  JudgeMode,
  ProblemProgressEntry,
  ProblemSummary,
  UserProgress,
} from '@dsa/core';

function formatJudgeMode(mode: JudgeMode): string {
  return mode === 'function' ? '函数题' : '标准IO';
}

function formatFrequency(freq: ProblemSummary['examFrequency']): string {
  switch (freq) {
    case 'high':
      return '高频考点';
    case 'medium':
      return '中频考点';
    case 'low':
      return '低频考点';
  }
}

function formatChapterLabel(chapter: ChapterSummary, acCount: number): string {
  const prefix = String(chapter.order).padStart(2, '0');
  const titlePart = chapter.title.startsWith(prefix)
    ? chapter.title
    : `${prefix} ${chapter.title}`;
  return `${titlePart} (${acCount}/${chapter.problems.length} AC)`;
}

export class ChapterTreeItem extends vscode.TreeItem {
  public readonly itemType = 'chapter' as const;

  constructor(
    public readonly chapter: ChapterSummary,
    public readonly acCount: number
  ) {
    super(
      formatChapterLabel(chapter, acCount),
      vscode.TreeItemCollapsibleState.Expanded
    );
    this.id = `chapter:${chapter.id}`;
    this.contextValue = 'dsaChapter';
    this.iconPath = new vscode.ThemeIcon('folder');

    const md = new vscode.MarkdownString();
    md.appendMarkdown(`**${chapter.title}**\n\n`);
    if (chapter.description) {
      md.appendMarkdown(`${chapter.description}\n\n`);
    }
    md.appendMarkdown(`完成进度：\`${acCount} / ${chapter.problems.length}\` AC`);
    if (chapter.knowledgePoints.length > 0) {
      md.appendMarkdown(
        `\n\n核心考点：${chapter.knowledgePoints.map((kp) => `\`${kp}\``).join(' ')}`
      );
    }
    this.tooltip = md;
  }
}

export class NotesTreeItem extends vscode.TreeItem {
  public readonly itemType = 'notes' as const;

  constructor(
    public readonly chapterId: string,
    public readonly notesPath: string
  ) {
    super('📖 本章考点与模板笔记', vscode.TreeItemCollapsibleState.None);
    this.id = `notes:${chapterId}`;
    this.contextValue = 'dsaNotes';
    this.tooltip = `打开本章考点与模板笔记 (${notesPath})`;
    this.command = {
      command: 'dsaHelper.openChapterNotes',
      title: '打开本章考点笔记',
      arguments: [notesPath],
    };
  }
}

export class ProblemTreeItem extends vscode.TreeItem {
  public readonly itemType = 'problem' as const;

  constructor(
    public readonly problem: ProblemSummary,
    public readonly progress?: ProblemProgressEntry
  ) {
    super(`[${problem.code}] ${problem.title}`, vscode.TreeItemCollapsibleState.None);
    this.id = `problem:${problem.id}`;
    this.contextValue = 'dsaProblem';

    const modeLabel = formatJudgeMode(problem.judgeMode);
    const rejudgeSuffix = progress?.needsRejudge ? ' · 需重测' : '';
    this.description = `${problem.difficulty} · ${modeLabel}${rejudgeSuffix}`;

    if (progress?.status === 'accepted') {
      this.iconPath = new vscode.ThemeIcon(
        'pass-filled',
        new vscode.ThemeColor('testing.iconPassed')
      );
    } else if (progress?.status === 'attempted') {
      this.iconPath = new vscode.ThemeIcon(
        'error',
        new vscode.ThemeColor('testing.iconFailed')
      );
    } else {
      this.iconPath = new vscode.ThemeIcon('circle-outline');
    }

    const statusText =
      progress?.status === 'accepted'
        ? `✅ 已通过 (${progress.bestScore}/${progress.maxScore})`
        : progress?.status === 'attempted'
          ? `❌ 已尝试 (${progress.lastVerdict ?? 'WA'}, 最高 ${progress.bestScore}/${progress.maxScore})`
          : '⚪ 未开始';

    const md = new vscode.MarkdownString();
    md.appendMarkdown(`**[${problem.code}] ${problem.title}**\n\n`);
    md.appendMarkdown(
      `- 难度：\`${problem.difficulty}\` · 考频：${formatFrequency(problem.examFrequency)} · 模式：${modeLabel}\n`
    );
    md.appendMarkdown(`- 状态：${statusText}\n`);
    if (progress?.needsRejudge) {
      md.appendMarkdown(`- ⚠️ 题库测试数据已更新，建议重新评测\n`);
    }
    if (problem.knowledgePoints.length > 0) {
      md.appendMarkdown(
        `- 考点：${problem.knowledgePoints.map((kp) => `\`${kp}\``).join(' ')}\n`
      );
    }
    md.appendMarkdown(`- 支持语言：${problem.languages.join(', ')}`);
    this.tooltip = md;

    this.command = {
      command: 'dsaHelper.openProblem',
      title: '打开题目与题面',
      arguments: [problem.id],
    };
  }
}

export class InfoTreeItem extends vscode.TreeItem {
  public readonly itemType = 'info' as const;

  constructor(label: string, description?: string, command?: vscode.Command) {
    super(label, vscode.TreeItemCollapsibleState.None);
    this.description = description;
    this.iconPath = new vscode.ThemeIcon('info');
    this.contextValue = 'dsaInfo';
    if (command) {
      this.command = command;
    }
  }
}

export type DsaTreeItem =
  | ChapterTreeItem
  | NotesTreeItem
  | ProblemTreeItem
  | InfoTreeItem;

export class ChapterTreeProvider implements vscode.TreeDataProvider<DsaTreeItem> {
  private readonly _onDidChangeTreeData = new vscode.EventEmitter<
    DsaTreeItem | undefined | void
  >();
  public readonly onDidChangeTreeData: vscode.Event<DsaTreeItem | undefined | void> =
    this._onDidChangeTreeData.event;

  private readonly getEngine: () => DsaEngine | null;
  private cachedProgress: UserProgress | null = null;

  constructor(engineOrGetter: DsaEngine | (() => DsaEngine | null)) {
    this.getEngine =
      typeof engineOrGetter === 'function'
        ? engineOrGetter
        : () => engineOrGetter;
  }

  public refresh(): void {
    this.cachedProgress = null;
    this._onDidChangeTreeData.fire();
  }

  public getTreeItem(element: DsaTreeItem): vscode.TreeItem {
    return element;
  }

  public async getChildren(element?: DsaTreeItem): Promise<DsaTreeItem[]> {
    const engine = this.getEngine();
    if (!engine) {
      return [
        new InfoTreeItem(
          '未检测到 DSA 题库工作区',
          '请打开包含 bank/syllabus.json 的目录'
        ),
      ];
    }

    if (!element) {
      try {
        const [chapters, progress] = await Promise.all([
          engine.repo.listChapters(),
          engine.progress.getProgress(),
        ]);
        this.cachedProgress = progress;

        if (chapters.length === 0) {
          return [
            new InfoTreeItem('暂无章节数据', '点击上方更新题库', {
              command: 'dsaHelper.syncBank',
              title: '一键更新最新题库',
            }),
          ];
        }

        const sorted = [...chapters].sort((a, b) => a.order - b.order);
        return sorted.map((chapter) => {
          const acCount = chapter.problems.filter(
            (p) => progress.problems[p.id]?.status === 'accepted'
          ).length;
          return new ChapterTreeItem(chapter, acCount);
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return [new InfoTreeItem('加载题库失败', message)];
      }
    }

    if (element instanceof ChapterTreeItem) {
      const progress =
        this.cachedProgress ?? (await engine.progress.getProgress());
      const children: DsaTreeItem[] = [];

      if (element.chapter.notesPath && fs.existsSync(element.chapter.notesPath)) {
        children.push(
          new NotesTreeItem(element.chapter.id, element.chapter.notesPath)
        );
      }

      for (const problem of element.chapter.problems) {
        children.push(
          new ProblemTreeItem(problem, progress.problems[problem.id])
        );
      }

      return children;
    }

    return [];
  }

  public dispose(): void {
    this._onDidChangeTreeData.dispose();
  }
}
