import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  CampusBankRelease,
  CampusServerStatus,
  ChapterSummary,
  Difficulty,
  JudgeMode,
  LanguageId,
  ProblemSummary,
  Syllabus,
  VerificationReport,
} from '@dsa/core';
import type { AppInfo } from '../../types/dsaApi';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Eye,
  FileCode,
  FileJson,
  FileText,
  FolderOpen,
  FolderPlus,
  History,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  UploadCloud,
  X,
  XCircle,
} from 'lucide-react';
import { DifficultyBadge } from '../../components/VerdictBadge';
import { MarkdownView } from '../../components/MarkdownView';

export interface BankManagerPageProps {
  appInfo: AppInfo | null;
  serverStatus: CampusServerStatus | null;
  bankReleaseTick: number;
  initialProblemId?: string | null;
  onClearInitialProblem?: () => void;
  notify: (kind: 'success' | 'error' | 'info', msg: string) => void;
}

type EditorTab = 'readme' | 'template' | 'json';
type ReadmeViewMode = 'edit' | 'split' | 'preview';

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDateTime(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function suggestNextVersion(current?: string): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const todayBase = `${now.getFullYear()}.${pad(now.getMonth() + 1)}.${pad(now.getDate())}`;
  if (!current) return `${todayBase}.1`;
  if (current.startsWith(todayBase)) {
    const parts = current.split('.');
    const rev = Number(parts[3] || 0);
    return `${todayBase}.${Number.isFinite(rev) ? rev + 1 : 1}`;
  }
  return `${todayBase}.1`;
}

export function BankManagerPage({
  appInfo,
  serverStatus,
  bankReleaseTick,
  initialProblemId,
  onClearInitialProblem,
  notify,
}: BankManagerPageProps): JSX.Element {
  const [chapters, setChapters] = useState<ChapterSummary[]>([]);
  const [syllabus, setSyllabus] = useState<Syllabus | null>(null);
  const [releases, setReleases] = useState<CampusBankRelease[]>([]);
  const [loadingTree, setLoadingTree] = useState(true);

  // Tree navigation
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({});
  const [selectedProblem, setSelectedProblem] = useState<ProblemSummary | null>(null);

  // Raw Editor state
  const [editorTab, setEditorTab] = useState<EditorTab>('readme');
  const [readmeMode, setReadmeMode] = useState<ReadmeViewMode>('split');
  const [loadingRaw, setLoadingRaw] = useState(false);
  const [savingRaw, setSavingRaw] = useState(false);
  const [rawReadme, setRawReadme] = useState('');
  const [rawTemplateCpp, setRawTemplateCpp] = useState('');
  const [rawProblemJson, setRawProblemJson] = useState('');
  const [origRaw, setOrigRaw] = useState({ readme: '', templateCpp: '', problemJson: '' });

  // Verification Report
  const [verifying, setVerifying] = useState(false);
  const [verifyReport, setVerifyReport] = useState<VerificationReport | null>(null);

  // Modals
  const [chapterModalOpen, setChapterModalOpen] = useState(false);
  const [problemModalOpen, setProblemModalOpen] = useState(false);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [showReleases, setShowReleases] = useState(true);

  const loadBankData = useCallback(async () => {
    setLoadingTree(true);
    try {
      const [chaps, syl, rels] = await Promise.all([
        window.dsaApi.listChapters(),
        window.dsaApi.getSyllabus(),
        window.dsaApi.adminListBankReleases().catch(() => [] as CampusBankRelease[]),
      ]);
      setChapters(chaps);
      setSyllabus(syl);
      setReleases(rels);
      setExpandedChapters((prev) => {
        const next = { ...prev };
        for (const c of chaps) {
          if (next[c.id] === undefined) next[c.id] = true;
        }
        return next;
      });
      return chaps;
    } catch (err) {
      notify('error', `加载题库树失败：${err instanceof Error ? err.message : String(err)}`);
      return [];
    } finally {
      setLoadingTree(false);
    }
  }, [notify]);

  useEffect(() => {
    void loadBankData();
  }, [loadBankData]);

  // Refresh releases when bank:updated event arrives
  useEffect(() => {
    if (bankReleaseTick === 0) return;
    window.dsaApi
      .adminListBankReleases()
      .then(setReleases)
      .catch(() => {});
  }, [bankReleaseTick]);

  const loadProblemRaw = useCallback(
    async (problem: ProblemSummary) => {
      setSelectedProblem(problem);
      setLoadingRaw(true);
      try {
        const raw = await window.dsaApi.adminReadProblemRaw(problem.id);
        setRawReadme(raw.readme);
        setRawTemplateCpp(raw.templateCpp);
        setRawProblemJson(raw.problemJson);
        setOrigRaw(raw);
      } catch (err) {
        notify('error', `读取题目源文件失败：${err instanceof Error ? err.message : String(err)}`);
      } finally {
        setLoadingRaw(false);
      }
    },
    [notify]
  );

  // Jump to initialProblemId if passed from CoveragePage
  useEffect(() => {
    if (!initialProblemId || chapters.length === 0) return;
    for (const c of chapters) {
      const found = c.problems.find((p) => p.id === initialProblemId);
      if (found) {
        setExpandedChapters((prev) => ({ ...prev, [c.id]: true }));
        void loadProblemRaw(found);
        onClearInitialProblem?.();
        return;
      }
    }
  }, [initialProblemId, chapters, loadProblemRaw, onClearInitialProblem]);

  // Select first problem automatically if none selected
  useEffect(() => {
    if (selectedProblem || initialProblemId || chapters.length === 0) return;
    const firstWithProb = chapters.find((c) => c.problems.length > 0);
    if (firstWithProb) {
      void loadProblemRaw(firstWithProb.problems[0]);
    }
  }, [chapters, selectedProblem, initialProblemId, loadProblemRaw]);

  const isDirty =
    rawReadme !== origRaw.readme ||
    rawTemplateCpp !== origRaw.templateCpp ||
    rawProblemJson !== origRaw.problemJson;

  const jsonValidation = useMemo(() => {
    if (!rawProblemJson.trim()) return { ok: true, error: '' };
    try {
      JSON.parse(rawProblemJson);
      return { ok: true, error: '' };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'JSON 语法错误' };
    }
  }, [rawProblemJson]);

  const handleSaveRaw = useCallback(async () => {
    if (!selectedProblem) return;
    if (!jsonValidation.ok) {
      notify('error', `problem.json 格式有误，无法保存：${jsonValidation.error}`);
      setEditorTab('json');
      return;
    }
    setSavingRaw(true);
    try {
      await window.dsaApi.adminSaveProblemRaw(selectedProblem.id, {
        readme: rawReadme,
        templateCpp: rawTemplateCpp,
        problemJson: rawProblemJson,
      });
      setOrigRaw({
        readme: rawReadme,
        templateCpp: rawTemplateCpp,
        problemJson: rawProblemJson,
      });
      notify('success', `已保存题目 ${selectedProblem.code} 的修改`);
      // Refresh tree metadata in case problem.json title/difficulty changed
      const updatedChaps = await window.dsaApi.listChapters();
      setChapters(updatedChaps);
    } catch (err) {
      notify('error', `保存题目失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSavingRaw(false);
    }
  }, [selectedProblem, jsonValidation, rawReadme, rawTemplateCpp, rawProblemJson, notify]);

  // Ctrl+S / Cmd+S shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        if (selectedProblem && isDirty) {
          e.preventDefault();
          void handleSaveRaw();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProblem, isDirty, handleSaveRaw]);

  const handleVerifyBank = async (problemId?: string) => {
    setVerifying(true);
    try {
      const report = await window.dsaApi.adminVerifyBank(problemId);
      setVerifyReport(report);
      if (report.ok) {
        notify(
          'success',
          problemId
            ? `题目 ${problemId} 校验通过！`
            : `全库校验通过：${report.passedProblems}/${report.checkedProblems} 道题目全部合规`
        );
      } else {
        notify(
          'error',
          `校验发现问题：通过 ${report.passedProblems}/${report.checkedProblems} 题，共 ${report.issues.length} 条告警/错误`
        );
      }
    } catch (err) {
      notify('error', `执行校验失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setVerifying(false);
    }
  };

  const handleOpenFolder = async (targetPath: string) => {
    try {
      await window.dsaApi.openPathInExplorer(targetPath);
    } catch (err) {
      notify('error', `打开文件夹失败：${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return chapters;
    return chapters
      .map((c) => ({
        ...c,
        problems: c.problems.filter(
          (p) =>
            p.code.toLowerCase().includes(q) ||
            p.title.toLowerCase().includes(q) ||
            p.id.toLowerCase().includes(q)
        ),
      }))
      .filter(
        (c) =>
          c.problems.length > 0 ||
          c.title.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q)
      );
  }, [chapters, searchQuery]);

  const totalProblems = useMemo(
    () => chapters.reduce((acc, c) => acc + c.problems.length, 0),
    [chapters]
  );

  const handleJumpByProblemId = (problemId: string) => {
    for (const c of chapters) {
      const found = c.problems.find((p) => p.id === problemId);
      if (found) {
        setExpandedChapters((prev) => ({ ...prev, [c.id]: true }));
        void loadProblemRaw(found);
        return;
      }
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setChapterModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-amber-500/50 hover:text-amber-300"
          >
            <FolderPlus className="h-4 w-4" />
            <span>新建章节</span>
          </button>

          <button
            type="button"
            onClick={() => setProblemModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-amber-500/50 hover:text-amber-300"
          >
            <Plus className="h-4 w-4" />
            <span>新建题目骨架</span>
          </button>

          <button
            type="button"
            disabled={verifying}
            onClick={() => void handleVerifyBank()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-50"
          >
            {verifying ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            <span>{verifying ? '正在校验全库...' : '一键校验全部题库 (Verify)'}</span>
          </button>

          {appInfo?.bankDir && (
            <button
              type="button"
              onClick={() => void handleOpenFolder(appInfo.bankDir)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-400 transition hover:border-slate-700 hover:text-slate-200"
              title={appInfo.bankDir}
            >
              <FolderOpen className="h-3.5 w-3.5" />
              <span>打开题库根目录</span>
            </button>
          )}
        </div>

        {/* Prominent Amber CTA: Verify & Publish to LAN */}
        <button
          type="button"
          onClick={() => setPublishModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-amber-950/30 transition hover:from-amber-400 hover:to-orange-400"
        >
          <UploadCloud className="h-4 w-4" />
          <span>一键校验并发布新版题库给校园网</span>
        </button>
      </section>

      {/* Verification Report Banner (shown after Verify) */}
      {verifyReport && (
        <section
          className={`rounded-2xl border p-4 ${
            verifyReport.ok
              ? 'border-emerald-500/35 bg-emerald-950/20'
              : 'border-rose-500/35 bg-rose-950/20'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs font-bold">
              {verifyReport.ok ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <XCircle className="h-4 w-4 text-rose-400" />
              )}
              <span className={verifyReport.ok ? 'text-emerald-300' : 'text-rose-300'}>
                题库校验报告：{verifyReport.passedProblems} / {verifyReport.checkedProblems} 题通过
                {verifyReport.issues.length > 0
                  ? `（共 ${verifyReport.issues.length} 条问题）`
                  : '（零错误零告警）'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setVerifyReport(null)}
              className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {verifyReport.issues.length > 0 && (
            <div className="mt-3 max-h-44 space-y-1.5 overflow-y-auto pr-1">
              {verifyReport.issues.map((issue, i) => (
                <div
                  key={`${issue.problemId ?? 'all'}-${i}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-950/70 px-3 py-1.5 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        issue.level === 'error'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {issue.level}
                    </span>
                    {issue.problemId && (
                      <span className="font-mono font-semibold text-amber-200">
                        {issue.problemId}
                      </span>
                    )}
                    <span className="text-slate-300">{issue.message}</span>
                  </div>
                  {issue.problemId && (
                    <button
                      type="button"
                      onClick={() => handleJumpByProblemId(issue.problemId!)}
                      className="shrink-0 text-[11px] text-amber-400 hover:underline"
                    >
                      定位编辑
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Main Split Workspace: Left Tree + Right Raw Editor */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Column: 10-Chapter / Problem Tree Selector */}
        <div className="flex h-[580px] flex-col rounded-2xl border border-slate-800 bg-slate-900 lg:col-span-4">
          <div className="border-b border-slate-800 p-3.5">
            <div className="mb-2.5 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-bold text-slate-200">
                <BookOpen className="h-4 w-4 text-amber-400" />
                章节与题目树
              </span>
              <span className="font-mono text-slate-400">
                {chapters.length} 章 · {totalProblems} 题
              </span>
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索题号 / 标题..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {loadingTree ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-500">
                <RefreshCw className="mr-2 h-4 w-4 animate-spin text-amber-400" />
                加载题库目录中...
              </div>
            ) : filteredChapters.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">没有匹配的章节或题目</div>
            ) : (
              filteredChapters.map((chap) => {
                const isExpanded = expandedChapters[chap.id] !== false;
                return (
                  <div
                    key={chap.id}
                    className="overflow-hidden rounded-xl border border-slate-800/80 bg-slate-950/50"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedChapters((prev) => ({ ...prev, [chap.id]: !isExpanded }))
                      }
                      className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-semibold text-slate-200 hover:bg-slate-800/50"
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                        )}
                        <span className="truncate">
                          {String(chap.order).padStart(2, '0')} · {chap.title}
                        </span>
                      </span>
                      <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                        {chap.problems.length}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="space-y-1 border-t border-slate-800/60 p-1.5">
                        {chap.problems.length === 0 ? (
                          <div className="px-2 py-2 text-[11px] text-slate-600">暂无题目</div>
                        ) : (
                          chap.problems.map((p) => {
                            const active = selectedProblem?.id === p.id;
                            return (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => void loadProblemRaw(p)}
                                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                                  active
                                    ? 'border border-amber-500/50 bg-amber-500/15 text-amber-100'
                                    : 'border border-transparent text-slate-300 hover:bg-slate-800/70'
                                }`}
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-mono font-semibold text-amber-300">
                                      {p.code}
                                    </span>
                                    <span className="truncate">{p.title}</span>
                                  </div>
                                  <div className="mt-0.5 flex items-center gap-2 text-[10px] text-slate-500">
                                    <span>{p.judgeMode}</span>
                                    <span>·</span>
                                    <span>{p.languages.join('/')}</span>
                                  </div>
                                </div>
                                <DifficultyBadge difficulty={p.difficulty} />
                              </button>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Inline Raw Editor */}
        <div className="flex h-[580px] flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 lg:col-span-8">
          {!selectedProblem ? (
            <div className="flex h-full flex-col items-center justify-center text-xs text-slate-500">
              <FileCode className="mb-2 h-8 w-8 opacity-40" />
              <span>从左侧选择一道题目以编辑 README、模板代码或 problem.json</span>
            </div>
          ) : (
            <>
              {/* Problem Editor Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-amber-300">
                      {selectedProblem.code}
                    </span>
                    <h3 className="truncate text-sm font-bold text-slate-100">
                      {selectedProblem.title}
                    </h3>
                    {isDirty && (
                      <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                        未保存
                      </span>
                    )}
                  </div>
                  <p className="truncate font-mono text-[11px] text-slate-500">
                    {selectedProblem.id}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleVerifyBank(selectedProblem.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:border-emerald-500/50 hover:text-emerald-300"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>校验本题</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleOpenFolder(selectedProblem.bankDir)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:border-amber-500/50 hover:text-amber-300"
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    <span>打开所在文件夹</span>
                  </button>

                  <button
                    type="button"
                    disabled={savingRaw || !isDirty}
                    onClick={() => void handleSaveRaw()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{savingRaw ? '保存中...' : '保存修改 (Ctrl+S)'}</span>
                  </button>
                </div>
              </div>

              {/* Editor Tabs Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/60 px-4 py-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditorTab('readme')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      editorTab === 'readme'
                        ? 'bg-slate-800 text-amber-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>README.md</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditorTab('template')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      editorTab === 'template'
                        ? 'bg-slate-800 text-amber-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <FileCode className="h-3.5 w-3.5" />
                    <span>templates/solution.cpp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditorTab('json')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      editorTab === 'json'
                        ? 'bg-slate-800 text-amber-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <FileJson className="h-3.5 w-3.5" />
                    <span>problem.json</span>
                    {!jsonValidation.ok && (
                      <span className="h-2 w-2 rounded-full bg-rose-500" title="JSON 语法错误" />
                    )}
                  </button>
                </div>

                {editorTab === 'readme' && (
                  <div className="inline-flex items-center rounded-lg border border-slate-800 bg-slate-900 p-0.5 text-[11px]">
                    {(
                      [
                        { id: 'edit', label: '源码' },
                        { id: 'split', label: '分屏预览' },
                        { id: 'preview', label: '纯预览' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setReadmeMode(m.id)}
                        className={`rounded-md px-2 py-1 font-medium transition ${
                          readmeMode === m.id
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                )}

                {editorTab === 'json' && (
                  <span
                    className={`text-[11px] font-medium ${
                      jsonValidation.ok ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {jsonValidation.ok ? '✓ JSON 语法有效' : `✕ ${jsonValidation.error}`}
                  </span>
                )}
              </div>

              {/* Editor Content Body */}
              <div className="flex-1 overflow-hidden">
                {loadingRaw ? (
                  <div className="flex h-full items-center justify-center text-xs text-slate-500">
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin text-amber-400" />
                    读取题目文件内容...
                  </div>
                ) : editorTab === 'readme' ? (
                  <div
                    className={`grid h-full ${
                      readmeMode === 'split' ? 'grid-cols-2 divide-x divide-slate-800' : 'grid-cols-1'
                    }`}
                  >
                    {readmeMode !== 'preview' && (
                      <textarea
                        value={rawReadme}
                        onChange={(e) => setRawReadme(e.target.value)}
                        spellCheck={false}
                        className="h-full w-full resize-none bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 focus:outline-none"
                        placeholder="# 题目描述..."
                      />
                    )}
                    {readmeMode !== 'edit' && (
                      <div className="h-full overflow-y-auto bg-slate-950/60 p-4">
                        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                          <Eye className="h-3.5 w-3.5" />
                          <span>Markdown 实时预览</span>
                        </div>
                        <MarkdownView content={rawReadme} />
                      </div>
                    )}
                  </div>
                ) : editorTab === 'template' ? (
                  <textarea
                    value={rawTemplateCpp}
                    onChange={(e) => setRawTemplateCpp(e.target.value)}
                    spellCheck={false}
                    className="h-full w-full resize-none bg-slate-950 p-4 font-mono text-xs leading-relaxed text-emerald-100 focus:outline-none"
                    placeholder="// C++ 初始代码模板"
                  />
                ) : (
                  <textarea
                    value={rawProblemJson}
                    onChange={(e) => setRawProblemJson(e.target.value)}
                    spellCheck={false}
                    className="h-full w-full resize-none bg-slate-950 p-4 font-mono text-xs leading-relaxed text-amber-100 focus:outline-none"
                    placeholder="{ }"
                  />
                )}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Release History Table */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowReleases((v) => !v)}
            className="flex items-center gap-2 text-sm font-bold text-slate-100"
          >
            <History className="h-4 w-4 text-amber-400" />
            <span>校园网题库发布历史 ({releases.length})</span>
            {showReleases ? (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronRight className="h-4 w-4 text-slate-400" />
            )}
          </button>

          <span className="font-mono text-xs text-slate-400">
            当前服务分发版本：{serverStatus?.bankVersion || releases[0]?.version || '—'}
          </span>
        </div>

        {showReleases && (
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-800">
            <table className="min-w-full divide-y divide-slate-800 text-left text-xs">
              <thead className="bg-slate-950 text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">版本号</th>
                  <th className="px-4 py-3 font-semibold">发布时间</th>
                  <th className="px-4 py-3 font-semibold">规模</th>
                  <th className="px-4 py-3 font-semibold">学生分发包体积</th>
                  <th className="px-4 py-3 font-semibold">更新日志 (Changelog)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-900/50">
                {releases.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      尚无校园网题库发布记录，点击上方「一键校验并发布新版题库给校园网」生成首个学生端分发包
                    </td>
                  </tr>
                ) : (
                  releases.map((rel, idx) => (
                    <tr key={`${rel.version}-${idx}`} className="hover:bg-slate-800/40">
                      <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-amber-300">
                        v{rel.version}
                        {idx === 0 && (
                          <span className="ml-2 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-300">
                            最新
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-400">
                        {formatDateTime(rel.publishedAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-300">
                        {rel.chapterCount} 章 / {rel.problemCount} 题
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-300">
                        {formatBytes(rel.zipSizeBytes)}
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        {rel.changelog || <span className="text-slate-500">无更新说明</span>}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Create Chapter Modal */}
      {chapterModalOpen && (
        <CreateChapterModal
          nextOrder={chapters.length + 1}
          onClose={() => setChapterModalOpen(false)}
          onCreated={async () => {
            setChapterModalOpen(false);
            await loadBankData();
          }}
          notify={notify}
        />
      )}

      {/* Create Problem Skeleton Modal */}
      {problemModalOpen && (
        <CreateProblemModal
          chapters={chapters}
          syllabus={syllabus}
          defaultChapterId={selectedProblem?.chapterId || chapters[0]?.id || ''}
          onClose={() => setProblemModalOpen(false)}
          onCreated={async (newProblemId) => {
            setProblemModalOpen(false);
            const updatedChaps = await loadBankData();
            for (const c of updatedChaps) {
              const found = c.problems.find((p) => p.id === newProblemId);
              if (found) {
                setExpandedChapters((prev) => ({ ...prev, [c.id]: true }));
                void loadProblemRaw(found);
                break;
              }
            }
          }}
          notify={notify}
        />
      )}

      {/* Publish Bank Release Modal */}
      {publishModalOpen && (
        <PublishBankModal
          currentVersion={serverStatus?.bankVersion || releases[0]?.version}
          serverRunning={Boolean(serverStatus?.running)}
          onClose={() => setPublishModalOpen(false)}
          onPublished={(rel) => {
            setPublishModalOpen(false);
            setReleases((prev) => [rel, ...prev.filter((r) => r.version !== rel.version)]);
          }}
          notify={notify}
        />
      )}
    </div>
  );
}

/* ============================================================================
 * Create Chapter Modal
 * ========================================================================== */

function CreateChapterModal({
  nextOrder,
  onClose,
  onCreated,
  notify,
}: {
  nextOrder: number;
  onClose: () => void;
  onCreated: () => Promise<void>;
  notify: (kind: 'success' | 'error' | 'info', msg: string) => void;
}): JSX.Element {
  const [order, setOrder] = useState<number>(nextOrder);
  const [id, setId] = useState(`${String(nextOrder).padStart(2, '0')}_new_chapter`);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id.trim() || !title.trim()) {
      notify('error', '请填写章节目录 ID 与章节标题');
      return;
    }
    setSubmitting(true);
    try {
      const res = await window.dsaApi.adminCreateChapter({
        id: id.trim(),
        order: Math.max(1, Math.floor(order || nextOrder)),
        title: title.trim(),
        description: description.trim() || undefined,
      });
      notify('success', `新章节已创建：${res.path}`);
      await onCreated();
    } catch (err) {
      notify('error', `创建章节失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-100">新建题库章节</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3.5">
          <div className="grid grid-cols-3 gap-3">
            <label className="col-span-1 block">
              <span className="mb-1 block text-xs text-slate-400">序号 *</span>
              <input
                type="number"
                min={1}
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </label>
            <label className="col-span-2 block">
              <span className="mb-1 block text-xs text-slate-400">目录 ID *</span>
              <input
                type="text"
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="例如：11_advanced_dp"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block text-xs text-slate-400">章节标题 *</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：动态规划进阶"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs text-slate-400">章节简介（可选）</span>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="简要描述本章核心数据结构与算法考点"
              className="w-full resize-none rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 px-4 py-2 text-xs text-slate-300 hover:bg-slate-800"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
          >
            {submitting ? '创建中...' : '确认创建章节'}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ============================================================================
 * Create Problem Skeleton Modal
 * ========================================================================== */

function CreateProblemModal({
  chapters,
  syllabus,
  defaultChapterId,
  onClose,
  onCreated,
  notify,
}: {
  chapters: ChapterSummary[];
  syllabus: Syllabus | null;
  defaultChapterId: string;
  onClose: () => void;
  onCreated: (newProblemId: string) => Promise<void>;
  notify: (kind: 'success' | 'error' | 'info', msg: string) => void;
}): JSX.Element {
  const [chapterId, setChapterId] = useState(defaultChapterId);
  const [folderName, setFolderName] = useState('P04_new_problem');
  const [code, setCode] = useState('P0104');
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [judgeMode, setJudgeMode] = useState<JudgeMode>('stdio');
  const [languages, setLanguages] = useState<LanguageId[]>(['cpp', 'c', 'py']);
  const [selectedKps, setSelectedKps] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const chapterKps = useMemo(() => {
    const all = syllabus?.knowledge_points ?? [];
    const matched = all.filter((kp) => kp.chapter === chapterId);
    const others = all.filter((kp) => kp.chapter !== chapterId);
    return [...matched, ...others];
  }, [syllabus, chapterId]);

  const toggleKp = (kpId: string) => {
    setSelectedKps((prev) =>
      prev.includes(kpId) ? prev.filter((x) => x !== kpId) : [...prev, kpId]
    );
  };

  const toggleLang = (lang: LanguageId) => {
    setLanguages((prev) => {
      if (prev.includes(lang)) {
        if (prev.length === 1) return prev;
        return prev.filter((l) => l !== lang);
      }
      return [...prev, lang];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chapterId || !folderName.trim() || !code.trim() || !title.trim()) {
      notify('error', '请填写章节、文件夹名、题号与题目标题');
      return;
    }
    setSubmitting(true);
    try {
      const res = await window.dsaApi.adminCreateProblem({
        chapterId,
        folderName: folderName.trim(),
        code: code.trim(),
        title: title.trim(),
        difficulty,
        judgeMode,
        languages,
        knowledgePoints: selectedKps,
      });
      notify('success', `题目骨架已生成：${res.path}`);
      await onCreated(`${chapterId}/${folderName.trim()}`);
    } catch (err) {
      notify('error', `创建题目骨架失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <h3 className="text-base font-bold text-slate-100">新建题目骨架</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs text-slate-400">所属章节 *</span>
              <select
                value={chapterId}
                onChange={(e) => setChapterId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              >
                {chapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {String(c.order).padStart(2, '0')} · {c.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-xs text-slate-400">目录名称 (folderName) *</span>
              <input
                type="text"
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                placeholder="例如：P04_merge_k_lists"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs text-slate-400">题目编号 (code) *</span>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="例如：P0104"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs text-slate-400">题目标题 *</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例如：合并 K 个升序链表"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-xs text-slate-400">难度</span>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              >
                <option value="easy">Easy (简单)</option>
                <option value="medium">Medium (中等)</option>
                <option value="hard">Hard (困难)</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-xs text-slate-400">评测模式</span>
              <select
                value={judgeMode}
                onChange={(e) => setJudgeMode(e.target.value as JudgeMode)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              >
                <option value="stdio">stdio (标准输入输出)</option>
                <option value="function">function (核心函数补全)</option>
              </select>
            </label>

            <div>
              <span className="mb-1 block text-xs text-slate-400">支持语言</span>
              <div className="flex h-[38px] items-center gap-2">
                {(['cpp', 'c', 'py'] as const).map((lang) => (
                  <label
                    key={lang}
                    className="flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs uppercase text-slate-200"
                  >
                    <input
                      type="checkbox"
                      checked={languages.includes(lang)}
                      onChange={() => toggleLang(lang)}
                      className="accent-amber-500"
                    />
                    <span>{lang}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Knowledge Points Multi-select */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
              <span>关联考纲知识点（已选 {selectedKps.length} 项）</span>
            </div>
            <div className="max-h-44 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="flex flex-wrap gap-1.5">
                {chapterKps.map((kp) => {
                  const picked = selectedKps.includes(kp.id);
                  const isCurrentChap = kp.chapter === chapterId;
                  return (
                    <button
                      key={kp.id}
                      type="button"
                      onClick={() => toggleKp(kp.id)}
                      className={`rounded-md border px-2 py-1 text-[11px] transition ${
                        picked
                          ? 'border-amber-500 bg-amber-500/20 font-semibold text-amber-200'
                          : isCurrentChap
                          ? 'border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-500/50'
                          : 'border-slate-800 bg-slate-900/50 text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      <span className="mr-1 font-mono opacity-80">{kp.id}</span>
                      {kp.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-800 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 px-4 py-2 text-xs text-slate-300 hover:bg-slate-800"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
          >
            {submitting ? '生成中...' : '生成题目骨架'}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ============================================================================
 * Verify & Publish Bank Modal
 * ========================================================================== */

function PublishBankModal({
  currentVersion,
  serverRunning,
  onClose,
  onPublished,
  notify,
}: {
  currentVersion?: string;
  serverRunning: boolean;
  onClose: () => void;
  onPublished: (release: CampusBankRelease) => void;
  notify: (kind: 'success' | 'error' | 'info', msg: string) => void;
}): JSX.Element {
  const [version, setVersion] = useState(() => suggestNextVersion(currentVersion));
  const [changelog, setChangelog] = useState('更新题目描述与测试用例，优化模板代码');
  const [step, setStep] = useState<'idle' | 'verifying' | 'publishing'>('idle');
  const [verifyIssues, setVerifyIssues] = useState<VerificationReport | null>(null);

  const executePublish = async (skipVerify = false) => {
    try {
      if (!skipVerify) {
        setStep('verifying');
        const report = await window.dsaApi.adminVerifyBank();
        setVerifyIssues(report);
        if (!report.ok) {
          setStep('idle');
          notify('error', `题库校验存在错误（${report.issues.length} 条），请确认修复后再发布`);
          return;
        }
      }

      setStep('publishing');
      const release = await window.dsaApi.adminPublishBank({
        version: version.trim() || undefined,
        changelog: changelog.trim() || undefined,
      });
      notify(
        'success',
        `新版题库 v${release.version} 已打包并广播推送（${release.problemCount} 题，${formatBytes(
          release.zipSizeBytes
        )}）`
      );
      onPublished(release);
    } catch (err) {
      notify('error', `发布题库失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setStep('idle');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-amber-500/40 bg-slate-900 p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <UploadCloud className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-100">一键校验并发布新版题库</h3>
              <p className="text-xs text-slate-400">
                自动剥离 editorial/ 解析目录、构建学生端 ZIP 并广播 bank:updated
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!serverRunning && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-950/25 p-3 text-xs text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              当前校园网服务未启动，发布将照常构建新版本分发包；启动服务后在线同学即可收到最新题库。
            </span>
          </div>
        )}

        <div className="space-y-3.5">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-400">
              新版本号（当前：{currentVersion || '未发布'}）
            </span>
            <input
              type="text"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              placeholder="例如：2026.05.01.1"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-amber-200 focus:border-amber-500 focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-400">更新日志 (Changelog)</span>
            <textarea
              rows={3}
              value={changelog}
              onChange={(e) => setChangelog(e.target.value)}
              placeholder="将展示给学生端更新弹窗的变更说明..."
              className="w-full resize-none rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
            />
          </label>

          {verifyIssues && !verifyIssues.ok && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs">
              <div className="font-semibold text-rose-300">
                校验未通过：{verifyIssues.passedProblems}/{verifyIssues.checkedProblems} 题合规
              </div>
              <ul className="mt-1.5 max-h-28 space-y-1 overflow-y-auto text-rose-200">
                {verifyIssues.issues.slice(0, 8).map((iss, idx) => (
                  <li key={idx}>
                    [{iss.level}] {iss.problemId ? `${iss.problemId}: ` : ''}
                    {iss.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            disabled={step !== 'idle'}
            onClick={onClose}
            className="rounded-lg border border-slate-700 px-4 py-2 text-xs text-slate-300 hover:bg-slate-800"
          >
            取消
          </button>

          {verifyIssues && !verifyIssues.ok && (
            <button
              type="button"
              disabled={step !== 'idle'}
              onClick={() => void executePublish(true)}
              className="rounded-lg border border-rose-500/50 bg-rose-600/20 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-600/30"
            >
              忽略错误强制发布
            </button>
          )}

          <button
            type="button"
            disabled={step !== 'idle'}
            onClick={() => void executePublish(false)}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2 text-xs font-bold text-slate-950 hover:from-amber-400 hover:to-orange-400 disabled:opacity-50"
          >
            {step !== 'idle' ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <UploadCloud className="h-3.5 w-3.5" />
            )}
            <span>
              {step === 'verifying'
                ? '正在全库校验...'
                : step === 'publishing'
                ? '正在打包并推送...'
                : '开始校验并发布推送'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
