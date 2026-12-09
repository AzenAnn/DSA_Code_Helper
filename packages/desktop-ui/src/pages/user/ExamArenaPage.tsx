import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  Copy,
  Cpu,
  History,
  KeyRound,
  Lock,
  LogOut,
  Minus,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldAlert,
  Terminal,
  Trophy,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type {
  CampusExamPaper,
  CampusExamQuestionPaper,
  CampusExamSubmission,
  CampusExamSummary,
  CampusLeaderboardRow,
  CampusNotice,
  CampusWsMessage,
  CustomRunResult,
  LanguageId,
} from '@dsa/core';
import type { CampusConnectionState } from '../../types/dsaApi';
import { CodeEditor } from '../../components/CodeEditor';
import { MarkdownView } from '../../components/MarkdownView';
import { DifficultyBadge, VerdictBadge } from '../../components/VerdictBadge';

interface ExamArenaPageProps {
  theme: 'dark' | 'light';
  fontSize: number;
  onFontSizeChange: (size: number) => void;
  campusState: CampusConnectionState | null;
  exams: CampusExamSummary[];
  notices: CampusNotice[];
  serverTimeOffsetMs: number;
  selectedExamId: string | null;
  onSelectExam: (examId: string | null) => void;
  onNavigateSettings: () => void;
  onRefreshCampus: () => Promise<void>;
  onNotify: (type: 'info' | 'success' | 'warning' | 'error', title: string, message?: string) => void;
}

const LANG_LABEL: Record<LanguageId, string> = {
  cpp: 'C++17',
  c: 'C11',
  py: 'Python 3',
};

function formatCountdown(ms: number): string {
  if (ms <= 0) return '00:00:00';
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

function draftKey(examId: string, problemId: string, lang: LanguageId): string {
  return `dsa_exam_draft:${examId}:${problemId}:${lang}`;
}

export const ExamArenaPage: React.FC<ExamArenaPageProps> = ({
  theme,
  fontSize,
  onFontSizeChange,
  campusState,
  exams,
  notices,
  serverTimeOffsetMs,
  selectedExamId,
  onSelectExam,
  onNavigateSettings,
  onRefreshCampus,
  onNotify,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [localOffsetMs, setLocalOffsetMs] = useState(serverTimeOffsetMs);

  useEffect(() => {
    setLocalOffsetMs(serverTimeOffsetMs);
  }, [serverTimeOffsetMs]);

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const serverNow = nowMs + localOffsetMs;

  // Exam paper & passcode gate
  const [paper, setPaper] = useState<CampusExamPaper | null>(null);
  const [loadingPaper, setLoadingPaper] = useState(false);
  const [passcodeRequired, setPasscodeRequired] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState('');

  // Active question & editor
  const [activeProblemId, setActiveProblemId] = useState<string>('');
  const [language, setLanguage] = useState<LanguageId>('cpp');
  const [code, setCode] = useState<string>('');
  const [leftTab, setLeftTab] = useState<'statement' | 'submissions'>('statement');

  // Submissions & live judging
  const [mySubmissions, setMySubmissions] = useState<CampusExamSubmission[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [activeSubmissionId, setActiveSubmissionId] = useState<string | null>(null);

  // Local custom run in exam
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [drawerHeight, setDrawerHeight] = useState(250);
  const [bottomTab, setBottomTab] = useState<'custom' | 'judge'>('judge');
  const [customStdin, setCustomStdin] = useState('');
  const [customRunning, setCustomRunning] = useState(false);
  const [customResult, setCustomResult] = useState<CustomRunResult | null>(null);

  // Split pane
  const splitRef = useRef<HTMLDivElement>(null);
  const [leftRatio, setLeftRatio] = useState(44);

  // Leaderboard modal
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [leaderboardRows, setLeaderboardRows] = useState<CampusLeaderboardRow[]>([]);
  const [loadingBoard, setLoadingBoard] = useState(false);

  // Dismissed notice banner ID
  const [dismissedNoticeId, setDismissedNoticeId] = useState<string | null>(null);
  const [inspectSub, setInspectSub] = useState<CampusExamSubmission | null>(null);

  const selectedExamSummary = useMemo(
    () => exams.find((e) => e.id === selectedExamId) || null,
    [exams, selectedExamId]
  );

  const loadPaper = useCallback(
    async (examId: string, passcode?: string) => {
      setLoadingPaper(true);
      setPasscodeError('');
      try {
        const [p, subs] = await Promise.all([
          window.dsaApi.campusGetExamPaper(examId, passcode),
          window.dsaApi.campusGetMySubmissions(examId).catch(() => [] as CampusExamSubmission[]),
        ]);
        setPaper(p);
        setPasscodeRequired(false);
        setMySubmissions(subs);
        if (p.serverTime) {
          setLocalOffsetMs(new Date(p.serverTime).getTime() - Date.now());
        }
        if (p.questions.length > 0) {
          const first = p.questions[0];
          setActiveProblemId(first.problemId);
          const allowed = first.languages.filter((l) =>
            p.exam.allowedLanguages.includes(l)
          );
          const initLang = allowed[0] || first.languages[0] || 'cpp';
          setLanguage(initLang);
          const savedDraft = localStorage.getItem(draftKey(examId, first.problemId, initLang));
          setCode(savedDraft !== null ? savedDraft : first.templates[initLang] || '');
          setCustomStdin(first.samples[0]?.input || '');
        }
      } catch (err) {
        const msg = String(err);
        if (passcode !== undefined) {
          setPasscodeError(msg.includes('passcode') || msg.includes('口令') ? '考场口令不正确，请重试' : msg);
        } else {
          setPasscodeRequired(true);
        }
      } finally {
        setLoadingPaper(false);
      }
    },
    []
  );

  // Trigger paper load when selectedExamId changes
  useEffect(() => {
    setPaper(null);
    setMySubmissions([]);
    setCustomResult(null);
    setActiveSubmissionId(null);
    setPasscodeInput('');
    setPasscodeError('');

    if (!selectedExamId) {
      setPasscodeRequired(false);
      return;
    }
    if (selectedExamSummary?.hasPasscode) {
      setPasscodeRequired(true);
    } else {
      setPasscodeRequired(false);
      void loadPaper(selectedExamId);
    }
  }, [selectedExamId, selectedExamSummary?.hasPasscode, loadPaper]);

  const loadLeaderboard = useCallback(async () => {
    if (!selectedExamId) return;
    setLoadingBoard(true);
    try {
      const rows = await window.dsaApi.campusGetLeaderboard(selectedExamId);
      setLeaderboardRows(rows);
    } catch (err) {
      onNotify('error', '获取榜单失败', String(err));
    } finally {
      setLoadingBoard(false);
    }
  }, [selectedExamId, onNotify]);

  // Real-time WebSocket judge:update & leaderboard:updated
  useEffect(() => {
    if (!selectedExamId) return;
    const unsub = window.dsaApi.onCampusEvent((msg: CampusWsMessage) => {
      if (msg.type === 'judge:update' && msg.submission.examId === selectedExamId) {
        setMySubmissions((prev) => {
          const idx = prev.findIndex((s) => s.id === msg.submission.id);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = msg.submission;
            return next;
          }
          return [msg.submission, ...prev];
        });
      } else if (msg.type === 'leaderboard:updated' && msg.examId === selectedExamId) {
        if (leaderboardOpen) {
          void loadLeaderboard();
        }
      } else if (msg.type === 'exam:changed' && msg.exam.id === selectedExamId) {
        setPaper((prev) => (prev ? { ...prev, exam: msg.exam } : prev));
      }
    });
    return unsub;
  }, [selectedExamId, leaderboardOpen, loadLeaderboard]);

  const currentQuestion: CampusExamQuestionPaper | null = useMemo(() => {
    if (!paper) return null;
    return paper.questions.find((q) => q.problemId === activeProblemId) || paper.questions[0] || null;
  }, [paper, activeProblemId]);

  const allowedLangs: LanguageId[] = useMemo(() => {
    if (!paper || !currentQuestion) return ['cpp'];
    const intersected = currentQuestion.languages.filter((l) =>
      paper.exam.allowedLanguages.includes(l)
    );
    return intersected.length > 0 ? intersected : currentQuestion.languages;
  }, [paper, currentQuestion]);

  const switchQuestion = (q: CampusExamQuestionPaper) => {
    if (!paper || q.problemId === activeProblemId) return;
    // Save current draft
    if (currentQuestion) {
      localStorage.setItem(draftKey(paper.exam.id, currentQuestion.problemId, language), code);
    }
    setActiveProblemId(q.problemId);
    const langs = q.languages.filter((l) => paper.exam.allowedLanguages.includes(l));
    const nextLang = langs.includes(language) ? language : langs[0] || q.languages[0] || 'cpp';
    setLanguage(nextLang);
    const saved = localStorage.getItem(draftKey(paper.exam.id, q.problemId, nextLang));
    setCode(saved !== null ? saved : q.templates[nextLang] || '');
    setCustomStdin(q.samples[0]?.input || '');
    setCustomResult(null);
    setActiveSubmissionId(null);
  };

  const switchLanguage = (nextLang: LanguageId) => {
    if (!paper || !currentQuestion || nextLang === language) return;
    localStorage.setItem(draftKey(paper.exam.id, currentQuestion.problemId, language), code);
    setLanguage(nextLang);
    const saved = localStorage.getItem(draftKey(paper.exam.id, currentQuestion.problemId, nextLang));
    setCode(saved !== null ? saved : currentQuestion.templates[nextLang] || '');
  };

  const handleCodeChange = (nextVal: string) => {
    setCode(nextVal);
    if (paper && currentQuestion) {
      localStorage.setItem(draftKey(paper.exam.id, currentQuestion.problemId, language), nextVal);
    }
  };

  const handleResetExamTemplate = () => {
    if (!paper || !currentQuestion) return;
    const tpl = currentQuestion.templates[language] || '';
    setCode(tpl);
    localStorage.setItem(draftKey(paper.exam.id, currentQuestion.problemId, language), tpl);
    onNotify('info', '已恢复本题初始模板');
  };

  const handleLocalRun = useCallback(async () => {
    if (!currentQuestion || customRunning) return;
    setDrawerOpen(true);
    setBottomTab('custom');
    setCustomRunning(true);
    try {
      const res = await window.dsaApi.customRun({
        problemId: currentQuestion.problemId,
        language,
        code,
        stdin: customStdin,
      });
      setCustomResult(res);
    } catch (err) {
      onNotify('error', '本地自测失败', String(err));
    } finally {
      setCustomRunning(false);
    }
  }, [currentQuestion, customRunning, language, code, customStdin, onNotify]);

  const handleSubmitExam = useCallback(async () => {
    if (!paper || !currentQuestion || submitting) return;
    if (paper.exam.status === 'ended') {
      onNotify('warning', '考试已结束', '无法继续提交代码。');
      return;
    }
    setSubmitting(true);
    setDrawerOpen(true);
    setBottomTab('judge');
    try {
      const sub = await window.dsaApi.campusSubmitExam({
        examId: paper.exam.id,
        problemId: currentQuestion.problemId,
        language,
        sourceCode: code,
      });
      setActiveSubmissionId(sub.id);
      setMySubmissions((prev) => {
        const exists = prev.some((s) => s.id === sub.id);
        return exists ? prev.map((s) => (s.id === sub.id ? sub : s)) : [sub, ...prev];
      });
      onNotify('info', '已提交到考场服务器', '正在等待考场判题机实时评分…');
    } catch (err) {
      onNotify('error', '提交失败', String(err));
    } finally {
      setSubmitting(false);
    }
  }, [paper, currentQuestion, submitting, language, code, onNotify]);

  // Best score per question
  const bestScoreByProblem = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of mySubmissions) {
      const cur = map.get(s.problemId) ?? 0;
      if (s.score > cur) map.set(s.problemId, s.score);
    }
    return map;
  }, [mySubmissions]);

  const currentQuestionSubmissions = useMemo(() => {
    if (!currentQuestion) return [];
    return mySubmissions
      .filter((s) => s.problemId === currentQuestion.problemId)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }, [mySubmissions, currentQuestion]);

  const focusedSubmission = useMemo(() => {
    if (activeSubmissionId) {
      const found = mySubmissions.find((s) => s.id === activeSubmissionId);
      if (found) return found;
    }
    return currentQuestionSubmissions[0] || null;
  }, [activeSubmissionId, mySubmissions, currentQuestionSubmissions]);

  const latestBannerNotice = useMemo(() => {
    if (!selectedExamId) return null;
    const match = notices.find(
      (n) =>
        n.id !== dismissedNoticeId &&
        (!n.examId || n.examId === selectedExamId) &&
        (n.type === 'broadcast' || n.type === 'exam_extended' || n.type === 'exam_ended')
    );
    return match || null;
  }, [notices, selectedExamId, dismissedNoticeId]);

  const startHorizontalDrag = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startRatio = leftRatio;
    const rect = splitRef.current?.getBoundingClientRect();
    if (!rect) return;
    const onMove = (ev: MouseEvent) => {
      const deltaPct = ((ev.clientX - startX) / rect.width) * 100;
      setLeftRatio(Math.min(65, Math.max(28, startRatio + deltaPct)));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const startVerticalDrag = (e: React.MouseEvent) => {
    e.preventDefault();
    const startY = e.clientY;
    const startH = drawerHeight;
    const onMove = (ev: MouseEvent) => {
      setDrawerHeight(Math.min(500, Math.max(150, startH + (startY - ev.clientY))));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  // =========================================================================
  // VIEW 1: Exam Lobby (when no exam selected)
  // =========================================================================
  if (!selectedExamId) {
    return (
      <div className="h-full overflow-y-auto px-6 py-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-primary">校园局域网考场</h1>
              <p className="text-xs text-secondary mt-1">
                专注定时机试环境 · 实时 IOI 按测试点判分 · 服务器时间统一倒计时
              </p>
            </div>
            <div className="flex items-center gap-2">
              {campusState?.connected ? (
                <button
                  type="button"
                  onClick={() => void onRefreshCampus()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-subtle hover:bg-blue-600/15 text-primary border border-default text-xs font-medium transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>刷新考场列表</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onNavigateSettings}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition"
                >
                  <Wifi className="w-3.5 h-3.5" />
                  <span>连接校园网服务器</span>
                </button>
              )}
            </div>
          </div>

          {!campusState?.connected ? (
            <div className="glass-card rounded-2xl p-10 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-subtle mx-auto flex items-center justify-center text-muted">
                <WifiOff className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-primary">尚未连接校园网考场服务器</h2>
                <p className="text-xs text-secondary mt-1 max-w-md mx-auto">
                  请先前往「环境与连接」扫描局域网教师机或输入考场 IP 地址并完成学号签到，即可在此查看和进入所有考试。
                </p>
              </div>
              <button
                type="button"
                onClick={onNavigateSettings}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition"
              >
                <Wifi className="w-4 h-4" />
                <span>前往连接校园网考场</span>
              </button>
            </div>
          ) : exams.length === 0 ? (
            <div className="glass-card rounded-2xl p-10 text-center space-y-2">
              <Trophy className="w-10 h-10 text-muted mx-auto" />
              <div className="text-sm font-medium text-primary">当前暂无已发布的考试</div>
              <p className="text-xs text-secondary">
                已连接到「{campusState.serverName}」，教师发布考试后将自动推送通知。
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {exams.map((exam) => {
                const isRunning = exam.status === 'running';
                const isScheduled = exam.status === 'scheduled';
                const targetMs = isRunning
                  ? new Date(exam.endAt).getTime() - serverNow
                  : isScheduled
                    ? new Date(exam.startAt).getTime() - serverNow
                    : 0;
                return (
                  <div
                    key={exam.id}
                    className={`glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isRunning ? 'border-emerald-500/40' : ''
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        {isRunning ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                            进行中
                          </span>
                        ) : isScheduled ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                            <Clock className="w-3 h-3" />
                            即将开始
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-500/15 text-slate-400 border border-slate-500/25">
                            已结束
                          </span>
                        )}
                        <h2 className="text-base font-bold text-primary">{exam.title}</h2>
                        {exam.hasPasscode && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-subtle text-amber-400 border border-default">
                            <Lock className="w-3 h-3" />
                            需口令
                          </span>
                        )}
                      </div>
                      {exam.description && (
                        <p className="text-xs text-secondary">{exam.description}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted font-mono">
                        <span>题目：{exam.questionCount} 道</span>
                        <span>总分：{exam.totalPoints} 分</span>
                        <span>时长：{exam.durationMinutes} 分钟</span>
                        <span>语言：{exam.allowedLanguages.join(' / ').toUpperCase()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      {(isRunning || isScheduled) && (
                        <div className="text-right">
                          <div className="text-[11px] text-muted">
                            {isRunning ? '剩余时间' : '距开考'}
                          </div>
                          <div
                            className={`font-mono text-lg font-bold ${
                              isRunning && targetMs < 10 * 60 * 1000
                                ? 'text-rose-400'
                                : isRunning
                                  ? 'text-emerald-400'
                                  : 'text-amber-400'
                            }`}
                          >
                            {formatCountdown(targetMs)}
                          </div>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => onSelectExam(exam.id)}
                        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition ${
                          isRunning
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                            : 'bg-subtle hover:bg-blue-600/20 text-primary border border-default'
                        }`}
                      >
                        <Trophy className="w-4 h-4" />
                        <span>{isRunning ? '进入考场' : '查看试卷'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: Passcode Gate
  // =========================================================================
  if (passcodeRequired && !paper) {
    return (
      <div className="h-full flex items-center justify-center p-6 bg-app">
        <div className="w-full max-w-md glass-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-primary">
                {selectedExamSummary?.title || '考场准入验证'}
              </h2>
              <p className="text-xs text-muted mt-0.5">本场考试需要教师提供的考场口令方可进入</p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void loadPaper(selectedExamId, passcodeInput.trim());
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-medium text-secondary mb-1.5">考场口令</label>
              <input
                type="password"
                autoFocus
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="请输入考场准入口令"
                className="w-full px-3.5 py-2.5 rounded-xl bg-subtle border border-default text-sm font-mono text-primary focus:outline-none focus:border-blue-500"
              />
            </div>

            {passcodeError && (
              <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-xs text-rose-400">
                {passcodeError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => onSelectExam(null)}
                className="px-4 py-2 rounded-xl bg-subtle text-secondary hover:text-primary text-xs font-medium"
              >
                返回考场列表
              </button>
              <button
                type="submit"
                disabled={loadingPaper || !passcodeInput.trim()}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-50"
              >
                {loadingPaper ? '验证中…' : '验证并进入考场'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Loading paper
  if (loadingPaper || !paper || !currentQuestion) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-3 text-secondary text-sm bg-app">
        <div className="w-7 h-7 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
        <span>正在同步考场试卷与服务器时钟…</span>
        <button
          type="button"
          onClick={() => onSelectExam(null)}
          className="mt-2 px-3 py-1.5 rounded-lg bg-subtle text-xs text-secondary hover:text-primary"
        >
          返回
        </button>
      </div>
    );
  }

  // =========================================================================
  // VIEW 3: Full-Focus Active Exam Arena
  // =========================================================================
  const endMs = new Date(paper.exam.endAt).getTime();
  const remainingMs = endMs - serverNow;
  const isUrgent = paper.exam.status === 'running' && remainingMs > 0 && remainingMs < 10 * 60 * 1000;
  const isEnded = paper.exam.status === 'ended' || remainingMs <= 0;

  return (
    <div className="h-full flex flex-col min-h-0 bg-app">
      {/* Top Exam Banner */}
      <header className="h-13 shrink-0 px-4 py-2 border-b border-default bg-surface flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-400 border border-rose-500/30 text-xs font-semibold shrink-0">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>考场模式</span>
          </div>
          <h1 className="text-sm font-bold text-primary truncate">{paper.exam.title}</h1>
          {campusState?.studentName && (
            <span className="hidden lg:inline text-xs text-muted font-mono shrink-0">
              考生：{campusState.studentName} ({campusState.studentNo})
            </span>
          )}
        </div>

        {/* Center Server-Synced Countdown */}
        <div
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border font-mono text-sm font-bold shrink-0 ${
            isEnded
              ? 'bg-slate-500/15 border-slate-500/30 text-slate-400'
              : isUrgent
                ? 'bg-rose-500/20 border-rose-500/50 text-rose-400 animate-pulse'
                : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>{isEnded ? '考试已结束' : `剩余 ${formatCountdown(remainingMs)}`}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setLeaderboardOpen(true);
              void loadLeaderboard();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/30 text-xs font-semibold transition"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>查看实时榜单</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectExam(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-subtle hover:bg-rose-500/15 text-secondary hover:text-rose-400 border border-default text-xs font-medium transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>退出考场</span>
          </button>
        </div>
      </header>

      {/* Live Broadcast Announcement Banner */}
      {latestBannerNotice && (
        <div className="shrink-0 px-4 py-2 bg-amber-500/15 border-b border-amber-500/30 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-amber-300 min-w-0">
            <Bell className="w-3.5 h-3.5 shrink-0" />
            <span className="font-semibold shrink-0">{latestBannerNotice.title}：</span>
            <span className="truncate">{latestBannerNotice.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setDismissedNoticeId(latestBannerNotice.id)}
            className="text-amber-300 hover:text-white shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Question Switcher Bar */}
      <div className="shrink-0 px-4 py-2 border-b border-default bg-elevated/60 flex items-center justify-between gap-3 overflow-x-auto">
        <div className="flex items-center gap-2">
          {paper.questions.map((q, idx) => {
            const active = q.problemId === currentQuestion.problemId;
            const best = bestScoreByProblem.get(q.problemId) ?? 0;
            const full = best >= q.weight && q.weight > 0;
            const partial = best > 0 && !full;
            return (
              <button
                key={q.problemId}
                type="button"
                onClick={() => switchQuestion(q)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition shrink-0 ${
                  active
                    ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                    : 'bg-surface hover:bg-subtle text-primary border-default'
                }`}
              >
                <span className="font-mono">T{idx + 1}</span>
                <span className="max-w-[120px] truncate font-normal opacity-90">{q.title}</span>
                <span
                  className={`px-1.5 py-0.5 rounded font-mono text-[11px] ${
                    active
                      ? 'bg-white/20 text-white'
                      : full
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : partial
                          ? 'bg-amber-500/15 text-amber-400'
                          : 'bg-subtle text-muted'
                  }`}
                >
                  {best}/{q.weight}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <select
            value={language}
            onChange={(e) => switchLanguage(e.target.value as LanguageId)}
            className="px-2.5 py-1 rounded-lg bg-surface border border-default text-xs font-mono text-primary focus:outline-none focus:border-blue-500"
          >
            {allowedLangs.map((lang) => (
              <option key={lang} value={lang}>
                {LANG_LABEL[lang] || lang}
              </option>
            ))}
          </select>

          <div className="inline-flex items-center rounded-lg border border-default bg-surface overflow-hidden">
            <button
              type="button"
              onClick={() => onFontSizeChange(Math.max(12, fontSize - 1))}
              className="px-2 py-1 hover:bg-subtle text-secondary"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="px-1.5 text-[11px] font-mono text-secondary">{fontSize}</span>
            <button
              type="button"
              onClick={() => onFontSizeChange(Math.min(22, fontSize + 1))}
              className="px-2 py-1 hover:bg-subtle text-secondary"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleResetExamTemplate}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface hover:bg-subtle border border-default text-xs text-secondary hover:text-primary"
            title="恢复初始模板"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Split Pane */}
      <div ref={splitRef} className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left: Exam Problem Statement + My Submissions (NO notes/editorials) */}
        <div
          style={{ width: `${leftRatio}%` }}
          className="h-full flex flex-col min-w-0 bg-surface border-r border-default"
        >
          <div className="h-10 shrink-0 px-3 border-b border-default flex items-center gap-1">
            <button
              type="button"
              onClick={() => setLeftTab('statement')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                leftTab === 'statement'
                  ? 'bg-blue-600/15 text-blue-400'
                  : 'text-secondary hover:text-primary hover:bg-subtle'
              }`}
            >
              题目描述
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('submissions')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                leftTab === 'submissions'
                  ? 'bg-blue-600/15 text-blue-400'
                  : 'text-secondary hover:text-primary hover:bg-subtle'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>本题提交 ({currentQuestionSubmissions.length})</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            {leftTab === 'statement' ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-500/15 text-blue-400">
                    {currentQuestion.code}
                  </span>
                  <h2 className="text-base font-bold text-primary">{currentQuestion.title}</h2>
                  <DifficultyBadge difficulty={currentQuestion.difficulty} size="xs" />
                  <span className="px-2 py-0.5 rounded text-xs font-mono bg-amber-500/15 text-amber-400">
                    满分 {currentQuestion.weight} 分
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-subtle border border-default text-secondary font-mono">
                    <Clock className="w-3.5 h-3.5 text-blue-400" />
                    {currentQuestion.limits.time_ms} ms
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-subtle border border-default text-secondary font-mono">
                    <Cpu className="w-3.5 h-3.5 text-violet-400" />
                    {currentQuestion.limits.memory_mb} MB
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-subtle border border-default text-secondary">
                    {currentQuestion.judgeMode === 'function' ? '函数题' : '标准IO'}
                  </span>
                </div>

                <MarkdownView content={currentQuestion.readmeContent} />

                {currentQuestion.samples.length > 0 && (
                  <div className="pt-4 border-t border-default space-y-3">
                    <h3 className="text-sm font-semibold text-primary">考题样例</h3>
                    {currentQuestion.samples.map((s, idx) => (
                      <div
                        key={s.id}
                        className="rounded-xl border border-default bg-elevated/60 overflow-hidden"
                      >
                        <div className="px-3.5 py-2 bg-subtle/70 border-b border-default flex items-center justify-between">
                          <span className="text-xs font-mono font-semibold text-primary">
                            样例 {String(idx + 1).padStart(2, '0')}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                void navigator.clipboard?.writeText(s.input);
                                onNotify('info', '已复制样例输入');
                              }}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface text-[11px] text-secondary hover:text-blue-400 border border-default"
                            >
                              <Copy className="w-3 h-3" />
                              复制
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCustomStdin(s.input);
                                setDrawerOpen(true);
                                setBottomTab('custom');
                              }}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-600/15 text-[11px] text-blue-400 border border-blue-500/30"
                            >
                              <Terminal className="w-3 h-3" />
                              填入自测
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--border-default)]">
                          <div className="p-3">
                            <div className="text-[11px] font-mono text-muted mb-1">输入</div>
                            <pre className="text-xs font-mono text-primary whitespace-pre-wrap break-all m-0">
                              {s.input || '(空)'}
                            </pre>
                          </div>
                          <div className="p-3">
                            <div className="text-[11px] font-mono text-muted mb-1">输出</div>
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
            ) : (
              <div className="space-y-2.5">
                {currentQuestionSubmissions.length === 0 ? (
                  <div className="py-12 text-center text-xs text-muted">
                    本题尚未向考场服务器提交过代码。
                  </div>
                ) : (
                  currentQuestionSubmissions.map((sub) => (
                    <div
                      key={sub.id}
                      onClick={() => {
                        setActiveSubmissionId(sub.id);
                        setBottomTab('judge');
                        setDrawerOpen(true);
                      }}
                      className={`rounded-xl border p-3 cursor-pointer transition ${
                        focusedSubmission?.id === sub.id
                          ? 'border-blue-500/50 bg-blue-500/10'
                          : 'border-default bg-elevated/50 hover:border-strong'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <VerdictBadge
                            verdict={sub.status === 'finished' ? sub.verdict || 'SE' : sub.status}
                            size="xs"
                          />
                          <span className="font-mono text-xs font-bold text-primary">
                            {sub.score}/{sub.maxScore} 分
                          </span>
                          <span className="font-mono text-[11px] text-muted uppercase">
                            {sub.language}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setInspectSub(sub);
                          }}
                          className="px-2 py-0.5 rounded bg-subtle text-[11px] text-secondary hover:text-blue-400"
                        >
                          查看代码
                        </button>
                      </div>
                      <div className="text-[11px] font-mono text-muted mt-1.5">
                        通过 {sub.passed}/{sub.total} · {sub.maxTimeMs}ms ·{' '}
                        {new Date(sub.submittedAt).toLocaleTimeString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Horizontal drag handle */}
        <div
          onMouseDown={startHorizontalDrag}
          className="w-1.5 shrink-0 cursor-col-resize bg-transparent hover:bg-blue-500/40 transition-colors"
        />

        {/* Right: Code Editor + Runner/Judge Drawer */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          <div className="flex-1 min-h-0">
            <CodeEditor
              value={code}
              onChange={handleCodeChange}
              language={language}
              theme={theme}
              fontSize={fontSize}
              onQuickRun={() => void handleLocalRun()}
              onSubmit={() => void handleSubmitExam()}
            />
          </div>

          {drawerOpen && (
            <div
              onMouseDown={startVerticalDrag}
              className="h-1.5 shrink-0 cursor-row-resize bg-surface border-t border-default hover:bg-blue-500/40"
            />
          )}

          <div className="shrink-0 bg-surface border-t border-default flex flex-col">
            <div className="h-11 px-3 flex items-center justify-between gap-2 border-b border-default">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setDrawerOpen((o) => !o)}
                  className="p-1 rounded hover:bg-subtle text-secondary mr-1"
                >
                  {drawerOpen ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronUp className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBottomTab('custom');
                    setDrawerOpen(true);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                    bottomTab === 'custom' && drawerOpen
                      ? 'bg-blue-600/15 text-blue-400'
                      : 'text-secondary hover:text-primary hover:bg-subtle'
                  }`}
                >
                  本地自定义自测
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBottomTab('judge');
                    setDrawerOpen(true);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                    bottomTab === 'judge' && drawerOpen
                      ? 'bg-blue-600/15 text-blue-400'
                      : 'text-secondary hover:text-primary hover:bg-subtle'
                  }`}
                >
                  考场实时判分
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleLocalRun()}
                  disabled={customRunning}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-subtle hover:bg-blue-600/15 text-primary border border-default text-xs font-medium transition disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{customRunning ? '运行中…' : '本地自测'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleSubmitExam()}
                  disabled={submitting || isEnded}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition shadow-sm disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {submitting
                      ? '提交中…'
                      : isEnded
                        ? '考试已结束'
                        : '提交到考场服务器（实时判分）'}
                  </span>
                </button>
              </div>
            </div>

            {drawerOpen && (
              <div style={{ height: drawerHeight }} className="overflow-hidden flex flex-col">
                {bottomTab === 'custom' ? (
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--border-default)] min-h-0">
                    <div className="flex flex-col min-h-0 p-3 gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-secondary">
                          自定义输入 (本地运行，不计入提交次数)
                        </span>
                        <div className="flex items-center gap-1">
                          {currentQuestion.samples.map((s, idx) => (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => setCustomStdin(s.input)}
                              className="px-2 py-0.5 rounded text-[11px] font-mono bg-subtle hover:text-blue-400 border border-default"
                            >
                              样例 {idx + 1}
                            </button>
                          ))}
                        </div>
                      </div>
                      <textarea
                        value={customStdin}
                        onChange={(e) => setCustomStdin(e.target.value)}
                        className="flex-1 w-full resize-none rounded-xl bg-app border border-default p-2.5 font-mono text-xs text-primary focus:outline-none focus:border-blue-500"
                        spellCheck={false}
                      />
                    </div>
                    <div className="flex flex-col min-h-0 p-3 gap-2 overflow-y-auto">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-secondary">本地运行输出</span>
                        {customResult && (
                          <div className="flex items-center gap-2 font-mono text-[11px] text-muted">
                            <VerdictBadge verdict={customResult.status} size="xs" />
                            <span>{customResult.timeMs} ms</span>
                          </div>
                        )}
                      </div>
                      {!customResult ? (
                        <div className="flex-1 flex items-center justify-center text-xs text-muted">
                          按 Ctrl+Enter 在本机快速调试当前代码
                        </div>
                      ) : (
                        <div className="space-y-2 overflow-y-auto">
                          {customResult.compileOutput && (
                            <pre className="rounded-lg bg-sky-500/10 border border-sky-500/30 p-2 text-xs font-mono text-primary whitespace-pre-wrap break-all m-0">
                              {customResult.compileOutput}
                            </pre>
                          )}
                          <pre className="rounded-lg bg-app border border-default p-2.5 text-xs font-mono text-primary whitespace-pre-wrap break-all m-0">
                            {customResult.stdout || '(无标准输出)'}
                          </pre>
                          {customResult.stderr && (
                            <pre className="rounded-lg bg-rose-500/10 border border-rose-500/30 p-2 text-xs font-mono text-rose-300 whitespace-pre-wrap break-all m-0">
                              {customResult.stderr}
                            </pre>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
                    {!focusedSubmission ? (
                      <div className="py-10 text-center text-xs text-muted">
                        点击「提交到考场服务器」后，此处将通过 WebSocket 实时显示测试点得分与状态。
                      </div>
                    ) : (
                      <>
                        <div className="rounded-xl border border-default bg-elevated/60 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <VerdictBadge
                              verdict={
                                focusedSubmission.status === 'finished'
                                  ? focusedSubmission.verdict || 'SE'
                                  : focusedSubmission.status
                              }
                              size="md"
                              showFullLabel
                            />
                            <span className="font-mono text-sm font-bold text-primary">
                              {focusedSubmission.score} / {focusedSubmission.maxScore} 分
                            </span>
                            <span className="text-xs text-secondary">
                              通过 {focusedSubmission.passed}/{focusedSubmission.total} 测试点
                            </span>
                          </div>
                          <div className="font-mono text-xs text-muted">
                            {focusedSubmission.maxTimeMs}ms · {focusedSubmission.maxMemoryKb}KB
                          </div>
                        </div>

                        {focusedSubmission.compileOutput && (
                          <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-3">
                            <div className="text-xs font-semibold text-sky-400 mb-1">
                              考场编译输出
                            </div>
                            <pre className="text-xs font-mono text-primary whitespace-pre-wrap break-all m-0">
                              {focusedSubmission.compileOutput}
                            </pre>
                          </div>
                        )}

                        {focusedSubmission.cases.length > 0 && (
                          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2">
                            {focusedSubmission.cases.map((c) => (
                              <div
                                key={c.caseId}
                                className="rounded-xl border border-default bg-app/70 p-2.5 space-y-1.5"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-[11px] font-semibold text-secondary">
                                    {c.caseId}
                                  </span>
                                  <VerdictBadge verdict={c.status} size="xs" />
                                </div>
                                <div className="flex items-center justify-between font-mono text-[11px] text-muted">
                                  <span>
                                    {c.score}/{c.maxScore}分
                                  </span>
                                  <span>{c.timeMs}ms</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Real-time Leaderboard Modal */}
      {leaderboardOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLeaderboardOpen(false)}
        >
          <div
            className="w-full max-w-5xl max-h-[82vh] rounded-2xl bg-surface border border-strong shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-default flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Trophy className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="text-sm font-bold text-primary">
                    {paper.exam.title} · 实时排行榜
                  </h3>
                  <p className="text-[11px] text-muted">按总分与提交时间实时更新</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void loadLeaderboard()}
                  disabled={loadingBoard}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-subtle text-xs text-secondary hover:text-primary border border-default"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingBoard ? 'animate-spin' : ''}`} />
                  刷新
                </button>
                <button
                  type="button"
                  onClick={() => setLeaderboardOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-subtle text-secondary"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4">
              {!paper.exam.showLeaderboard && leaderboardRows.length === 0 ? (
                <div className="py-14 text-center space-y-2 text-secondary text-sm">
                  <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
                  <div>教师已开启封榜或当前暂无排名数据</div>
                </div>
              ) : leaderboardRows.length === 0 ? (
                <div className="py-14 text-center text-sm text-muted">暂无考生提交数据</div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-default text-muted">
                      <th className="py-2.5 px-3 font-medium">排名</th>
                      <th className="py-2.5 px-3 font-medium">学号</th>
                      <th className="py-2.5 px-3 font-medium">姓名</th>
                      <th className="py-2.5 px-3 font-medium">总分</th>
                      <th className="py-2.5 px-3 font-medium">AC 题数</th>
                      {paper.questions.map((q, idx) => (
                        <th key={q.problemId} className="py-2.5 px-3 font-mono font-medium text-center">
                          T{idx + 1} ({q.weight})
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-default)]">
                    {leaderboardRows.map((row) => {
                      const isMe = row.studentNo === campusState?.studentNo;
                      return (
                        <tr
                          key={row.studentId}
                          className={isMe ? 'bg-blue-500/12 font-semibold' : 'hover:bg-subtle/40'}
                        >
                          <td className="py-2.5 px-3 font-mono font-bold text-primary">
                            #{row.rank}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-secondary">{row.studentNo}</td>
                          <td className="py-2.5 px-3 text-primary">
                            {row.studentName}
                            {isMe && (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded text-[10px] bg-blue-500/20 text-blue-400">
                                我
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold text-emerald-400">
                            {row.totalScore} / {row.maxTotalScore}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-secondary">
                            {row.solvedCount} / {row.totalQuestions}
                          </td>
                          {paper.questions.map((q) => {
                            const cell = row.questions[q.problemId];
                            const full = cell && cell.bestScore >= cell.maxScore && cell.maxScore > 0;
                            return (
                              <td key={q.problemId} className="py-2.5 px-3 text-center font-mono">
                                {!cell || cell.attempts === 0 ? (
                                  <span className="text-muted">—</span>
                                ) : (
                                  <span
                                    className={`inline-block px-2 py-0.5 rounded ${
                                      full
                                        ? 'bg-emerald-500/15 text-emerald-400 font-bold'
                                        : cell.bestScore > 0
                                          ? 'bg-amber-500/15 text-amber-400'
                                          : 'bg-rose-500/15 text-rose-400'
                                    }`}
                                  >
                                    {cell.bestScore}
                                  </span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Inspect Exam Submission Code Modal */}
      {inspectSub && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setInspectSub(null)}
        >
          <div
            className="w-full max-w-4xl h-[75vh] rounded-2xl bg-surface border border-strong shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3 border-b border-default flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-blue-400" />
                <span className="text-sm font-semibold text-primary">考场提交源码</span>
                <VerdictBadge
                  verdict={inspectSub.status === 'finished' ? inspectSub.verdict || 'SE' : inspectSub.status}
                  size="xs"
                />
                <span className="font-mono text-xs text-muted">
                  {inspectSub.score}/{inspectSub.maxScore}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setInspectSub(null)}
                className="p-1.5 rounded-lg hover:bg-subtle text-secondary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <CodeEditor
                value={inspectSub.sourceCode}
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
