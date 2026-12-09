import * as vscode from 'vscode';
import type { DsaEngine } from '@dsa/core';

export class StatusBarManager implements vscode.Disposable {
  private readonly progressItem: vscode.StatusBarItem;
  private readonly syncItem: vscode.StatusBarItem;
  private readonly getEngine: () => DsaEngine | null;

  constructor(engineOrGetter: DsaEngine | (() => DsaEngine | null)) {
    this.getEngine =
      typeof engineOrGetter === 'function'
        ? engineOrGetter
        : () => engineOrGetter;

    this.progressItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Left,
      100
    );
    this.progressItem.command = 'dsaHelper.openDashboard';
    this.progressItem.text = '$(mortar-board) DSA: -/- AC';
    this.progressItem.tooltip = '点击打开 DSA 期末备考看板与薄弱考点分析';

    this.syncItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Left,
      99
    );
    this.syncItem.command = 'dsaHelper.syncBank';
    this.syncItem.text = '$(cloud-download) 更新题库';
    this.syncItem.tooltip = '一键检查并更新最新 DSA 题库';
  }

  public show(): void {
    this.progressItem.show();
    this.syncItem.show();
  }

  public hide(): void {
    this.progressItem.hide();
    this.syncItem.hide();
  }

  public async updateProgress(): Promise<void> {
    const engine = this.getEngine();
    if (!engine) {
      this.progressItem.text = '$(mortar-board) DSA: 未初始化';
      return;
    }

    try {
      const [problems, progress] = await Promise.all([
        engine.repo.listProblems(),
        engine.progress.getProgress(),
      ]);
      const total = problems.length;
      const accepted = problems.filter(
        (p) => progress.problems[p.id]?.status === 'accepted'
      ).length;
      const attempted = problems.filter(
        (p) => progress.problems[p.id]?.status === 'attempted'
      ).length;

      this.progressItem.text = `$(mortar-board) DSA: ${accepted}/${total} AC`;
      const pct = total > 0 ? Math.round((accepted / total) * 100) : 0;
      this.progressItem.tooltip = [
        `DSA 期末备考进度：${accepted}/${total} AC (${pct}%)`,
        `已尝试未通过：${attempted} 题`,
        '点击打开期末备考看板 (薄弱考点)',
      ].join('\n');
      this.progressItem.show();
    } catch {
      this.progressItem.text = '$(mortar-board) DSA: 0/0 AC';
    }
  }

  public async checkSyncStatus(): Promise<void> {
    const engine = this.getEngine();
    if (!engine) {
      return;
    }

    try {
      const result = await engine.sync.checkUpdate();
      if (result.hasUpdate) {
        this.syncItem.text = `$(cloud-download) 更新题库 (${result.latestVersion})`;
        this.syncItem.backgroundColor = new vscode.ThemeColor(
          'statusBarItem.warningBackground'
        );
        const lines = [
          `发现新题库版本：${result.currentVersion} → ${result.latestVersion}`,
          `同步源：${result.sourceType}`,
        ];
        if (result.changelog) {
          lines.push(`更新说明：${result.changelog}`);
        }
        lines.push('点击立即更新题库');
        this.syncItem.tooltip = lines.join('\n');
      } else {
        this.setSyncUpToDate(result.currentVersion);
      }
      this.syncItem.show();
    } catch {
      this.syncItem.text = '$(cloud-download) 更新题库';
      this.syncItem.backgroundColor = undefined;
      this.syncItem.tooltip = '点击检查并更新最新 DSA 题库';
      this.syncItem.show();
    }
  }

  public setSyncUpToDate(version?: string): void {
    this.syncItem.text = '$(cloud-download) 更新题库';
    this.syncItem.backgroundColor = undefined;
    this.syncItem.tooltip = version
      ? `当前题库已是最新版本 (${version})，点击重新同步`
      : '当前题库已是最新，点击重新检查同步';
  }

  public async refresh(): Promise<void> {
    await this.updateProgress();
  }

  public dispose(): void {
    this.progressItem.dispose();
    this.syncItem.dispose();
  }
}
