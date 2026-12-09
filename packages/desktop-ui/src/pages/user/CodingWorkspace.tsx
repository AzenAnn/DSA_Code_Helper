import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookMarked,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Code2,
  Copy,
  Cpu,
  History,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Send,
  Terminal,
  X,
} from 'lucide-react';
import type {
  CaseJudgeResult,
  CustomRunResult,
  JudgeEvent,
  JudgeSummary,
  LanguageId,
  SubmissionHistoryEntry,
} from '@dsa/core';
import type { ProblemDetailPayload } from '../../types/dsaApi';
import { CodeEditor } from '../../components/CodeEditor';
import { MarkdownView } from '../../components/MarkdownView';
import { DifficultyBadge, VerdictBadge } from '../../components/VerdictBadge';

interface CodingWorkspaceProps {
  problemId: string;
  theme: 'dark' | 'light';
  fontSize: number;
  onFontSizeChange: (size: number) => void;
  onBack: () => void;
  onNotify: (type: 'info' | 'success' | 'warning' | 'error', title: string, message?: string) => void;
}

const LANG_LABEL: Record<LanguageId, string> = {
  cpp: 'C++17',
  c: 'C11',
  py: 'Python 3',
};

export const CodingWorkspace: React.FC<CodingWorkspaceProps> = ({
  problemId,
  theme,
  fontSize,
  onFontSizeChange,
  onBack,
  onNotify,
}) => {
  const [payload, setPayload] = useState<ProblemDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState<LanguageId>('cpp');
  const [code, setCode] = useState('');
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'dirty'>('saved');

  // Left pane tabs
  const [leftTab, setLeftTab] = useState<'statement' | 'kp' | 'history'>('statement');
  const [historyList, setHistoryList] = useState<SubmissionHistoryEntry[]>([]);
  const [inspectSub, setInspectSub] = useState<SubmissionHistoryEntry | null>(null);

  // Split pane sizing
  const containerRef = useRef<HTMLDivElement>(null);
  const [leftRatio, setLeftRatio] = useState(44); // percentage
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [drawerHeight, setDrawerHeight] = useState(275);
  const [bottomTab, setBottomTab] = useState<'custom' | 'samples' | 'judge'>('custom');

  // Custom run state
  const [customStdin, setCustomStdin] = useState('');
  const [customRunning, setCustomRunning] = useState(false);
  const [customResult, setCustomResult] = useState<CustomRunResult | null>(null);

  // Samples & Full Judge state
  const [judgingMode, setJudgingMode] = useState<'samples' | 'all' | null>(null);
  const [judgePhase, setJudgePhase] = useState<string>('');
  const [sampleSummary, setSampleSummary] = useState<JudgeSummary | null>(null);
  const [judgeSummary, setJudgeSummary] = useState<JudgeSummary | null>(null);
  const [liveCases, setLiveCases] = useState<CaseJudgeResult[]>([]);
  const [compileErr, setCompileErr] = useState<string>('');
  const [expandedCaseId, setExpandedCaseId] = useState<string | null>(null);

  // Reset confirm modal
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // Debounced autosave refs
  const saveTimerRef = useRef<number | null>(null);
  const latestCodeRef = useRef(code);
  const latestLangRef = useRef(language);
  latestCodeRef.current = code;
  latestLangRef.current = language;

  const loadHistory = useCallback(async () => {
    try {
      const all = await window.dsaApi.getSubmissionHistory(80);
      setHistoryList(all.filter((h) => h.problemId === problemId));
    } catch {
      // ignore
    }
  }, [problemId]);

  // Load problem detail & initial code
  useEffect(() => {
    let active = true;
    setLoading(true);
    setCustomResult(null);
    setSampleSummary(null);
    setJudgeSummary(null);
    setLiveCases([]);
    setCompileErr('');
    setExpandedCaseId(null);

    Promise.all([
      window.dsaApi.getProblemDetail(problemId),
      window.dsaApi.getConfig().catch(() => null),
    ])
      .then(async ([detailPayload, cfg]) => {
        if (!active) return;
        setPayload(detailPayload);
        const langs = detailPayload.detail.languages;
        const preferred =
          cfg?.defaultLanguage && langs.includes(cfg.defaultLanguage)
            ? cfg.defaultLanguage
            : langs[0] || 'cpp';
        setLanguage(preferred);
        if (detailPayload.samplesWithContent[0]) {
          setCustomStdin(detailPayload.samplesWithContent[0].input);
        } else {
          setCustomStdin('');
        }
        const ws = await window.dsaApi.readWorkspaceCode(problemId, preferred);
        if (!active) return;
        setCode(ws.code);
        setSaveState('saved');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        onNotify('error', '加载题目失败', String(err));
        setLoading(false);
      });

    void loadHistory();

    return () => {
      active = false;
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [problemId, loadHistory, onNotify]);

  // Subscribe to streaming judge events
  useEffect(() => {
    const unsub = window.dsaApi.onJudgeEvent((ev: JudgeEvent) => {
      if (ev.type === 'compiling') {
        setJudgePhase(`正在编译 (${LANG_LABEL[ev.language] || ev.language})…`);
        setCompileErr('');
      } else if (ev.type === 'compiled') {
        if (!ev.success) {
          setJudgePhase('编译失败 (CE)');
          setCompileErr(ev.output || '编译未通过');
        } else {
          setJudgePhase(`编译通过 (${ev.timeMs} ms)，开始运行测试点…`);
        }
      } else if (ev.type === 'case_start') {
        setJudgePhase(`正在评测测试点 ${ev.index}/${ev.total} (${ev.caseId})…`);
      } else if (ev.type === 'case_result') {
        setLiveCases((prev) => {
          const idx = prev.findIndex((c) => c.caseId === ev.result.caseId);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = ev.result;
            return copy;
          }
          return [...prev, ev.result];
        });
      } else if (ev.type === 'finished') {
        setJudgePhase('');
        if (ev.summary.mode === 'samples') {
          setSampleSummary(ev.summary);
        } else {
          setJudgeSummary(ev.summary);
        }
      } else if (ev.type === 'error') {
        setJudgePhase(`错误：${ev.message}`);
      }
    });
    return unsub;
  }, []);

  const flushSave = useCallback(
    async (langToSave: LanguageId, codeToSave: string) => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      setSaveState('saving');
      try {
        await window.dsaApi.saveWorkspaceCode(problemId, langToSave, codeToSave);
        setSaveState('saved');
      } catch {
        setSaveState('dirty');
      }
    },
    [problemId]
  );

  const handleCodeChange = useCallback(
    (nextVal: string) => {
      setCode(nextVal);
      setSaveState('dirty');
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => {
        void flushSave(latestLangRef.current, nextVal);
      }, 800);
    },
    [flushSave]
  );

  const handleLanguageSwitch = async (nextLang: LanguageId) => {
    if (nextLang === language) return;
    await flushSave(language, latestCodeRef.current);
    setLanguage(nextLang);
    try {
      const ws = await window.dsaApi.readWorkspaceCode(problemId, nextLang);
      setCode(ws.code);
      setSaveState('saved');
    } catch (err) {
      onNotify('error', '切换语言失败', String(err));
    }
  };

  const handleResetTemplate = async () => {
    setConfirmResetOpen(false);
    try {
      const res = await window.dsaApi.resetWorkspaceCode(problemId, language);
      setCode(res.code);
      setSaveState('saved');
      onNotify('info', '已重置为官方模板');
    } catch (err) {
      onNotify('error', '重置模板失败', String(err));
    }
  };

  const handleCustomRun = useCallback(async () => {
    if (customRunning || judgingMode) return;
    setDrawerOpen(true);
    setBottomTab('custom');
    setCustomRunning(true);
    await flushSave(latestLangRef.current, latestCodeRef.current);
    try {
      const res = await window.dsaApi.customRun({
        problemId,
        language: latestLangRef.current,
        code: latestCodeRef.current,
        stdin: customStdin,
      });
      setCustomResult(res);
    } catch (err) {
      onNotify('error', '自定义运行失败', String(err));
    } finally {
      setCustomRunning(false);
    }
  }, [customRunning, judgingMode, flushSave, problemId, customStdin, onNotify]);

  const handleRunJudge = useCallback(
    async (mode: 'samples' | 'all') => {
      if (judgingMode || customRunning) return;
      setDrawerOpen(true);
      setBottomTab(mode === 'samples' ? 'samples' : 'judge');
      setJudgingMode(mode);
      setLiveCases([]);
      setCompileErr('');
      setExpandedCaseId(null);
      setJudgePhase('准备评测…');
      if (mode === 'samples') setSampleSummary(null);
      else setJudgeSummary(null);

      await flushSave(latestLangRef.current, latestCodeRef.current);
      try {
        const summary = await window.dsaApi.runJudge({
          problemId,
          language: latestLangRef.current,
          code: latestCodeRef.current,
          mode,
        });
        if (mode === 'samples') {
          setSampleSummary(summary);
        } else {
          setJudgeSummary(summary);
          void loadHistory();
          if (summary.verdict === 'AC') {
            onNotify('success', `${summary.code} Accepted!`, `满分 ${summary.score}/${summary.maxScore} · 耗时 ${summary.maxTimeMs}ms`);
          }
        }
        // Auto expand first non-AC case for immediate diff inspection
        const firstFail = summary.cases.find((c) => c.status !== 'AC');
        if (firstFail) setExpandedCaseId(firstFail.caseId);
      } catch (err) {
        onNotify('error', '评测执行异常', String(err));
      } finally {
        setJudgingMode(null);
        setJudgePhase('');
      }
    },
    [judgingMode, customRunning, flushSave, problemId, loadHistory, onNotify]
  );

  // Horizontal splitter drag
  const startHorizontalDrag = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startRatio = leftRatio;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const onMove = (ev: MouseEvent) => {
      const deltaPct = ((ev.clientX - startX) / rect.width) * 100;
      setLeftRatio(Math.min(68, Math.max(26, startRatio + deltaPct)));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  // Vertical drawer splitter drag
  const startVerticalDrag = (e: React.MouseEvent) => {
    e.preventDefault();
    const startY = e.clientY;
    const startH = drawerHeight;
    const onMove = (ev: MouseEvent) => {
      const delta = startY - ev.clientY;
      setDrawerHeight(Math.min(540, Math.max(150, startH + delta)));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const copyText = (txt: string, label: string) => {
    void navigator.clipboard?.writeText(txt);
    onNotify('info', `已复制${label}`);
  };

  const detail = payload?.detail;
  const samples = payload?.samplesWithContent || [];
  const kpList = payload?.knowledgePointsDetail || [];

  const activeJudgeCases = useMemo(() => {
    if (bottomTab === 'samples') {
      if (sampleSummary) return sampleSummary.cases;
      if (judgingMode === 'samples') return liveCases;
      return [];
    }
    if (judgeSummary) return judgeSummary.cases;
    if (judgingMode === 'all') return liveCases;
    return [];
  }, [bottomTab, sampleSummary, judgeSummary, judgingMode, liveCases]);

  const activeSummary = bottomTab === 'samples' ? sampleSummary : judgeSummary;

  if (loading || !detail) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-3 text-secondary text-sm">
        <div className="w-7 h-7 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
        <span>正在加载题目与代码工作区…</span>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col min-h-0 bg-app">
      {/* Top IDE Toolbar */}
      <header className="h-12 shrink-0 px-3.5 border-b border-default bg-surface flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={async () => {
              await flushSave(language, latestCodeRef.current);
              onBack();
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-subtle text-secondary hover:text-primary text-xs font-medium transition shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>题库</span>
          </button>

          <div className="h-4 w-px bg-[var(--border-default)] shrink-0" />

          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-500/15 text-blue-400 shrink-0">
            {detail.code}
          </span>
          <h1 className="text-sm font-semibold text-primary truncate">{detail.title}</h1>
          <DifficultyBadge difficulty={detail.difficulty} size="xs" />
          <span className="hidden sm:inline-flex px-1.5 py-0.5 rounded text-[11px] bg-subtle text-secondary border border-default shrink-0">
            {detail.judgeMode === 'function' ? '函数题' : '标准IO'}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Autosave status */}
          <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-muted mr-1">
            {saveState === 'saved' ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span>已自动保存</span>
              </>
            ) : saveState === 'saving' ? (
              <span>保存中…</span>
            ) : (
              <span>待保存…</span>
            )}
          </span>

          {/* Language Selector */}
          <select
            value={language}
            onChange={(e) => void handleLanguageSwitch(e.target.value as LanguageId)}
            className="px-2.5 py-1 rounded-lg bg-subtle border border-default text-xs font-mono font-medium text-primary focus:outline-none focus:border-blue-500"
          >
            {detail.languages.map((lang) => (
              <option key={lang} value={lang}>
                {LANG_LABEL[lang] || lang}
              </option>
            ))}
          </select>

          {/* Font size - / + */}
          <div className="inline-flex items-center rounded-lg border border-default bg-subtle overflow-hidden">
            <button
              type="button"
              onClick={() => onFontSizeChange(Math.max(12, fontSize - 1))}
              className="px-2 py-1 hover:bg-surface text-secondary hover:text-primary transition"
              title="缩小字号"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="px-1.5 text-[11px] font-mono text-secondary">{fontSize}</span>
            <button
              type="button"
              onClick={() => onFontSizeChange(Math.min(22, fontSize + 1))}
              className="px-2 py-1 hover:bg-surface text-secondary hover:text-primary transition"
              title="放大字号"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {/* Reset Template / Clear Editor */}
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-default bg-subtle hover:bg-rose-500/15 hover:text-rose-400 hover:border-rose-500/30 text-xs text-secondary transition whitespace-nowrap shrink-0"
            title={detail.judgeMode === 'function' ? '重置为初始函数模板' : '清空当前代码编辑区'}
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">
              {detail.judgeMode === 'function' ? '重置模板' : '清空代码'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Resizable Split Workspace */}
      <div ref={containerRef} className="flex-1 flex min-h-0 overflow-hidden">
        {/* LEFT PANE: Statement / KP / History */}
        <div
          style={{ width: `${leftRatio}%` }}
          className="h-full flex flex-col min-w-0 bg-surface border-r border-default"
        >
          {/* Left Tabs */}
          <div className="h-10 shrink-0 px-3 border-b border-default flex items-center gap-1">
            {(
              [
                { id: 'statement', label: '题面描述', icon: BookMarked },
                { id: 'kp', label: `考点与易错 (${kpList.length})`, icon: AlertCircle },
                { id: 'history', label: `提交历史 (${historyList.length})`, icon: History },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setLeftTab(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  leftTab === id
                    ? 'bg-blue-600/15 text-blue-400'
                    : 'text-secondary hover:text-primary hover:bg-subtle'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Left Content */}
          <div className="flex-1 overflow-y-auto px-5 py-4">
            {leftTab === 'statement' && (
              <div className="space-y-5">
                {/* Limits Pill Bar */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-subtle border border-default text-secondary font-mono">
                    <Clock className="w-3.5 h-3.5 text-blue-400" />
                    时间限制：{detail.meta.limits.time_ms} ms
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-subtle border border-default text-secondary font-mono">
                    <Cpu className="w-3.5 h-3.5 text-violet-400" />
                    内存限制：{detail.meta.limits.memory_mb} MB
                  </span>
                </div>

                {/* Problem Markdown */}
                <MarkdownView content={detail.readmeContent} />

                {/* Sample Cards */}
                {samples.length > 0 && (
                  <div className="pt-4 border-t border-default space-y-3">
                    <h3 className="text-sm font-semibold text-primary">内置样例</h3>
                    {samples.map((s, idx) => (
                      <div
                        key={s.id}
                        className="rounded-xl border border-default bg-elevated/60 overflow-hidden"
                      >
                        <div className="px-3.5 py-2 bg-subtle/70 border-b border-default flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-primary font-mono">
                            样例 {String(idx + 1).padStart(2, '0')}
                            {s.label ? ` · ${s.label}` : ''}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => copyText(s.input, '样例输入')}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface hover:bg-blue-600/15 text-[11px] text-secondary hover:text-blue-400 border border-default transition"
                            >
                              <Copy className="w-3 h-3" />
                              复制输入
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCustomStdin(s.input);
                                setDrawerOpen(true);
                                setBottomTab('custom');
                                onNotify('info', `已将样例 ${idx + 1} 填入自定义输入`);
                              }}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-600/15 hover:bg-blue-600/25 text-[11px] text-blue-400 border border-blue-500/30 transition"
                            >
                              <Terminal className="w-3 h-3" />
                              填入自定义输入
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--border-default)]">
                          <div className="p-3">
                            <div className="text-[11px] font-mono text-muted mb-1">输入 (Stdin)</div>
                            <pre className="text-xs font-mono text-primary whitespace-pre-wrap break-all m-0">
                              {s.input || '(空)'}
                            </pre>
                          </div>
                          <div className="p-3">
                            <div className="text-[11px] font-mono text-muted mb-1">
                              期望输出 (Stdout)
                            </div>
                            <pre className="text-xs font-mono text-emerald-400 whitespace-pre-wrap break-all m-0">
                              {s.output || '(空)'}
                            </pre>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {leftTab === 'kp' && (
              <div className="space-y-4">
                {kpList.length === 0 ? (
                  <div className="py-12 text-center text-xs text-muted">
                    本题暂未关联大纲考点说明。
                  </div>
                ) : (
                  kpList.map((kp) => (
                    <div
                      key={kp.id}
                      className="rounded-xl border border-default bg-elevated/60 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-primary">{kp.name}</h3>
                        <span className="font-mono text-[11px] text-muted">{kp.id}</span>
                      </div>
                      {kp.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {kp.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-md text-[11px] bg-blue-500/12 text-blue-400 border border-blue-500/25"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                      {kp.pitfalls.length > 0 && (
                        <div className="space-y-1.5 pt-1 border-t border-default">
                          <div className="text-xs font-semibold text-amber-400">
                            常见易错点检查清单：
                          </div>
                          <ul className="space-y-1.5 text-xs text-secondary">
                            {kp.pitfalls.map((pit, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="mt-1 w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                                <span>{pit}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {leftTab === 'history' && (
              <div className="space-y-2.5">
                {historyList.length === 0 ? (
                  <div className="py-12 text-center text-xs text-muted">
                    暂无本题的正式评测记录。
                  </div>
                ) : (
                  historyList.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-default bg-elevated/50 p-3 flex items-center justify-between gap-3 hover:border-strong transition"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <VerdictBadge verdict={item.verdict} size="xs" />
                          <span className="font-mono text-xs font-semibold text-primary">
                            {item.score}/{item.maxScore}
                          </span>
                          <span className="font-mono text-[11px] text-muted uppercase">
                            {item.language}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-muted">
                          {item.maxTimeMs}ms · {item.maxMemoryKb}KB ·{' '}
                          {new Date(item.timestamp).toLocaleString()}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setInspectSub(item)}
                        className="px-2.5 py-1 rounded-lg bg-subtle hover:bg-blue-600/20 text-xs text-secondary hover:text-blue-400 border border-default transition shrink-0"
                      >
                        查看源码
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Horizontal Resize Handle */}
        <div
          onMouseDown={startHorizontalDrag}
          className="w-1.5 shrink-0 cursor-col-resize bg-transparent hover:bg-blue-500/40 active:bg-blue-500 transition-colors"
          title="拖动调整左右宽度"
        />

        {/* RIGHT PANE: Editor + Bottom Runner/Judge Drawer */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          {/* Monaco Code Editor */}
          <div className="flex-1 min-h-0">
            <CodeEditor
              value={code}
              onChange={handleCodeChange}
              language={language}
              theme={theme}
              fontSize={fontSize}
              onQuickRun={() => void handleCustomRun()}
              onSubmit={() => void handleRunJudge('all')}
            />
          </div>

          {/* Vertical Resize Handle (when drawer open) */}
          {drawerOpen && (
            <div
              onMouseDown={startVerticalDrag}
              className="h-1.5 shrink-0 cursor-row-resize bg-surface border-t border-default hover:bg-blue-500/40 transition-colors"
              title="拖动调整控制台高度"
            />
          )}

          {/* Action Bar & Drawer */}
          <div className="shrink-0 bg-surface border-t border-default flex flex-col">
            {/* Action Bar + Drawer Tabs */}
            <div className="h-11 px-2.5 flex items-center justify-between gap-2 border-b border-default overflow-x-auto">
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setDrawerOpen((o) => !o)}
                  className="p-1 rounded-md hover:bg-subtle text-secondary hover:text-primary mr-0.5 shrink-0"
                  title={drawerOpen ? '收起控制台' : '展开控制台'}
                >
                  {drawerOpen ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronUp className="w-4 h-4" />
                  )}
                </button>
                {(
                  [
                    { id: 'custom', label: '自定义自测' },
                    { id: 'samples', label: '样例测试' },
                    { id: 'judge', label: '评测报告' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setBottomTab(t.id);
                      setDrawerOpen(true);
                    }}
                    className={`px-2 py-1 rounded-lg text-xs font-medium transition whitespace-nowrap shrink-0 ${
                      bottomTab === t.id && drawerOpen
                        ? 'bg-blue-600/15 text-blue-400'
                        : 'text-secondary hover:text-primary hover:bg-subtle'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCustomRun()}
                  disabled={customRunning || Boolean(judgingMode)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-subtle hover:bg-blue-600/15 text-primary border border-default text-xs font-medium transition whitespace-nowrap shrink-0 disabled:opacity-50"
                  title="快捷键 Ctrl+Enter"
                >
                  <Play className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{customRunning ? '运行中…' : '自定义运行'}</span>
                  <kbd className="hidden 2xl:inline text-[10px] font-mono text-muted px-1 rounded bg-surface">
                    Ctrl+↵
                  </kbd>
                </button>

                <button
                  type="button"
                  onClick={() => void handleRunJudge('samples')}
                  disabled={customRunning || Boolean(judgingMode)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-subtle hover:bg-amber-500/15 text-primary border border-default text-xs font-medium transition whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>{judgingMode === 'samples' ? '测试中…' : '跑样例'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleRunJudge('all')}
                  disabled={customRunning || Boolean(judgingMode)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition shadow-sm whitespace-nowrap shrink-0 disabled:opacity-50"
                  title="快捷键 Ctrl+Shift+Enter"
                >
                  <Send className="w-3.5 h-3.5 shrink-0" />
                  <span>{judgingMode === 'all' ? '评测中…' : '提交评测'}</span>
                </button>
              </div>
            </div>

            {/* Drawer Body */}
            {drawerOpen && (
              <div style={{ height: drawerHeight }} className="overflow-hidden flex flex-col">
                {/* TAB 1: Custom Run */}
                {bottomTab === 'custom' && (
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--border-default)] min-h-0">
                    {/* Left: Stdin Editor */}
                    <div className="flex flex-col min-h-0 p-3 gap-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-secondary">
                          标准输入 (Stdin)
                        </span>
                        <div className="flex items-center gap-1 flex-wrap">
                          {samples.map((s, idx) => (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => setCustomStdin(s.input)}
                              className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-subtle hover:bg-blue-600/20 text-secondary hover:text-blue-400 border border-default transition"
                            >
                              样例 {String(idx + 1).padStart(2, '0')}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => setCustomStdin('')}
                            className="px-2 py-0.5 rounded-md text-[11px] text-muted hover:text-primary"
                          >
                            清空
                          </button>
                        </div>
                      </div>
                      <textarea
                        value={customStdin}
                        onChange={(e) => setCustomStdin(e.target.value)}
                        placeholder="在此输入测试数据，按 Ctrl+Enter 立即运行…"
                        className="flex-1 w-full resize-none rounded-xl bg-app border border-default p-2.5 font-mono text-xs text-primary placeholder:text-muted focus:outline-none focus:border-blue-500"
                        spellCheck={false}
                      />
                    </div>

                    {/* Right: Output Panel */}
                    <div className="flex flex-col min-h-0 p-3 gap-2 overflow-y-auto">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-secondary">运行结果</span>
                        {customResult && (
                          <div className="flex items-center gap-2 font-mono text-[11px] text-muted">
                            <VerdictBadge verdict={customResult.status} size="xs" />
                            <span>{customResult.timeMs} ms</span>
                            <span>{customResult.memoryKb} KB</span>
                          </div>
                        )}
                      </div>

                      {customRunning ? (
                        <div className="flex-1 flex items-center justify-center gap-2 text-xs text-secondary">
                          <div className="w-4 h-4 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
                          <span>正在编译并运行自定义测试…</span>
                        </div>
                      ) : !customResult ? (
                        <div className="flex-1 flex items-center justify-center text-xs text-muted">
                          点击「自定义运行」或按 Ctrl+Enter 查看程序输出
                        </div>
                      ) : (
                        <div className="space-y-2.5 flex-1 min-h-0 overflow-y-auto">
                          {customResult.compileOutput && (
                            <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 p-2.5">
                              <div className="text-[11px] font-semibold text-sky-400 mb-1">
                                编译器输出
                              </div>
                              <pre className="text-xs font-mono text-primary whitespace-pre-wrap break-all m-0">
                                {customResult.compileOutput}
                              </pre>
                            </div>
                          )}

                          {customResult.diagnostic && (
                            <div className="rounded-lg border border-purple-500/30 bg-purple-500/10 p-2.5 text-xs text-purple-300">
                              <span className="font-semibold">诊断提示：</span>
                              {customResult.diagnostic}
                            </div>
                          )}

                          <div>
                            <div className="text-[11px] font-mono text-muted mb-1">
                              标准输出 (Stdout)
                            </div>
                            <pre className="rounded-xl bg-app border border-default p-2.5 text-xs font-mono text-primary whitespace-pre-wrap break-all min-h-[60px] m-0">
                              {customResult.stdout || '(无标准输出)'}
                            </pre>
                          </div>

                          {customResult.stderr && (
                            <div>
                              <div className="text-[11px] font-mono text-rose-400 mb-1">
                                标准错误 (Stderr)
                              </div>
                              <pre className="rounded-xl bg-rose-500/10 border border-rose-500/25 p-2.5 text-xs font-mono text-rose-300 whitespace-pre-wrap break-all m-0">
                                {customResult.stderr}
                              </pre>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 2 & 3: Samples / Full Judge Streaming Report */}
                {(bottomTab === 'samples' || bottomTab === 'judge') && (
                  <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
                    {/* Summary / Streaming Header */}
                    {judgingMode && (
                      <div className="rounded-xl bg-blue-500/10 border border-blue-500/25 px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-blue-300">
                        <div className="w-4 h-4 rounded-full border-2 border-blue-400 border-t-transparent animate-spin shrink-0" />
                        <span>{judgePhase || '正在评测…'}</span>
                      </div>
                    )}

                    {activeSummary && (
                      <div className="rounded-xl border border-default bg-elevated/60 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <VerdictBadge verdict={activeSummary.verdict} size="md" showFullLabel />
                          <span className="font-mono text-sm font-bold text-primary">
                            {activeSummary.score} / {activeSummary.maxScore} 分
                          </span>
                          <span className="text-xs text-secondary">
                            通过 {activeSummary.passed}/{activeSummary.total} 个测试点
                          </span>
                        </div>
                        <div className="flex items-center gap-3 font-mono text-xs text-muted">
                          <span>编译 {activeSummary.compileTimeMs}ms</span>
                          <span>最大耗时 {activeSummary.maxTimeMs}ms</span>
                          <span>峰值内存 {activeSummary.maxMemoryKb}KB</span>
                        </div>
                      </div>
                    )}

                    {/* Compile Error Panel */}
                    {(compileErr || activeSummary?.compileOutput) && (
                      <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-3">
                        <div className="text-xs font-semibold text-sky-400 mb-1.5">
                          编译输出详情
                        </div>
                        <pre className="text-xs font-mono text-primary whitespace-pre-wrap break-all m-0 max-h-40 overflow-y-auto">
                          {activeSummary?.compileOutput || compileErr}
                        </pre>
                      </div>
                    )}

                    {/* Per-case table */}
                    {activeJudgeCases.length === 0 && !judgingMode && !compileErr ? (
                      <div className="py-10 text-center text-xs text-muted">
                        {bottomTab === 'samples'
                          ? '点击「跑样例」快速验证所有内置样例并查看 WA 逐行 Diff。'
                          : '点击「提交评测」（或按 Ctrl+Shift+Enter）运行全部隐藏与公开测试点。'}
                      </div>
                    ) : (
                      activeJudgeCases.length > 0 && (
                        <div className="rounded-xl border border-default overflow-hidden">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead className="bg-subtle/70 text-muted">
                              <tr>
                                <th className="py-2 px-3 w-8" />
                                <th className="py-2 px-3 font-medium">测试点</th>
                                <th className="py-2 px-3 font-medium">状态</th>
                                <th className="py-2 px-3 font-medium">得分</th>
                                <th className="py-2 px-3 font-medium">耗时</th>
                                <th className="py-2 px-3 font-medium">内存</th>
                                <th className="py-2 px-3 font-medium">说明</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border-default)]">
                              {activeJudgeCases.map((c) => {
                                const hasDetail = Boolean(
                                  c.diff || c.diagnostic || c.stderr || c.inputPreview
                                );
                                const isExpanded = expandedCaseId === c.caseId;
                                return (
                                  <React.Fragment key={c.caseId}>
                                    <tr
                                      onClick={() =>
                                        hasDetail &&
                                        setExpandedCaseId(isExpanded ? null : c.caseId)
                                      }
                                      className={`transition ${
                                        hasDetail ? 'cursor-pointer hover:bg-subtle/40' : ''
                                      }`}
                                    >
                                      <td className="py-2 px-3 text-muted">
                                        {hasDetail &&
                                          (isExpanded ? (
                                            <ChevronDown className="w-3.5 h-3.5" />
                                          ) : (
                                            <ChevronRight className="w-3.5 h-3.5" />
                                          ))}
                                      </td>
                                      <td className="py-2 px-3 font-mono font-medium text-primary">
                                        {c.caseId}
                                      </td>
                                      <td className="py-2 px-3">
                                        <VerdictBadge verdict={c.status} size="xs" />
                                      </td>
                                      <td className="py-2 px-3 font-mono text-primary">
                                        {c.score}/{c.maxScore}
                                      </td>
                                      <td className="py-2 px-3 font-mono text-secondary">
                                        {c.timeMs} ms
                                      </td>
                                      <td className="py-2 px-3 font-mono text-secondary">
                                        {c.memoryKb} KB
                                      </td>
                                      <td className="py-2 px-3 text-secondary truncate max-w-[200px]">
                                        {c.label || (c.isSample ? '样例' : '评测点')}
                                      </td>
                                    </tr>

                                    {isExpanded && hasDetail && (
                                      <tr className="bg-app/70">
                                        <td colSpan={7} className="p-3 space-y-2.5">
                                          {c.diagnostic && (
                                            <div className="rounded-lg bg-purple-500/10 border border-purple-500/25 px-3 py-2 text-xs text-purple-300">
                                              <span className="font-semibold">诊断提示：</span>
                                              {c.diagnostic}
                                            </div>
                                          )}

                                          {c.inputPreview && (
                                            <div>
                                              <div className="text-[11px] font-mono text-muted mb-1">
                                                输入预览
                                              </div>
                                              <pre className="rounded-lg bg-surface border border-default p-2 text-xs font-mono text-secondary whitespace-pre-wrap break-all m-0">
                                                {c.inputPreview}
                                              </pre>
                                            </div>
                                          )}

                                          {c.diff && (
                                            <div className="space-y-1.5">
                                              <div className="text-xs font-medium text-rose-400">
                                                第 {c.diff.lineNumber} 行差异：{c.diff.message}
                                              </div>
                                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                                <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/[0.06] p-2.5">
                                                  <div className="text-[11px] font-mono text-emerald-400 mb-1">
                                                    期望输出 (Expected)
                                                  </div>
                                                  <pre className="text-xs font-mono text-primary whitespace-pre-wrap break-all m-0">
                                                    {c.diff.expectedSnippet}
                                                  </pre>
                                                </div>
                                                <div className="rounded-lg border border-rose-500/25 bg-rose-500/[0.06] p-2.5">
                                                  <div className="text-[11px] font-mono text-rose-400 mb-1">
                                                    你的输出 (Actual)
                                                  </div>
                                                  <pre className="text-xs font-mono text-primary whitespace-pre-wrap break-all m-0">
                                                    {c.diff.actualSnippet}
                                                  </pre>
                                                </div>
                                              </div>
                                            </div>
                                          )}

                                          {c.stderr && (
                                            <div>
                                              <div className="text-[11px] font-mono text-rose-400 mb-1">
                                                Stderr
                                              </div>
                                              <pre className="rounded-lg bg-rose-500/10 border border-rose-500/25 p-2 text-xs font-mono text-rose-300 whitespace-pre-wrap break-all m-0">
                                                {c.stderr}
                                              </pre>
                                            </div>
                                          )}
                                        </td>
                                      </tr>
                                    )}
                                  </React.Fragment>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Confirm Reset Template Modal */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setConfirmResetOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-surface border border-strong p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-500/15 text-rose-400 flex items-center justify-center">
                <RotateCcw className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-primary">确认重置为官方模板？</h3>
                <p className="text-xs text-muted mt-0.5">
                  当前编辑器中 {LANG_LABEL[language]} 的代码将被覆盖，此操作不可撤销。
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-3.5 py-1.5 rounded-lg bg-subtle text-secondary hover:text-primary text-xs font-medium"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => void handleResetTemplate()}
                className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
              >
                确认重置
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inspect Historical Submission Modal */}
      {inspectSub && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setInspectSub(null)}
        >
          <div
            className="w-full max-w-4xl h-[75vh] rounded-2xl bg-surface border border-strong shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3 border-b border-default flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Code2 className="w-4 h-4 text-blue-400" />
                <span className="text-sm font-semibold text-primary">历史提交源码</span>
                <VerdictBadge verdict={inspectSub.verdict} size="xs" />
                <span className="font-mono text-xs text-muted">
                  {inspectSub.score}/{inspectSub.maxScore} · {inspectSub.language.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {inspectSub.sourceCode && (
                  <button
                    type="button"
                    onClick={() => {
                      handleCodeChange(inspectSub.sourceCode);
                      setInspectSub(null);
                      onNotify('info', '已将该次提交源码加载到编辑器');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium"
                  >
                    恢复到编辑器
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setInspectSub(null)}
                  className="p-1.5 rounded-lg hover:bg-subtle text-secondary"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-0">
              <CodeEditor
                value={inspectSub.sourceCode || '// (未保存源代码快照)'}
                language={inspectSub.language}
                theme={theme}
                readOnly
                fontSize={13}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
