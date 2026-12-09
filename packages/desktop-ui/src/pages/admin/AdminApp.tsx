import React, { useCallback, useEffect, useRef, useState } from 'react';
import type {
  CampusExamDetail,
  CampusNotice,
  CampusServerStatus,
  CampusStudent,
  CampusWsMessage,
} from '@dsa/core';
import type { AppInfo } from '../../types/dsaApi';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Radio,
  RefreshCw,
  ShieldAlert,
  Target,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { HubControlPage } from './HubControlPage';
import { ExamManagerPage } from './ExamManagerPage';
import { BankManagerPage } from './BankManagerPage';
import { CoveragePage } from './CoveragePage';

type AdminNavKey = 'hub' | 'exams' | 'bank' | 'coverage';

interface ToastItem {
  id: number;
  kind: 'success' | 'error' | 'info';
  msg: string;
}

const NAV_ITEMS: Array<{
  key: AdminNavKey;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    key: 'hub',
    label: '校园网开服与监考台',
    sublabel: 'LAN Hub · 广播 · 在线监控',
    icon: Radio,
  },
  {
    key: 'exams',
    label: '定时考试发布与管理',
    sublabel: '组卷 · 倒计时 · 实时榜单',
    icon: Trophy,
  },
  {
    key: 'bank',
    label: '题库管理与一键更新推送',
    sublabel: '编辑 · 校验 · 打包广播',
    icon: BookOpen,
  },
  {
    key: 'coverage',
    label: '考纲覆盖率与质量门禁',
    sublabel: '29考点 · Verify Gate',
    icon: Target,
  },
];

export function AdminApp(): JSX.Element {
  const [activeNav, setActiveNav] = useState<AdminNavKey>('hub');
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null);
  const [serverStatus, setServerStatus] = useState<CampusServerStatus | null>(null);
  const [students, setStudents] = useState<CampusStudent[]>([]);
  const [exams, setExams] = useState<CampusExamDetail[]>([]);
  const [notices, setNotices] = useState<CampusNotice[]>([]);

  // Live ticks for child pages
  const [examLiveTick, setExamLiveTick] = useState(0);
  const [bankReleaseTick, setBankReleaseTick] = useState(0);

  // Cross-page jump target (CoveragePage -> BankManagerPage)
  const [jumpProblemId, setJumpProblemId] = useState<string | null>(null);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastIdRef = useRef(1);
  const [copiedSidebarUrl, setCopiedSidebarUrl] = useState(false);
  const [refreshingGlobal, setRefreshingGlobal] = useState(false);

  const notify = useCallback((kind: 'success' | 'error' | 'info', msg: string) => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev.slice(-3), { id, kind, msg }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const refreshStudents = useCallback(async () => {
    try {
      const list = await window.dsaApi.adminListStudents();
      setStudents(list);
    } catch {
      // Server may be stopped
    }
  }, []);

  const refreshExams = useCallback(async () => {
    try {
      const list = await window.dsaApi.adminListExams();
      setExams(list);
    } catch {
      // Server may be stopped
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setRefreshingGlobal(true);
    try {
      const [info, status] = await Promise.all([
        window.dsaApi.getAppInfo().catch(() => null),
        window.dsaApi.adminGetServerStatus().catch(() => null),
      ]);
      if (info) setAppInfo(info);
      if (status) setServerStatus(status);

      const [studs, exs, nots] = await Promise.all([
        window.dsaApi.adminListStudents().catch(() => [] as CampusStudent[]),
        window.dsaApi.adminListExams().catch(() => [] as CampusExamDetail[]),
        window.dsaApi.adminListNotices().catch(() => [] as CampusNotice[]),
      ]);
      setStudents(studs);
      setExams(exs);
      setNotices(nots);
    } finally {
      setRefreshingGlobal(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  // Subscribe to real-time Campus Server events
  useEffect(() => {
    const unsubscribe = window.dsaApi.onAdminServerEvent((msg: CampusWsMessage) => {
      switch (msg.type) {
        case 'stats:updated':
          setServerStatus(msg.status);
          void refreshStudents();
          break;
        case 'notice':
          setNotices((prev) => {
            if (prev.some((n) => n.id === msg.notice.id)) return prev;
            return [msg.notice, ...prev].slice(0, 50);
          });
          break;
        case 'exam:changed':
          void refreshExams();
          setExamLiveTick((t) => t + 1);
          break;
        case 'exam:deleted':
          setExams((prev) => prev.filter((e) => e.id !== msg.examId));
          setExamLiveTick((t) => t + 1);
          break;
        case 'judge:update':
        case 'leaderboard:updated':
          setExamLiveTick((t) => t + 1);
          break;
        case 'bank:updated':
          setBankReleaseTick((t) => t + 1);
          window.dsaApi
            .adminGetServerStatus()
            .then(setServerStatus)
            .catch(() => {});
          break;
        default:
          break;
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [refreshStudents, refreshExams]);

  // Light periodic heartbeat sync while server is running
  useEffect(() => {
    if (!serverStatus?.running) return;
    const timer = window.setInterval(() => {
      window.dsaApi
        .adminGetServerStatus()
        .then(setServerStatus)
        .catch(() => {});
      void refreshStudents();
    }, 15000);
    return () => window.clearInterval(timer);
  }, [serverStatus?.running, refreshStudents]);

  const primaryLanUrl =
    serverStatus?.urls && serverStatus.urls.length > 0
      ? serverStatus.urls[0]
      : serverStatus
      ? `http://127.0.0.1:${serverStatus.port}`
      : '';

  const handleCopySidebarUrl = async () => {
    if (!primaryLanUrl) return;
    try {
      await navigator.clipboard.writeText(primaryLanUrl);
      setCopiedSidebarUrl(true);
      notify('success', `已复制局域网地址：${primaryLanUrl}`);
      window.setTimeout(() => setCopiedSidebarUrl(false), 1800);
    } catch {
      notify('error', '复制地址失败');
    }
  };

  const handleJumpToProblem = useCallback((problemId: string) => {
    setJumpProblemId(problemId);
    setActiveNav('bank');
  }, []);

  const currentNavMeta = NAV_ITEMS.find((n) => n.key === activeNav) ?? NAV_ITEMS[0];
  const runningExamCount = exams.filter((e) => e.status === 'running').length;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 antialiased selection:bg-amber-500/30 selection:text-amber-100">
      {/* Left Admin Sidebar */}
      <aside className="flex w-72 shrink-0 flex-col border-r border-slate-800/90 bg-slate-900/95">
        {/* Brand + Restricted Admin Badge */}
        <div className="border-b border-slate-800 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/40 bg-gradient-to-br from-amber-500/25 to-rose-600/25 text-amber-400 shadow-inner">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-extrabold tracking-tight text-slate-100">
                DSA Code Helper
              </div>
              <div className="text-[11px] font-medium text-amber-400/90">
                Admin Console · 教师管理端
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-center gap-1.5 rounded-lg border border-rose-500/45 bg-gradient-to-r from-rose-950/90 via-red-950/80 to-amber-950/80 px-2.5 py-1.5 text-[11px] font-bold tracking-wide text-rose-200 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
            <span>管理员专用版 · 严禁外传</span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveNav(item.key)}
                className={`group flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                  active
                    ? 'border-amber-500/45 bg-gradient-to-r from-amber-500/15 to-rose-500/10 text-amber-100 shadow-sm'
                    : 'border-transparent text-slate-400 hover:border-slate-800 hover:bg-slate-800/50 hover:text-slate-100'
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                    active
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800/80 text-slate-400 group-hover:text-amber-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-xs font-bold">{item.label}</span>
                    {item.key === 'exams' && runningExamCount > 0 && (
                      <span className="shrink-0 rounded-full bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                        {runningExamCount}
                      </span>
                    )}
                  </div>
                  <div className="truncate text-[10px] text-slate-500">{item.sublabel}</div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Bottom Sidebar Quick Status Pill */}
        <div className="border-t border-slate-800 p-3">
          <div
            className={`rounded-xl border p-3 transition ${
              serverStatus?.running
                ? 'border-emerald-500/35 bg-emerald-950/20'
                : 'border-slate-800 bg-slate-950/80'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    serverStatus?.running
                      ? 'animate-pulse bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]'
                      : 'bg-slate-600'
                  }`}
                />
                <span
                  className={`text-xs font-bold ${
                    serverStatus?.running ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  {serverStatus?.running ? '校园网服务运行中' : '校园网服务已停止'}
                </span>
              </div>

              <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-300">
                <Users className="h-3 w-3" />
                {serverStatus?.onlineStudents ?? 0}
              </span>
            </div>

            {serverStatus?.running && primaryLanUrl ? (
              <button
                type="button"
                onClick={() => void handleCopySidebarUrl()}
                title="点击复制局域网接入地址"
                className="mt-2 flex w-full items-center justify-between gap-1.5 rounded-lg border border-slate-800 bg-slate-950/90 px-2.5 py-1.5 font-mono text-[11px] text-amber-200 transition hover:border-amber-500/50"
              >
                <span className="truncate">{primaryLanUrl}</span>
                {copiedSidebarUrl ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                )}
              </button>
            ) : (
              <p className="mt-1.5 text-[11px] text-slate-500">
                前往「校园网开服与监考台」一键启动
              </p>
            )}
          </div>

          {appInfo && (
            <div className="mt-2 flex items-center justify-between px-1 font-mono text-[10px] text-slate-600">
              <span>v{appInfo.version}</span>
              <span>{appInfo.platform}</span>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900/70 px-6 backdrop-blur">
          <div className="flex items-center gap-3">
            <h1 className="text-sm font-bold text-slate-100">{currentNavMeta.label}</h1>
            <span className="hidden text-xs text-slate-500 sm:inline">·</span>
            <span className="hidden text-xs text-slate-400 sm:inline">
              {currentNavMeta.sublabel}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {serverStatus?.bankVersion && (
              <span className="hidden rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1 font-mono text-[11px] text-slate-300 md:inline-flex">
                题库版本: <strong className="ml-1 text-amber-300">v{serverStatus.bankVersion}</strong>
              </span>
            )}

            <button
              type="button"
              disabled={refreshingGlobal}
              onClick={() => void refreshAll()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-amber-500/50 hover:text-amber-300 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshingGlobal ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">同步状态</span>
            </button>

            <span className="hidden items-center gap-1 rounded-full border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-300 lg:inline-flex">
              <ShieldAlert className="h-3.5 w-3.5" />
              管理员专用版 · 严禁外传
            </span>
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main className="flex-1 overflow-y-auto bg-slate-950 p-6">
          <div className="mx-auto max-w-7xl">
            {activeNav === 'hub' && (
              <HubControlPage
                serverStatus={serverStatus}
                students={students}
                exams={exams}
                notices={notices}
                onStatusChange={setServerStatus}
                onRefreshAll={refreshAll}
                onNoticeCreated={(n) =>
                  setNotices((prev) =>
                    prev.some((x) => x.id === n.id) ? prev : [n, ...prev].slice(0, 50)
                  )
                }
                notify={notify}
              />
            )}

            {activeNav === 'exams' && (
              <ExamManagerPage
                serverStatus={serverStatus}
                exams={exams}
                onExamsUpdated={refreshExams}
                liveTick={examLiveTick}
                notify={notify}
              />
            )}

            {activeNav === 'bank' && (
              <BankManagerPage
                appInfo={appInfo}
                serverStatus={serverStatus}
                bankReleaseTick={bankReleaseTick}
                initialProblemId={jumpProblemId}
                onClearInitialProblem={() => setJumpProblemId(null)}
                notify={notify}
              />
            )}

            {activeNav === 'coverage' && (
              <CoveragePage notify={notify} onJumpToProblem={handleJumpToProblem} />
            )}
          </div>
        </main>
      </div>

      {/* Global Toast Stack */}
      {toasts.length > 0 && (
        <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex max-w-md flex-col gap-2">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs shadow-xl backdrop-blur ${
                toast.kind === 'success'
                  ? 'border-emerald-500/40 bg-slate-900/95 text-emerald-200'
                  : toast.kind === 'error'
                  ? 'border-rose-500/45 bg-slate-900/95 text-rose-200'
                  : 'border-amber-500/40 bg-slate-900/95 text-amber-100'
              }`}
            >
              {toast.kind === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              ) : toast.kind === 'error' ? (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              ) : (
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              )}
              <span className="flex-1 break-all leading-relaxed">{toast.msg}</span>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                className="rounded p-0.5 text-slate-400 hover:text-slate-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
