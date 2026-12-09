import * as vscode from 'vscode';
import type { DsaEngine } from '@dsa/core';

const SUPPORTED_EXT_RE = /\.(cpp|c|py)$/i;

export class JudgeCodeLensProvider implements vscode.CodeLensProvider, vscode.Disposable {
  private readonly _onDidChangeCodeLenses = new vscode.EventEmitter<void>();
  public readonly onDidChangeCodeLenses: vscode.Event<void> =
    this._onDidChangeCodeLenses.event;

  private readonly getEngine: () => DsaEngine | null;

  constructor(engineOrGetter: DsaEngine | (() => DsaEngine | null)) {
    this.getEngine =
      typeof engineOrGetter === 'function'
        ? engineOrGetter
        : () => engineOrGetter;
  }

  public refresh(): void {
    this._onDidChangeCodeLenses.fire();
  }

  public async provideCodeLenses(
    document: vscode.TextDocument,
    token: vscode.CancellationToken
  ): Promise<vscode.CodeLens[]> {
    const showCodeLens = vscode.workspace
      .getConfiguration('dsaHelper')
      .get<boolean>('showCodeLens', true);
    if (!showCodeLens) {
      return [];
    }

    if (document.uri.scheme !== 'file') {
      return [];
    }

    const fsPath = document.uri.fsPath;
    if (!SUPPORTED_EXT_RE.test(fsPath)) {
      return [];
    }

    const engine = this.getEngine();
    if (!engine) {
      return [];
    }

    let problemId: string | null = null;
    try {
      problemId = await engine.repo.resolveProblemByFilePath(fsPath);
    } catch {
      return [];
    }

    if (!problemId || token.isCancellationRequested) {
      return [];
    }

    const topRange = new vscode.Range(0, 0, 0, 0);

    return [
      new vscode.CodeLens(topRange, {
        title: '▶ 运行样例',
        tooltip: '运行本题公开样例测试',
        command: 'dsaHelper.judgeSamples',
        arguments: [problemId, fsPath],
      }),
      new vscode.CodeLens(topRange, {
        title: '✔ 提交评测',
        tooltip: '运行本题全部测试点并记录成绩',
        command: 'dsaHelper.judgeCurrent',
        arguments: [problemId, fsPath],
      }),
      new vscode.CodeLens(topRange, {
        title: '📖 查看题面',
        tooltip: '打开本题题面与样例说明',
        command: 'dsaHelper.openProblem',
        arguments: [problemId],
      }),
      new vscode.CodeLens(topRange, {
        title: '↺ 重置模板',
        tooltip: '恢复本题初始代码模板',
        command: 'dsaHelper.resetTemplate',
        arguments: [problemId],
      }),
    ];
  }

  public dispose(): void {
    this._onDidChangeCodeLenses.dispose();
  }
}
