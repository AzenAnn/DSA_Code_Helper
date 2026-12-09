import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bell,
  BookOpen,
  CheckCircle2,
  Code2,
  Home,
  Info,
  Layers,
  Moon,
  Radio,
  Settings,
  Sun,
  TerminalSquare,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type { CampusExamSummary, CampusNotice, CampusWsMessage } from '@dsa/core';
import type { CampusConnectionState } from '../../types/dsaApi';
import { HomeDashboard } from './HomeDashboard';
import { ProblemBankPage } from './ProblemBankPage';
import { CodingWorkspace } from './CodingWorkspace';
import { ExamArenaPage } from './ExamArenaPage';
import { NotesHubPage } from './NotesHubPage';
import { SettingsPage } from './SettingsPage';

type UserRoute = 'home' | 'bank' | 'workspace' | 'exam' | 'notes' | 'settings';

interface ToastItem {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function UserApp(): JSX.Element {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('dsa_theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [fontSize, setFontSize] = useState<number>(() => {
    const saved = Number(localStorage.getItem('dsa_font_size'));
    return Number.isFinite(saved) && saved >= 12 && saved <= 22 ? saved : 14;
  });

  const [route, setRoute] = useState<UserRoute>('home');
  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);

  const [campusState, setCampusState] = useState<CampusConnectionState | null>(null);
  const [notices, setNotices] = useState<CampusNotice[]>([]);
  const [exams, setExams] = useState<CampusExamSummary[]>([]);
  const [serverTimeOffsetMs, setServerTimeOffsetMs] = useState<number>(0);
  const [bankRefreshKey, setBankRefreshKey] = useState<number>(0);

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Apply theme to document root
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('dsa_theme', theme);
  }, [theme]);

  const handleFontSizeChange = useCallback((size: number) => {
    setFontSize(size);
    localStorage.setItem('dsa_font_size', String(size));
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (
      type: ToastItem['type'],
      title: string,
      message?: string,
      action?: { label: string; onClick: () => void }
    ) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [
        ...prev.slice(-4),
        {
          id,
          type,
          title,
          message,
          actionLabel: action?.label,
          onAction: action?.onClick,
        },
      ]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, action ? 8000 : 4800);
    },
    []
  );

  const refreshCampusData = useCallback(async () => {
    try {
      const st = await window.dsaApi.campusGetState();
      setCampusState(st);
      if (typeof st.serverTimeOffsetMs === 'number') {
        setServerTimeOffsetMs(st.serverTimeOffsetMs);
      }
      if (st.connected) {
        const [examRes, noticeList] = await Promise.all([
          window.dsaApi.campusListExams().catch(() => null),
          window.dsaApi.campusListNotices().catch(() => [] as CampusNotice[]),
        ]);
        if (examRes) {
          setExams(examRes.exams);
          if (examRes.serverTime) {
            setServerTimeOffsetMs(new Date(examRes.serverTime).getTime() - Date.now());
          }
        }
        setNotices(noticeList);
      } else {
        setExams([]);
      }
    } catch {
      // offline fallback
    }
  }, []);

  // Initial load + subscribe to campus state & WebSocket events
  useEffect(() => {
    void refreshCampusData();

    const unsubState = window.dsaApi.onCampusStateChange((st) => {
      setCampusState(st);
      if (typeof st.serverTimeOffsetMs === 'number') {
        setServerTimeOffsetMs(st.serverTimeOffsetMs);
      }
      if (st.connected) {
        void refreshCampusData();
      } else {
        setExams([]);
      }
    });

    const unsubEvent = window.dsaApi.onCampusEvent((msg: CampusWsMessage) => {
      if (msg.type === 'welcome' || msg.type === 'heartbeat') {
        if (msg.serverTime) {
          setServerTimeOffsetMs(new Date(msg.serverTime).getTime() - Date.now());
        }
      } else if (msg.type === 'notice') {
        setNotices((prev) => [msg.notice, ...prev.filter((n) => n.id !== msg.notice.id)]);
        pushToast('info', `考场通知：${msg.notice.title}`, msg.notice.message);
      } else if (msg.type === 'exam:changed') {
        setExams((prev) => {
          const exists = prev.some((e) => e.id === msg.exam.id);
          return exists
            ? prev.map((e) => (e.id === msg.exam.id ? msg.exam : e))
            : [msg.exam, ...prev];
        });
        const statusText =
          msg.exam.status === 'running'
            ? '正在进行中'
            : msg.exam.status === 'scheduled'
              ? '即将开始'
              : '已结束';
        pushToast(
          msg.exam.status === 'running' ? 'success' : 'info',
          `考试动态：${msg.exam.title}`,
          `当前状态：${statusText}`,
          msg.exam.status === 'running'
            ? {
                label: '进入考场',
                onClick: () => {
                  setSelectedExamId(msg.exam.id);
                  setRoute('exam');
                },
              }
            : undefined
        );
      } else if (msg.type === 'exam:deleted') {
        setExams((prev) => prev.filter((e) => e.id !== msg.examId));
      } else if (msg.type === 'bank:updated') {
        pushToast(
          'warning',
          `教师发布了新题库 ${msg.release.version}`,
          msg.release.changelog || `共 ${msg.release.problemCount} 道题`,
          {
            label: '立即同步',
            onClick: () => {
              void window.dsaApi
                .campusSyncBank()
                .then((rep) => {
                  setBankRefreshKey((k) => k + 1);
                  pushToast(
                    'success',
                    '题库同步成功',
                    `已更新至 ${rep.currentVersion}（新增 ${rep.addedProblems.length} 题，更新 ${rep.updatedProblems.length} 题）`
                  );
                })
                .catch((err) => pushToast('error', '同步题库失败', String(err)));
            },
          }
        );
      }
    });

    return () => {
      unsubState();
      unsubEvent();
    };
  }, [refreshCampusData, pushToast]);

  const runningExamCount = useMemo(
    () => exams.filter((e) => e.status === 'running').length,
    [exams]
  );

  const openProblem = useCallback((problemId: string) => {
    setSelectedProblemId(problemId);
    setRoute('workspace');
  }, []);

  const enterExam = useCallback((examId: string) => {
    setSelectedExamId(examId);
    setRoute('exam');
  }, []);

  const isFocusExam = route === 'exam' && Boolean(selectedExamId);

  const navItems: Array<{
    id: Exclude<UserRoute, 'workspace'>;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'home', label: '首页看板', icon: Home },
    { id: 'bank', label: '题库练习', icon: Layers },
    { id: 'exam', label: '校园考试', icon: Radio, badge: runningExamCount },
    { id: 'notes', label: '模板速查', icon: BookOpen },
    { id: 'settings', label: '环境与连接', icon: Settings },
  ];

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-app text-primary select-none">
      {/* Left Navigation Sidebar (hidden during active timed exam focus mode) */}
      {!isFocusExam && (
        <aside className="w-56 shrink-0 border-r border-default bg-surface flex flex-col justify-between">
          <div>
            {/* Brand Header */}
            <div className="h-14 px-4 border-b border-default flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-sm shrink-0">
                <TerminalSquare className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold tracking-tight text-primary truncate">
                  DSA 上机助手
                </div>
                <div className="text-[10px] font-mono text-muted">STUDENT IDE · v3.0</div>
              </div>
            </div>

            {/* Navigation Items */}
            <nav className="p-3 space-y-1">
              {navItems.map(({ id, label, icon: Icon, badge }) => {
                const active =
                  route === id || (route === 'workspace' && id === 'bank');
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      if (id === 'exam') setSelectedExamId(null);
                      setRoute(id);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition ${
                      active
                        ? 'bg-blue-600/15 text-blue-400 border border-blue-500/25'
                        : 'text-secondary hover:bg-subtle hover:text-primary border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{label}</span>
                    </span>
                    {badge !== undefined && badge > 0 && (
                      <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white font-mono text-[10px] font-bold flex items-center justify-center animate-pulse">
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}

              {/* Quick return to active coding workspace */}
              {selectedProblemId && route !== 'workspace' && (
                <button
                  type="button"
                  onClick={() => setRoute('workspace')}
                  className="w-full mt-2 flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/25 text-xs font-medium transition"
                >
                  <Code2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">返回做题工作区</span>
                </button>
              )}
            </nav>
          </div>

          {/* Bottom Status Widget */}
          <div className="p-3 border-t border-default space-y-2">
            {/* Campus LAN Online/Offline Pill */}
            <button
              type="button"
              onClick={() => setRoute('settings')}
              className={`w-full px-3 py-2 rounded-xl border text-left transition flex items-center gap-2 ${
                campusState?.connected
                  ? 'bg-emerald-500/10 border-emerald-500/25 hover:bg-emerald-500/15'
                  : 'bg-subtle/70 border-default hover:border-strong'
              }`}
              title="点击管理校园网考场连接"
            >
              {campusState?.connected ? (
                <Wifi className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-muted shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <div
                  className={`text-[11px] font-semibold truncate ${
                    campusState?.connected ? 'text-emerald-400' : 'text-secondary'
                  }`}
                >
                  {campusState?.connected ? campusState.serverName || '校园网在线' : '离线模式'}
                </div>
                <div className="text-[10px] text-muted truncate">
                  {campusState?.connected
                    ? `${campusState.studentName} · ${campusState.studentNo}`
                    : '点击连接局域网考场'}
                </div>
              </div>
            </button>

            {/* Dark / Light Theme Toggle */}
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              className="w-full px-3 py-2 rounded-xl bg-subtle hover:bg-blue-600/10 border border-default text-xs text-secondary hover:text-primary flex items-center justify-between transition"
            >
              <span className="flex items-center gap-2">
                {theme === 'dark' ? (
                  <Moon className="w-3.5 h-3.5 text-blue-400" />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                )}
                <span>{theme === 'dark' ? '深色模式' : '浅色模式'}</span>
              </span>
              <span className="text-[10px] font-mono text-muted">切换</span>
            </button>
          </div>
        </aside>
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 min-h-0 overflow-hidden select-text">
        {route === 'home' && (
          <HomeDashboard
            theme={theme}
            campusState={campusState}
            exams={exams}
            notices={notices}
            serverTimeOffsetMs={serverTimeOffsetMs}
            bankRefreshKey={bankRefreshKey}
            onOpenProblem={openProblem}
            onEnterExam={enterExam}
            onNavigate={(r) => setRoute(r)}
            onRefreshCampus={refreshCampusData}
          />
        )}

        {route === 'bank' && (
          <ProblemBankPage
            campusState={campusState}
            bankRefreshKey={bankRefreshKey}
            onOpenProblem={openProblem}
            onBankSynced={() => setBankRefreshKey((k) => k + 1)}
            onNotify={(type, title, msg) => pushToast(type, title, msg)}
          />
        )}

        {route === 'workspace' && selectedProblemId && (
          <CodingWorkspace
            problemId={selectedProblemId}
            theme={theme}
            fontSize={fontSize}
            onFontSizeChange={handleFontSizeChange}
            onBack={() => setRoute('bank')}
            onNotify={(type, title, msg) => pushToast(type, title, msg)}
          />
        )}

        {route === 'exam' && (
          <ExamArenaPage
            theme={theme}
            fontSize={fontSize}
            onFontSizeChange={handleFontSizeChange}
            campusState={campusState}
            exams={exams}
            notices={notices}
            serverTimeOffsetMs={serverTimeOffsetMs}
            selectedExamId={selectedExamId}
            onSelectExam={setSelectedExamId}
            onNavigateSettings={() => setRoute('settings')}
            onRefreshCampus={refreshCampusData}
            onNotify={(type, title, msg) => pushToast(type, title, msg)}
          />
        )}

        {route === 'notes' && <NotesHubPage bankRefreshKey={bankRefreshKey} />}

        {route === 'settings' && (
          <SettingsPage
            theme={theme}
            onThemeChange={setTheme}
            fontSize={fontSize}
            onFontSizeChange={handleFontSizeChange}
            campusState={campusState}
            onCampusConnected={(st) => {
              setCampusState(st);
              if (st.connected) void refreshCampusData();
            }}
            onNotify={(type, title, msg) => pushToast(type, title, msg)}
          />
        )}
      </main>

      {/* Live Toast Notification Stack */}
      {toasts.length > 0 && (
        <div className="fixed top-4 right-4 z-[60] flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)] pointer-events-none">
          {toasts.map((t) => {
            const Icon =
              t.type === 'success'
                ? CheckCircle2
                : t.type === 'error'
                  ? AlertCircle
                  : t.type === 'warning'
                    ? Bell
                    : Info;
            const accentCls =
              t.type === 'success'
                ? 'border-emerald-500/40 text-emerald-400'
                : t.type === 'error'
                  ? 'border-rose-500/40 text-rose-400'
                  : t.type === 'warning'
                    ? 'border-amber-500/40 text-amber-400'
                    : 'border-blue-500/40 text-blue-400';

            return (
              <div
                key={t.id}
                className={`pointer-events-auto animate-toast-in rounded-xl bg-surface/95 backdrop-blur-md border shadow-xl p-3.5 flex items-start gap-2.5 ${accentCls}`}
              >
                <Icon className="w-4 h-4 mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-primary">{t.title}</div>
                  {t.message && (
                    <div className="text-[11px] text-secondary mt-0.5 break-words">{t.message}</div>
                  )}
                  {t.actionLabel && t.onAction && (
                    <button
                      type="button"
                      onClick={() => {
                        t.onAction?.();
                        dismissToast(t.id);
                      }}
                      className="mt-2 px-2.5 py-1 rounded-lg bg-accent hover:bg-accent-hover text-white text-[11px] font-semibold transition"
                    >
                      {t.actionLabel}
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(t.id)}
                  className="text-muted hover:text-primary shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
