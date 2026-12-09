import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  Radio,
  RefreshCw,
  Sparkles,
  Star,
  Target,
  Trophy,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type {
  CampusExamSummary,
  CampusNotice,
  ChapterSummary,
  CompilerEnvStatus,
  KnowledgeMastery,
  SubmissionHistoryEntry,
  UserProgress,
} from '@dsa/core';
import type { CampusConnectionState } from '../../types/dsaApi';
import { VerdictBadge } from '../../components/VerdictBadge';
import { CodeEditor } from '../../components/CodeEditor';

interface HomeDashboardProps {
  theme: 'dark' | 'light';
  campusState: CampusConnectionState | null;
  exams: CampusExamSummary[];
  notices: CampusNotice[];
  serverTimeOffsetMs: number;
  bankRefreshKey: number;
  onOpenProblem: (problemId: string) => void;
  onEnterExam: (examId: string) => void;
  onNavigate: (route: 'bank' | 'exam' | 'notes' | 'settings') => void;
  onRefreshCampus: () => Promise<void>;
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return '00:00:00';
  const totalSec = Math.floor(ms / 1000);
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (d > 0) return `${d}天 ${pad(h)}:${pad(m)}:${pad(s)}`;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

function formatDateTime(iso: string): string {
  try {
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch {
    return iso;
  }
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  theme,
  campusState,
  exams,
  notices,
  serverTimeOffsetMs,
  bankRefreshKey,
  onOpenProblem,
  onEnterExam,
  onNavigate,
  onRefreshCampus,
}) => {
  const [chapters, setChapters] = useState<ChapterSummary[]>([]);
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [weakPoints, setWeakPoints] = useState<KnowledgeMastery[]>([]);
  const [history, setHistory] = useState<SubmissionHistoryEntry[]>([]);
  const [envStatus, setEnvStatus] = useState<CompilerEnvStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshingCampus, setRefreshingCampus] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [inspectingSubmission, setInspectingSubmission] =
    useState<SubmissionHistoryEntry | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      window.dsaApi.listChapters().catch(() => [] as ChapterSummary[]),
      window.dsaApi.getProgress().catch(() => null),
      window.dsaApi.getWeakPoints().catch(() => [] as KnowledgeMastery[]),
      window.dsaApi.getSubmissionHistory(20).catch(() => [] as SubmissionHistoryEntry[]),
      window.dsaApi.detectEnvironment().catch(() => null),
    ]).then(([ch, prog, weak, hist, env]) => {
      if (!active) return;
      setChapters(ch);
      setProgress(prog);
      setWeakPoints(weak);
      setHistory(hist);
      setEnvStatus(env);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [bankRefreshKey]);

  const problemMap = useMemo(() => {
    const map = new Map<string, { code: string; title: string }>();
    for (const ch of chapters) {
      for (const p of ch.problems) {
        map.set(p.id, { code: p.code, title: p.title });
      }
    }
    return map;
  }, [chapters]);

  const totalProblems = useMemo(
    () => chapters.reduce((acc, c) => acc + c.problems.length, 0),
    [chapters]
  );

  const acceptedCount = useMemo(() => {
    if (!progress) return 0;
    return Object.values(progress.problems).filter((p) => p.status === 'accepted').length;
  }, [progress]);

  const acRate = useMemo(() => {
    if (history.length === 0) return null;
    const ac = history.filter((h) => h.verdict === 'AC').length;
    return Math.round((ac / history.length) * 100);
  }, [history]);

  const topWeakPoints = useMemo(() => {
    return weakPoints
      .filter((wp) => wp.totalProblems > 0 && wp.masteryRate < 1)
      .sort((a, b) => {
        if (b.examWeight !== a.examWeight) return b.examWeight - a.examWeight;
        return a.masteryRate - b.masteryRate;
      })
      .slice(0, 5);
  }, [weakPoints]);

  const sortedExams = useMemo(() => {
    const order = { running: 0, scheduled: 1, ended: 2 };
    return [...exams].sort((a, b) => {
      if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
      return new Date(b.startAt).getTime() - new Date(a.startAt).getTime();
    });
  }, [exams]);

  const serverNow = nowMs + serverTimeOffsetMs;
  const acPercent = totalProblems > 0 ? Math.round((acceptedCount / totalProblems) * 100) : 0;

  const compilerReadyCount = envStatus
    ? [envStatus.cpp.found, envStatus.c.found, envStatus.py.found].filter(Boolean).length
    : 0;

  const handleRefreshCampus = async () => {
    setRefreshingCampus(true);
    try {
      await onRefreshCampus();
    } finally {
      setRefreshingCampus(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto px-6 py-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Hero Welcome Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-default bg-gradient-to-br from-blue-600/15 via-surface to-indigo-500/10 p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/15 text-blue-400 border border-blue-500/25">
                <Sparkles className="w-3.5 h-3.5" />
                <span>数据结构与算法 · 离线题库 + 校园局域网考场</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-primary">
                {campusState?.connected && campusState.studentName
                  ? `欢迎回来，${campusState.studentName}`
                  : '欢迎使用 DSA 上机备考助手'}
              </h1>
              <p className="text-sm text-secondary">
                {campusState?.connected
                  ? `已接入「${campusState.serverName}」（学号 ${campusState.studentNo}），支持实时考试与一键题库同步。`
                  : '本地离线评测已就绪，可随时刷题自测，或连接校园局域网参加实时机试。'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('bank')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-medium transition shadow-sm"
              >
                <Code2 className="w-4 h-4" />
                <span>进入题库刷题</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('notes')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface hover:bg-subtle text-primary border border-default text-sm font-medium transition"
              >
                <BookOpen className="w-4 h-4 text-blue-400" />
                <span>模板速查手册</span>
              </button>
            </div>
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* KPI 1: AC Progress */}
          <div className="glass-card rounded-2xl p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-secondary">已 AC 题数</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-primary font-mono">{acceptedCount}</span>
                <span className="text-sm text-muted font-mono">/ {totalProblems}</span>
                <span className="ml-auto text-xs font-semibold text-emerald-400 font-mono">
                  {acPercent}%
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-subtle overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                  style={{ width: `${acPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* KPI 2: Submission Pass Rate */}
          <div className="glass-card rounded-2xl p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-secondary">近期提交通过率</span>
              <div className="w-8 h-8 rounded-lg bg-blue-500/15 text-blue-400 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-primary font-mono">
                  {acRate === null ? '--' : `${acRate}%`}
                </span>
                <span className="text-xs text-muted">最近 {history.length} 次评测</span>
              </div>
              <p className="mt-1.5 text-xs text-secondary">
                {history.length === 0
                  ? '暂无本地提交记录，开始第一题吧'
                  : `通过 ${history.filter((h) => h.verdict === 'AC').length} 次，继续保持稳健`}
              </p>
            </div>
          </div>

          {/* KPI 3: Weak Knowledge Points */}
          <div className="glass-card rounded-2xl p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-secondary">待巩固薄弱考点</span>
              <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center">
                <Target className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-primary font-mono">
                  {weakPoints.filter((w) => w.totalProblems > 0 && w.masteryRate < 1).length}
                </span>
                <span className="text-xs text-muted">
                  / {weakPoints.filter((w) => w.totalProblems > 0).length} 个大纲考点
                </span>
              </div>
              <p className="mt-1.5 text-xs text-secondary">
                {topWeakPoints.length > 0
                  ? `重点建议：${topWeakPoints[0].name}`
                  : '所有已覆盖考点均已掌握'}
              </p>
            </div>
          </div>

          {/* KPI 4: Compiler Environment */}
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="glass-card rounded-2xl p-4 flex flex-col justify-between gap-3 text-left hover:border-strong transition group"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-xs font-medium text-secondary">本地编译环境</span>
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  envStatus?.cpp.found
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-rose-500/15 text-rose-400'
                }`}
              >
                <Cpu className="w-4 h-4" />
              </div>
            </div>
            <div className="w-full">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-primary">
                  {loading
                    ? '检测中…'
                    : envStatus?.cpp.found
                      ? `${compilerReadyCount}/3 可用`
                      : '缺少 g++'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-muted ml-auto group-hover:translate-x-0.5 transition" />
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-[11px] font-mono">
                {(['cpp', 'c', 'py'] as const).map((lang) => {
                  const ok = envStatus?.[lang]?.found;
                  const label = lang === 'cpp' ? 'g++' : lang === 'c' ? 'gcc' : 'python';
                  return (
                    <span
                      key={lang}
                      className={`px-1.5 py-0.5 rounded border ${
                        ok
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                          : 'bg-subtle text-muted border-default'
                      }`}
                    >
                      {label}
                    </span>
                  );
                })}
              </div>
            </div>
          </button>
        </div>

        {/* Main 2-column grid: Exam Notice Board + Weak Points */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Exam Notice Board (7 cols) */}
          <div className="lg:col-span-7 glass-card rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-rose-500/15 text-rose-400 flex items-center justify-center">
                  <Radio className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-primary">考试通知面板</h2>
                  <p className="text-xs text-muted">校园局域网实时考场与教师广播通知</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {campusState?.connected ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                      <Wifi className="w-3.5 h-3.5" />
                      <span>{campusState.serverName || '已连接'}</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleRefreshCampus}
                      disabled={refreshingCampus}
                      className="p-1.5 rounded-lg border border-default hover:bg-subtle text-secondary hover:text-primary transition"
                      title="刷新考试列表"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${refreshingCampus ? 'animate-spin' : ''}`}
                      />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate('settings')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/15 hover:bg-blue-600/25 text-blue-400 border border-blue-500/30 text-xs font-medium transition"
                  >
                    <Wifi className="w-3.5 h-3.5" />
                    <span>搜索局域网考场</span>
                  </button>
                )}
              </div>
            </div>

            {!campusState?.connected ? (
              <div className="rounded-xl border border-dashed border-strong bg-subtle/40 p-6 text-center space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-subtle mx-auto flex items-center justify-center text-muted">
                  <WifiOff className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-medium text-primary">当前处于离线自主刷题模式</div>
                  <p className="text-xs text-secondary mt-1">
                    在机房或校园网内，点击下方按钮一键自动发现教师端考场服务器，即可接收考试通知并参与实时判分机试。
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('settings')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-medium transition"
                >
                  <Wifi className="w-3.5 h-3.5" />
                  <span>连接校园网考场</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Exams List */}
                {sortedExams.length === 0 ? (
                  <div className="rounded-xl border border-default bg-subtle/30 p-5 text-center text-xs text-secondary">
                    当前考场服务器暂无已发布的考试，请留意教师公告。
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {sortedExams.map((exam) => {
                      const startMs = new Date(exam.startAt).getTime();
                      const endMs = new Date(exam.endAt).getTime();
                      const isRunning = exam.status === 'running';
                      const isScheduled = exam.status === 'scheduled';
                      const remainingMs = isRunning
                        ? endMs - serverNow
                        : isScheduled
                          ? startMs - serverNow
                          : 0;

                      return (
                        <div
                          key={exam.id}
                          className={`rounded-xl border p-4 transition ${
                            isRunning
                              ? 'border-emerald-500/40 bg-emerald-500/[0.06]'
                              : 'border-default bg-elevated/60 hover:border-strong'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                {isRunning ? (
                                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                                    进行中
                                  </span>
                                ) : isScheduled ? (
                                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                                    <Clock className="w-3 h-3" />
                                    即将开始
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-500/15 text-slate-400 border border-slate-500/25">
                                    已结束
                                  </span>
                                )}
                                <h3 className="text-sm font-semibold text-primary truncate">
                                  {exam.title}
                                </h3>
                              </div>
                              <div className="flex flex-wrap items-center gap-3 text-xs text-secondary">
                                <span>{exam.questionCount} 道题</span>
                                <span>满分 {exam.totalPoints} 分</span>
                                <span>时长 {exam.durationMinutes} 分钟</span>
                                <span className="font-mono text-muted">
                                  {formatDateTime(exam.startAt)} ~ {formatDateTime(exam.endAt)}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              {(isRunning || isScheduled) && (
                                <div className="text-right">
                                  <div className="text-[10px] text-muted">
                                    {isRunning ? '距离结束' : '距离开考'}
                                  </div>
                                  <div
                                    className={`font-mono text-sm font-bold ${
                                      isRunning && remainingMs < 10 * 60 * 1000
                                        ? 'text-rose-400'
                                        : isRunning
                                          ? 'text-emerald-400'
                                          : 'text-amber-400'
                                    }`}
                                  >
                                    {formatCountdown(remainingMs)}
                                  </div>
                                </div>
                              )}
                              <button
                                type="button"
                                onClick={() => onEnterExam(exam.id)}
                                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                                  isRunning
                                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                                    : 'bg-subtle hover:bg-blue-600/20 text-primary border border-default'
                                }`}
                              >
                                <Trophy className="w-3.5 h-3.5" />
                                <span>{isRunning ? '立即进入考场' : '查看考场'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Recent Broadcast Notices */}
                {notices.length > 0 && (
                  <div className="pt-2 border-t border-default space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-secondary">
                      <Bell className="w-3.5 h-3.5 text-amber-400" />
                      <span>最新广播通知</span>
                    </div>
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {notices.slice(0, 6).map((n) => (
                        <div
                          key={n.id}
                          className="rounded-lg bg-subtle/50 border border-default px-3 py-2 text-xs flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <span className="font-semibold text-primary">{n.title}：</span>
                            <span className="text-secondary">{n.message}</span>
                          </div>
                          <span className="text-[11px] text-muted font-mono shrink-0">
                            {formatDateTime(n.createdAt)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Weak Points Priority Panel (5 cols) */}
          <div className="lg:col-span-5 glass-card rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-primary">薄弱考点优先刷题</h2>
                  <p className="text-xs text-muted">按考试权重与掌握度智能排序</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('bank')}
                className="text-xs text-blue-400 hover:underline"
              >
                全部题目 →
              </button>
            </div>

            {topWeakPoints.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-8 text-center text-xs text-secondary">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mb-2" />
                <div>太棒了！当前没有待补强的薄弱考点。</div>
              </div>
            ) : (
              <div className="space-y-3">
                {topWeakPoints.map((wp) => {
                  const pct = Math.round(wp.masteryRate * 100);
                  return (
                    <div
                      key={wp.id}
                      className="rounded-xl border border-default bg-elevated/50 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-medium text-sm text-primary truncate">{wp.name}</div>
                        <div className="flex items-center gap-0.5 shrink-0" title={`考点权重 ${wp.examWeight}/5`}>
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3 h-3 ${
                                i < wp.examWeight
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-muted/40'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-subtle overflow-hidden">
                          <div
                            className="h-full rounded-full bg-amber-400"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-mono text-muted">
                          {wp.acceptedProblems}/{wp.totalProblems} AC
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {wp.problemIds.slice(0, 4).map((pid) => {
                          const meta = problemMap.get(pid);
                          const isAc = progress?.problems[pid]?.status === 'accepted';
                          return (
                            <button
                              key={pid}
                              type="button"
                              onClick={() => onOpenProblem(pid)}
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] border transition ${
                                isAc
                                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/20'
                                  : 'bg-subtle text-primary border-default hover:border-blue-500/50 hover:text-blue-400'
                              }`}
                            >
                              <span className="font-mono font-semibold">
                                {meta?.code || pid.split('/').pop()}
                              </span>
                              {meta?.title && (
                                <span className="max-w-[110px] truncate opacity-85">
                                  {meta.title}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Recent Submissions Table */}
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-primary">最近做题记录</h2>
              <p className="text-xs text-muted">点击“查看代码”可随时回溯历史提交源码</p>
            </div>
            <span className="text-xs text-muted font-mono">共 {history.length} 条记录</span>
          </div>

          {history.length === 0 ? (
            <div className="py-10 text-center text-sm text-secondary">
              还没有提交记录，去题库挑一道经典题练练手吧！
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-default text-xs text-muted">
                    <th className="py-2.5 px-3 font-medium">题目</th>
                    <th className="py-2.5 px-3 font-medium">语言</th>
                    <th className="py-2.5 px-3 font-medium">状态</th>
                    <th className="py-2.5 px-3 font-medium">得分</th>
                    <th className="py-2.5 px-3 font-medium">耗时 / 内存</th>
                    <th className="py-2.5 px-3 font-medium">提交时间</th>
                    <th className="py-2.5 px-3 font-medium text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-default)]">
                  {history.slice(0, 12).map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-subtle/40 transition-colors"
                    >
                      <td className="py-2.5 px-3">
                        <button
                          type="button"
                          onClick={() => onOpenProblem(item.problemId)}
                          className="inline-flex items-center gap-2 text-left hover:text-blue-400 transition"
                        >
                          <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-subtle text-secondary">
                            {item.code}
                          </span>
                          <span className="font-medium text-primary truncate max-w-[220px]">
                            {item.title}
                          </span>
                        </button>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-xs text-secondary uppercase">
                        {item.language}
                      </td>
                      <td className="py-2.5 px-3">
                        <VerdictBadge verdict={item.verdict} size="xs" />
                      </td>
                      <td className="py-2.5 px-3 font-mono text-xs text-primary">
                        {item.score}/{item.maxScore}
                        <span className="text-muted ml-1">
                          ({item.passed}/{item.total})
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-xs text-secondary">
                        {item.maxTimeMs} ms / {item.maxMemoryKb} KB
                      </td>
                      <td className="py-2.5 px-3 font-mono text-xs text-muted">
                        {formatDateTime(item.timestamp)}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => setInspectingSubmission(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-subtle hover:bg-blue-600/20 text-secondary hover:text-blue-400 border border-default transition"
                        >
                          <Code2 className="w-3.5 h-3.5" />
                          <span>查看代码</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Inspect Code Modal */}
      {inspectingSubmission && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setInspectingSubmission(null)}
        >
          <div
            className="w-full max-w-4xl h-[78vh] rounded-2xl bg-surface border border-strong shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-default flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-subtle text-secondary">
                  {inspectingSubmission.code}
                </span>
                <span className="font-semibold text-sm text-primary truncate">
                  {inspectingSubmission.title}
                </span>
                <VerdictBadge verdict={inspectingSubmission.verdict} size="xs" />
                <span className="font-mono text-xs text-muted">
                  {inspectingSubmission.score}/{inspectingSubmission.maxScore} 分 ·{' '}
                  {inspectingSubmission.maxTimeMs}ms
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const pid = inspectingSubmission.problemId;
                    setInspectingSubmission(null);
                    onOpenProblem(pid);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium transition"
                >
                  打开此题编辑
                </button>
                <button
                  type="button"
                  onClick={() => setInspectingSubmission(null)}
                  className="p-1.5 rounded-lg hover:bg-subtle text-secondary hover:text-primary"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-0">
              <CodeEditor
                value={inspectingSubmission.sourceCode || '// (未保存源代码快照)'}
                language={inspectingSubmission.language}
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
