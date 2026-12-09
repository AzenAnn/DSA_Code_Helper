import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  CampusExamDetail,
  CampusExamSubmission,
  CampusLeaderboardRow,
  CampusServerStatus,
  ChapterSummary,
  CreateCampusExamInput,
  ExamBlueprint,
  LanguageId,
  ProblemSummary,
} from '@dsa/core';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  Clock,
  Code2,
  Copy,
  Download,
  Eye,
  Lock,
  Plus,
  PlusCircle,
  RefreshCw,
  Save,
  Search,
  Send,
  StopCircle,
  Trash2,
  Trophy,
  Unlock,
  X,
} from 'lucide-react';
import { DifficultyBadge, VerdictBadge } from '../../components/VerdictBadge';

export interface ExamManagerPageProps {
  serverStatus: CampusServerStatus | null;
  exams: CampusExamDetail[];
  onExamsUpdated: () => Promise<void>;
  liveTick: number;
  notify: (kind: 'success' | 'error' | 'info', msg: string) => void;
}

interface SelectedExamQuestion {
  problemId: string;
  code: string;
  title: string;
  difficulty: string;
  weight: number;
}

type StartTimeMode = 'now' | '5m' | 'custom';

function toLocalDateTimeInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function formatCountdown(targetIso: string, nowMs: number): string {
  const diffMs = new Date(targetIso).getTime() - nowMs;
  if (diffMs <= 0) return '00:00:00';
  const totalSec = Math.floor(diffMs / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}

function formatShortDateTime(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function examStatusMeta(status: CampusExamDetail['status']): {
  label: string;
  badgeCls: string;
  dotCls: string;
} {
  switch (status) {
    case 'running':
      return {
        label: '进行中',
        badgeCls: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
        dotCls: 'bg-emerald-400 animate-pulse',
      };
    case 'scheduled':
      return {
        label: '即将开始',
        badgeCls: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
        dotCls: 'bg-amber-400',
      };
    default:
      return {
        label: '已结束',
        badgeCls: 'border-slate-700 bg-slate-800 text-slate-400',
        dotCls: 'bg-slate-500',
      };
  }
}

export function ExamManagerPage({
  serverStatus,
  exams,
  onExamsUpdated,
  liveTick,
  notify,
}: ExamManagerPageProps): JSX.Element {
  const [statusTab, setStatusTab] = useState<'all' | 'running' | 'scheduled' | 'ended'>('all');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [busyExamId, setBusyExamId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    examId: string;
    type: 'forceEnd' | 'delete';
  } | null>(null);

  // Create Exam Modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [chapters, setChapters] = useState<ChapterSummary[]>([]);
  const [blueprints, setBlueprints] = useState<ExamBlueprint[]>([]);
  const [loadingBank, setLoadingBank] = useState(false);

  // Proctor Modal state
  const [proctorExam, setProctorExam] = useState<CampusExamDetail | null>(null);

  // 1-second live countdown ticker
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Keep proctorExam synced with updated exams array
  useEffect(() => {
    if (!proctorExam) return;
    const updated = exams.find((e) => e.id === proctorExam.id);
    if (updated) {
      setProctorExam(updated);
    }
  }, [exams, proctorExam]);

  const openCreateModal = async () => {
    setCreateOpen(true);
    setLoadingBank(true);
    try {
      const [chaps, bps] = await Promise.all([
        window.dsaApi.listChapters(),
        window.dsaApi.adminListBlueprints(),
      ]);
      setChapters(chaps);
      setBlueprints(bps);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      notify('error', `加载题库与蓝图失败：${msg}`);
    } finally {
      setLoadingBank(false);
    }
  };

  const counts = useMemo(
    () => ({
      all: exams.length,
      running: exams.filter((e) => e.status === 'running').length,
      scheduled: exams.filter((e) => e.status === 'scheduled').length,
      ended: exams.filter((e) => e.status === 'ended').length,
    }),
    [exams]
  );

  const visibleExams = useMemo(() => {
    const rank: Record<CampusExamDetail['status'], number> = {
      running: 0,
      scheduled: 1,
      ended: 2,
    };
    return [...exams]
      .filter((e) => (statusTab === 'all' ? true : e.status === statusTab))
      .sort((a, b) => {
        if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [exams, statusTab]);

  const handleExtendExam = async (exam: CampusExamDetail) => {
    setBusyExamId(exam.id);
    try {
      await window.dsaApi.adminUpdateExam(exam.id, { extendMinutes: 10 });
      await onExamsUpdated();
      notify('success', `考试「${exam.title}」已延时 +10 分钟，并已通知全体考生`);
    } catch (err) {
      notify('error', `延时失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusyExamId(null);
    }
  };

  const handleForceEndExam = async (exam: CampusExamDetail) => {
    setBusyExamId(exam.id);
    setConfirmAction(null);
    try {
      await window.dsaApi.adminUpdateExam(exam.id, { forceEnd: true });
      await onExamsUpdated();
      notify('info', `考试「${exam.title}」已强制收卷`);
    } catch (err) {
      notify('error', `收卷失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusyExamId(null);
    }
  };

  const handleExportCsv = async (exam: CampusExamDetail) => {
    setBusyExamId(exam.id);
    try {
      const res = await window.dsaApi.adminExportExamCsv(exam.id);
      if (!res.savedPath) {
        notify('info', '已取消成绩 CSV 导出');
      } else {
        notify('success', `已导出 ${res.rowCount} 条成绩记录至：${res.savedPath}`);
      }
    } catch (err) {
      notify('error', `导出成绩失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusyExamId(null);
    }
  };

  const handleDeleteExam = async (exam: CampusExamDetail) => {
    setBusyExamId(exam.id);
    setConfirmAction(null);
    try {
      await window.dsaApi.adminDeleteExam(exam.id);
      await onExamsUpdated();
      notify('info', `已删除考试「${exam.title}」`);
    } catch (err) {
      notify('error', `删除考试失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusyExamId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action & Filter Bar */}
      <section className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: 'all', label: `全部 (${counts.all})` },
              { key: 'running', label: `进行中 (${counts.running})` },
              { key: 'scheduled', label: `即将开始 (${counts.scheduled})` },
              { key: 'ended', label: `已结束 (${counts.ended})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusTab(tab.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusTab === tab.key
                  ? 'bg-amber-500 text-slate-950'
                  : 'border border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700 hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void onExamsUpdated()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-amber-500/50 hover:text-amber-300"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>刷新列表</span>
          </button>

          <button
            type="button"
            onClick={() => void openCreateModal()}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-md shadow-amber-950/30 transition hover:from-amber-400 hover:to-orange-400"
          >
            <Plus className="h-4 w-4" />
            <span>新建并发布定时考试</span>
          </button>
        </div>
      </section>

      {/* Hint if campus server stopped */}
      {!serverStatus?.running && (
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-950/20 px-4 py-3 text-xs text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            校园网服务当前未启动。您仍可预览历史考试或保存考卷蓝图，但向同学端推送并开考需先在「校园网开服与监考台」开启服务。
          </span>
        </div>
      )}

      {/* Exam Cards List */}
      <section className="space-y-4">
        {visibleExams.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 py-16 text-center">
            <Trophy className="mb-3 h-10 w-10 text-slate-600" />
            <p className="text-sm font-medium text-slate-300">当前分类下暂无考试</p>
            <p className="mt-1 text-xs text-slate-500">
              点击右上角「新建并发布定时考试」，可从考卷蓝图导入或自由选题组卷
            </p>
          </div>
        ) : (
          visibleExams.map((exam) => {
            const st = examStatusMeta(exam.status);
            const isBusy = busyExamId === exam.id;
            const isConfirmingForceEnd =
              confirmAction?.examId === exam.id && confirmAction.type === 'forceEnd';
            const isConfirmingDelete =
              confirmAction?.examId === exam.id && confirmAction.type === 'delete';

            return (
              <div
                key={exam.id}
                className={`rounded-2xl border p-5 transition ${
                  exam.status === 'running'
                    ? 'border-emerald-500/35 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/15'
                    : 'border-slate-800 bg-slate-900'
                }`}
              >
                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                  {/* Left Info */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${st.badgeCls}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${st.dotCls}`} />
                        {st.label}
                      </span>

                      <h3 className="text-base font-bold text-slate-100">{exam.title}</h3>

                      {exam.hasPasscode ? (
                        <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-300">
                          <Lock className="h-3 w-3" />
                          口令保护
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[11px] text-slate-400">
                          <Unlock className="h-3 w-3" />
                          公开免密
                        </span>
                      )}
                    </div>

                    {exam.description && (
                      <p className="max-w-3xl text-xs leading-relaxed text-slate-400">
                        {exam.description}
                      </p>
                    )}

                    {/* Meta Pills */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
                      <span>
                        题数：<strong className="font-mono text-slate-200">{exam.questionCount}</strong> 题
                      </span>
                      <span>
                        总分：<strong className="font-mono text-amber-300">{exam.totalPoints}</strong> 分
                      </span>
                      <span>
                        时长：<strong className="font-mono text-slate-200">{exam.durationMinutes}</strong> 分钟
                      </span>
                      <span>
                        语言：
                        <strong className="font-mono uppercase text-slate-200">
                          {exam.allowedLanguages.join(' / ')}
                        </strong>
                      </span>
                      <span>
                        实时榜单：
                        <strong className={exam.showLeaderboard ? 'text-emerald-400' : 'text-slate-500'}>
                          {exam.showLeaderboard ? '对考生开放' : '仅管理员可见'}
                        </strong>
                      </span>
                    </div>

                    {/* Question Preview Chips */}
                    {exam.questions && exam.questions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {exam.questions.map((q, idx) => (
                          <span
                            key={q.problemId}
                            className="rounded border border-slate-800 bg-slate-950/80 px-2 py-0.5 font-mono text-[11px] text-slate-300"
                          >
                            Q{idx + 1} {q.code} · {q.weight}分
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Right Countdown + Actions */}
                  <div className="flex shrink-0 flex-col items-start gap-3 xl:items-end">
                    {/* Live Countdown Pill */}
                    <div className="rounded-xl border border-slate-800 bg-slate-950/90 px-4 py-2 text-right">
                      {exam.status === 'running' && (
                        <>
                          <div className="text-[10px] uppercase tracking-wider text-emerald-400">
                            距离收卷剩余
                          </div>
                          <div className="flex items-center gap-1.5 font-mono text-xl font-bold text-emerald-300">
                            <Clock className="h-4 w-4" />
                            <span>{formatCountdown(exam.endAt, nowMs)}</span>
                          </div>
                        </>
                      )}
                      {exam.status === 'scheduled' && (
                        <>
                          <div className="text-[10px] uppercase tracking-wider text-amber-400">
                            距离开考还有
                          </div>
                          <div className="flex items-center gap-1.5 font-mono text-xl font-bold text-amber-300">
                            <Clock className="h-4 w-4" />
                            <span>{formatCountdown(exam.startAt, nowMs)}</span>
                          </div>
                        </>
                      )}
                      {exam.status === 'ended' && (
                        <>
                          <div className="text-[10px] uppercase tracking-wider text-slate-500">
                            考试时间窗口
                          </div>
                          <div className="font-mono text-xs text-slate-400">
                            {formatShortDateTime(exam.startAt)} ~ {formatShortDateTime(exam.endAt)}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Action Buttons Row */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setProctorExam(exam)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>实时榜单与监考</span>
                      </button>

                      {exam.status !== 'ended' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleExtendExam(exam)}
                          className="inline-flex items-center gap-1 rounded-lg border border-sky-500/35 bg-sky-500/10 px-2.5 py-1.5 text-xs font-medium text-sky-300 transition hover:bg-sky-500/20 disabled:opacity-50"
                        >
                          <PlusCircle className="h-3.5 w-3.5" />
                          <span>+10分钟延时</span>
                        </button>
                      )}

                      {exam.status !== 'ended' &&
                        (isConfirmingForceEnd ? (
                          <div className="inline-flex items-center gap-1 rounded-lg border border-rose-500/50 bg-rose-950/60 px-2 py-1 text-xs">
                            <span className="text-rose-200">确认收卷？</span>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleForceEndExam(exam)}
                              className="rounded bg-rose-600 px-2 py-0.5 font-semibold text-white hover:bg-rose-500"
                            >
                              确定
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmAction(null)}
                              className="rounded bg-slate-700 px-1.5 py-0.5 text-slate-200 hover:bg-slate-600"
                            >
                              取消
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              setConfirmAction({ examId: exam.id, type: 'forceEnd' })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50"
                          >
                            <StopCircle className="h-3.5 w-3.5" />
                            <span>立即收卷</span>
                          </button>
                        ))}

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleExportCsv(exam)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-emerald-500/50 hover:text-emerald-300 disabled:opacity-50"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>导出成绩 CSV</span>
                      </button>

                      {isConfirmingDelete ? (
                        <div className="inline-flex items-center gap-1 rounded-lg border border-rose-500/50 bg-rose-950/60 px-2 py-1 text-xs">
                          <span className="text-rose-200">删除？</span>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDeleteExam(exam)}
                            className="rounded bg-rose-600 px-2 py-0.5 font-semibold text-white hover:bg-rose-500"
                          >
                            删
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmAction(null)}
                            className="rounded bg-slate-700 px-1.5 py-0.5 text-slate-200 hover:bg-slate-600"
                          >
                            取消
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmAction({ examId: exam.id, type: 'delete' })}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-400 transition hover:border-rose-500/50 hover:text-rose-400 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>删除考试</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* Create & Publish Exam Modal */}
      {createOpen && (
        <CreateExamModal
          chapters={chapters}
          blueprints={blueprints}
          loadingBank={loadingBank}
          serverRunning={Boolean(serverStatus?.running)}
          onClose={() => setCreateOpen(false)}
          onCreated={async () => {
            await onExamsUpdated();
            setCreateOpen(false);
          }}
          onBlueprintSaved={(bp) => {
            setBlueprints((prev) => [bp, ...prev.filter((item) => item.id !== bp.id)]);
          }}
          notify={notify}
        />
      )}

      {/* Live Proctor & Leaderboard Modal */}
      {proctorExam && (
        <ProctorExamModal
          exam={proctorExam}
          liveTick={liveTick}
          onClose={() => setProctorExam(null)}
          onExportCsv={() => void handleExportCsv(proctorExam)}
          notify={notify}
        />
      )}
    </div>
  );
}

/* ============================================================================
 * Create & Publish Exam Drawer / Modal
 * ========================================================================== */

interface CreateExamModalProps {
  chapters: ChapterSummary[];
  blueprints: ExamBlueprint[];
  loadingBank: boolean;
  serverRunning: boolean;
  onClose: () => void;
  onCreated: () => Promise<void>;
  onBlueprintSaved: (bp: ExamBlueprint) => void;
  notify: (kind: 'success' | 'error' | 'info', msg: string) => void;
}

function CreateExamModal({
  chapters,
  blueprints,
  loadingBank,
  serverRunning,
  onClose,
  onCreated,
  onBlueprintSaved,
  notify,
}: CreateExamModalProps): JSX.Element {
  const [selectedBlueprintId, setSelectedBlueprintId] = useState('');
  const [title, setTitle] = useState('数据结构上机随堂测验');
  const [description, setDescription] = useState('请按顺序独立完成所有编程题，支持多次提交按最高分计分。');
  const [passcode, setPasscode] = useState('');
  const [startMode, setStartMode] = useState<StartTimeMode>('now');
  const [customStartAt, setCustomStartAt] = useState<string>(() =>
    toLocalDateTimeInputValue(new Date(Date.now() + 10 * 60 * 1000))
  );
  const [durationMinutes, setDurationMinutes] = useState<number>(120);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(true);
  const [allowedLanguages, setAllowedLanguages] = useState<LanguageId[]>(['cpp', 'c', 'py']);

  // Question Selection
  const [searchQuery, setSearchQuery] = useState('');
  const [chapterFilter, setChapterFilter] = useState<string>('all');
  const [selectedQuestions, setSelectedQuestions] = useState<SelectedExamQuestion[]>([]);

  const [savingBlueprint, setSavingBlueprint] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const problemMap = useMemo(() => {
    const map = new Map<string, ProblemSummary>();
    for (const c of chapters) {
      for (const p of c.problems) {
        map.set(p.id, p);
      }
    }
    return map;
  }, [chapters]);

  const totalWeight = useMemo(
    () => selectedQuestions.reduce((acc, q) => acc + (Number(q.weight) || 0), 0),
    [selectedQuestions]
  );

  const selectedIdSet = useMemo(
    () => new Set(selectedQuestions.map((q) => q.problemId)),
    [selectedQuestions]
  );

  const handleLoadBlueprint = (bpId: string) => {
    setSelectedBlueprintId(bpId);
    const bp = blueprints.find((b) => b.id === bpId);
    if (!bp) return;
    setTitle(bp.title);
    setDescription(bp.description);
    setDurationMinutes(bp.durationMinutes);
    setAllowedLanguages(bp.allowedLanguages.length > 0 ? bp.allowedLanguages : ['cpp', 'c', 'py']);
    const loaded: SelectedExamQuestion[] = [...bp.questions]
      .sort((a, b) => a.order - b.order)
      .map((q) => {
        const meta = problemMap.get(q.problemId);
        return {
          problemId: q.problemId,
          code: meta?.code || q.alias || q.problemId,
          title: meta?.title || q.problemId,
          difficulty: meta?.difficulty || 'medium',
          weight: q.weight,
        };
      });
    setSelectedQuestions(loaded);
    notify('info', `已载入考卷蓝图「${bp.title}」（${loaded.length} 题）`);
  };

  const toggleLanguage = (lang: LanguageId) => {
    setAllowedLanguages((prev) => {
      if (prev.includes(lang)) {
        if (prev.length === 1) return prev; // Keep at least one
        return prev.filter((l) => l !== lang);
      }
      return [...prev, lang];
    });
  };

  const toggleProblem = (p: ProblemSummary) => {
    setSelectedQuestions((prev) => {
      if (prev.some((item) => item.problemId === p.id)) {
        return prev.filter((item) => item.problemId !== p.id);
      }
      return [
        ...prev,
        {
          problemId: p.id,
          code: p.code,
          title: p.title,
          difficulty: p.difficulty,
          weight: 20,
        },
      ];
    });
  };

  const moveQuestion = (index: number, delta: -1 | 1) => {
    setSelectedQuestions((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const updateQuestionWeight = (problemId: string, weight: number) => {
    setSelectedQuestions((prev) =>
      prev.map((q) =>
        q.problemId === problemId ? { ...q, weight: Math.max(0, Math.floor(weight || 0)) } : q
      )
    );
  };

  const distributeHundredPoints = () => {
    if (selectedQuestions.length === 0) return;
    const n = selectedQuestions.length;
    const base = Math.floor(100 / n);
    let rem = 100 - base * n;
    setSelectedQuestions((prev) =>
      prev.map((q) => {
        const extra = rem > 0 ? 1 : 0;
        if (rem > 0) rem -= 1;
        return { ...q, weight: base + extra };
      })
    );
  };

  const handleSaveBlueprint = async () => {
    if (!title.trim()) {
      notify('error', '请填写考卷名称后再保存蓝图');
      return;
    }
    if (selectedQuestions.length === 0) {
      notify('error', '请至少选择 1 道题目');
      return;
    }
    setSavingBlueprint(true);
    try {
      const slug =
        selectedBlueprintId ||
        `exam_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}_${Math.floor(
          Math.random() * 900 + 100
        )}`;
      const blueprint: ExamBlueprint = {
        id: slug,
        title: title.trim(),
        description: description.trim(),
        durationMinutes: Math.max(5, Math.floor(durationMinutes || 120)),
        allowedLanguages,
        questions: selectedQuestions.map((q, idx) => ({
          problemId: q.problemId,
          weight: q.weight,
          order: idx + 1,
          alias: q.code,
        })),
      };
      const saved = await window.dsaApi.adminSaveBlueprint(blueprint);
      onBlueprintSaved(saved);
      setSelectedBlueprintId(saved.id);
      notify('success', `考卷蓝图已保存至 bank/exams/${saved.id}.json`);
    } catch (err) {
      notify('error', `保存蓝图失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSavingBlueprint(false);
    }
  };

  const handlePublishExam = async () => {
    if (!serverRunning) {
      notify('error', '请先开启校园网服务后再发布考试');
      return;
    }
    if (!title.trim()) {
      notify('error', '请填写考试标题');
      return;
    }
    if (selectedQuestions.length === 0) {
      notify('error', '请至少选择 1 道考试题目');
      return;
    }

    let startDate: Date;
    if (startMode === 'now') {
      startDate = new Date();
    } else if (startMode === '5m') {
      startDate = new Date(Date.now() + 5 * 60 * 1000);
    } else {
      startDate = new Date(customStartAt);
      if (Number.isNaN(startDate.getTime())) {
        notify('error', '自定义开考时间格式无效');
        return;
      }
    }

    setPublishing(true);
    try {
      const input: CreateCampusExamInput = {
        title: title.trim(),
        description: description.trim(),
        startAt: startDate.toISOString(),
        durationMinutes: Math.max(5, Math.floor(durationMinutes || 120)),
        passcode: passcode.trim() || undefined,
        showLeaderboard,
        allowedLanguages,
        questions: selectedQuestions.map((q, idx) => ({
          problemId: q.problemId,
          weight: q.weight,
          order: idx + 1,
        })),
      };
      const created = await window.dsaApi.adminCreateExam(input);
      notify('success', `定时考试「${created.title}」已发布至校园网！`);
      await onCreated();
    } catch (err) {
      notify('error', `发布考试失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setPublishing(false);
    }
  };

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return chapters
      .filter((c) => chapterFilter === 'all' || c.id === chapterFilter)
      .map((c) => ({
        ...c,
        problems: c.problems.filter((p) => {
          if (!q) return true;
          return (
            p.code.toLowerCase().includes(q) ||
            p.title.toLowerCase().includes(q) ||
            p.id.toLowerCase().includes(q) ||
            p.knowledgePoints.some((kp) => kp.toLowerCase().includes(q))
          );
        }),
      }))
      .filter((c) => c.problems.length > 0);
  }, [chapters, chapterFilter, searchQuery]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <Trophy className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-100">新建并发布定时上机考试</h2>
              <p className="text-xs text-slate-400">
                可从预设蓝图一键载入或可视化勾选各章题目组卷，支持保存蓝图与实时推送开考
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Preset Blueprint Loader */}
          <div className="flex flex-col gap-3 rounded-xl border border-amber-500/25 bg-amber-950/15 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-amber-200">
              <BookOpen className="h-4 w-4 text-amber-400" />
              <span>从考卷蓝图快速载入 (bank/exams/)</span>
            </div>
            <select
              value={selectedBlueprintId}
              onChange={(e) => handleLoadBlueprint(e.target.value)}
              className="rounded-lg border border-amber-500/30 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-amber-400 focus:outline-none sm:w-80"
            >
              <option value="">— 选择已有考卷蓝图（可选）—</option>
              {blueprints.map((bp) => (
                <option key={bp.id} value={bp.id}>
                  {bp.title} ({bp.questions.length}题 · {bp.durationMinutes}分钟)
                </option>
              ))}
            </select>
          </div>

          {/* Basic Exam Settings */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <label className="block md:col-span-5">
              <span className="mb-1 block text-xs font-medium text-slate-400">考试标题 *</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例如：2026春 数据结构期末上机考试"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </label>

            <label className="block md:col-span-4">
              <span className="mb-1 block text-xs font-medium text-slate-400">
                考场口令（留空为公开免密）
              </span>
              <input
                type="text"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="可选，如 2026DSA"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </label>

            <label className="block md:col-span-3">
              <span className="mb-1 block text-xs font-medium text-slate-400">考试时长（分钟）</span>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={5}
                  max={600}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                />
                {[60, 90, 120].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDurationMinutes(m)}
                    className={`rounded border px-2 py-2 font-mono text-xs ${
                      durationMinutes === m
                        ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                        : 'border-slate-700 bg-slate-950 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </label>

            <label className="block md:col-span-12">
              <span className="mb-1 block text-xs font-medium text-slate-400">考试说明 / 考场须知</span>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="简要说明考试规则、计分方式与注意事项"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </label>

            {/* Start Time Mode */}
            <div className="md:col-span-5">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">开考时间模式</span>
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'now', label: '立即开始' },
                    { id: '5m', label: '5分钟后' },
                    { id: 'custom', label: '自定义日期时间' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setStartMode(mode.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      startMode === mode.id
                        ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                        : 'border-slate-700 bg-slate-950 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
              {startMode === 'custom' && (
                <input
                  type="datetime-local"
                  value={customStartAt}
                  onChange={(e) => setCustomStartAt(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              )}
            </div>

            {/* Allowed Languages */}
            <div className="md:col-span-4">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">允许编程语言</span>
              <div className="flex items-center gap-2.5">
                {(
                  [
                    { id: 'cpp', label: 'C++' },
                    { id: 'c', label: 'C' },
                    { id: 'py', label: 'Python' },
                  ] as const
                ).map((lang) => {
                  const checked = allowedLanguages.includes(lang.id);
                  return (
                    <label
                      key={lang.id}
                      className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                        checked
                          ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                          : 'border-slate-700 bg-slate-950 text-slate-400'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleLanguage(lang.id)}
                        className="accent-amber-500"
                      />
                      <span>{lang.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Leaderboard Visibility Toggle */}
            <div className="md:col-span-3">
              <span className="mb-1.5 block text-xs font-medium text-slate-400">实时榜单设置</span>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200">
                <input
                  type="checkbox"
                  checked={showLeaderboard}
                  onChange={(e) => setShowLeaderboard(e.target.checked)}
                  className="accent-amber-500"
                />
                <span>向考生展示实时排行榜</span>
              </label>
            </div>
          </div>

          {/* Visual Problem Picker & Selected Questions Matrix */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left: All 10 Chapters Problem Picker */}
            <div className="flex h-[360px] flex-col rounded-xl border border-slate-800 bg-slate-950/70 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 p-3">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="搜索题号、标题或知识点..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <select
                  value={chapterFilter}
                  onChange={(e) => setChapterFilter(e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                >
                  <option value="all">全部章节 ({chapters.length})</option>
                  {chapters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {String(c.order).padStart(2, '0')} · {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-3">
                {loadingBank ? (
                  <div className="flex h-full items-center justify-center text-xs text-slate-500">
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin text-amber-400" />
                    加载题库章节中...
                  </div>
                ) : filteredChapters.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-500">未找到匹配题目</div>
                ) : (
                  filteredChapters.map((chap) => (
                    <div key={chap.id} className="space-y-1.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        第 {chap.order} 章 · {chap.title}
                      </div>
                      <div className="space-y-1">
                        {chap.problems.map((p) => {
                          const picked = selectedIdSet.has(p.id);
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => toggleProblem(p)}
                              className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition ${
                                picked
                                  ? 'border-amber-500/60 bg-amber-500/15 text-amber-100'
                                  : 'border-slate-800 bg-slate-900/70 text-slate-200 hover:border-slate-700'
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                <span
                                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                    picked
                                      ? 'border-amber-400 bg-amber-500 text-slate-950'
                                      : 'border-slate-600'
                                  }`}
                                >
                                  {picked && <Check className="h-3 w-3" />}
                                </span>
                                <span className="font-mono font-semibold text-amber-300">
                                  {p.code}
                                </span>
                                <span className="truncate">{p.title}</span>
                              </div>
                              <DifficultyBadge difficulty={p.difficulty} />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Right: Selected Questions & Weights */}
            <div className="flex h-[360px] flex-col rounded-xl border border-slate-800 bg-slate-950/70 lg:col-span-5">
              <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2.5">
                <div className="text-xs font-semibold text-slate-200">
                  已选试题 ({selectedQuestions.length} 题)
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={selectedQuestions.length === 0}
                    onClick={distributeHundredPoints}
                    className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-300 transition hover:border-amber-500/50 hover:text-amber-300 disabled:opacity-40"
                  >
                    均分100分
                  </button>
                  <span
                    className={`rounded-md px-2 py-0.5 font-mono text-xs font-bold ${
                      totalWeight === 100
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    总分: {totalWeight}
                  </span>
                </div>
              </div>

              <div className="flex-1 space-y-2 overflow-y-auto p-3">
                {selectedQuestions.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-xs text-slate-500">
                    <span>从左侧勾选题目加入本场试卷</span>
                    <span className="mt-1 text-[11px] text-slate-600">
                      支持拖拽顺序调整与自定义分值权重
                    </span>
                  </div>
                ) : (
                  selectedQuestions.map((q, idx) => (
                    <div
                      key={q.problemId}
                      className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 p-2 text-xs"
                    >
                      <span className="w-6 shrink-0 text-center font-mono text-[11px] font-bold text-slate-500">
                        Q{idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium text-slate-100">
                          <span className="mr-1.5 font-mono text-amber-300">{q.code}</span>
                          {q.title}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <input
                          type="number"
                          min={0}
                          max={200}
                          value={q.weight}
                          onChange={(e) => updateQuestionWeight(q.problemId, Number(e.target.value))}
                          className="w-14 rounded border border-slate-700 bg-slate-950 px-1.5 py-1 text-right font-mono text-xs text-amber-300 focus:border-amber-500 focus:outline-none"
                        />
                        <span className="text-[11px] text-slate-500">分</span>
                      </div>

                      <div className="flex shrink-0 items-center gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveQuestion(idx, -1)}
                          className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 disabled:opacity-30"
                          title="上移"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === selectedQuestions.length - 1}
                          onClick={() => moveQuestion(idx, 1)}
                          className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 disabled:opacity-30"
                          title="下移"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedQuestions((prev) =>
                              prev.filter((item) => item.problemId !== q.problemId)
                            )
                          }
                          className="rounded p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-400"
                          title="移除"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-slate-950/60 px-6 py-4">
          <div className="text-xs text-slate-400">
            已选 <strong className="font-mono text-slate-200">{selectedQuestions.length}</strong> 题，合计{' '}
            <strong className="font-mono text-amber-300">{totalWeight}</strong> 分
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              取消
            </button>

            <button
              type="button"
              disabled={savingBlueprint || selectedQuestions.length === 0}
              onClick={() => void handleSaveBlueprint()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/25 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{savingBlueprint ? '保存中...' : '保存为考卷蓝图 (bank/exams/)'}</span>
            </button>

            <button
              type="button"
              disabled={publishing || selectedQuestions.length === 0 || !serverRunning}
              onClick={() => void handlePublishExam()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2 text-xs font-bold text-slate-950 shadow transition hover:from-amber-400 hover:to-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{publishing ? '发布中...' : '立即发布至校园网'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Live Proctor Modal (Leaderboard Matrix + Submissions Feed & Code Viewer)
 * ========================================================================== */

interface ProctorExamModalProps {
  exam: CampusExamDetail;
  liveTick: number;
  onClose: () => void;
  onExportCsv: () => void;
  notify: (kind: 'success' | 'error' | 'info', msg: string) => void;
}

function ProctorExamModal({
  exam,
  liveTick,
  onClose,
  onExportCsv,
  notify,
}: ProctorExamModalProps): JSX.Element {
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'submissions'>('leaderboard');
  const [leaderboard, setLeaderboard] = useState<CampusLeaderboardRow[]>([]);
  const [submissions, setSubmissions] = useState<CampusExamSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [subQuery, setSubQuery] = useState('');
  const [selectedSub, setSelectedSub] = useState<CampusExamSubmission | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const fetchProctorData = useCallback(async () => {
    try {
      const [lb, subs] = await Promise.all([
        window.dsaApi.adminGetExamLeaderboard(exam.id),
        window.dsaApi.adminGetExamSubmissions(exam.id),
      ]);
      setLeaderboard(lb);
      setSubmissions(subs);
    } catch (err) {
      notify('error', `刷新监考数据失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setLoading(false);
    }
  }, [exam.id, notify]);

  useEffect(() => {
    void fetchProctorData();
  }, [fetchProctorData, liveTick]);

  const questionCodeMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const q of exam.questions) {
      map.set(q.problemId, q.code);
    }
    return map;
  }, [exam.questions]);

  const filteredSubmissions = useMemo(() => {
    const q = subQuery.trim().toLowerCase();
    return [...submissions]
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
      .filter((s) => {
        if (!q) return true;
        const code = questionCodeMap.get(s.problemId) || s.problemId;
        return (
          s.studentNo.toLowerCase().includes(q) ||
          s.studentName.toLowerCase().includes(q) ||
          code.toLowerCase().includes(q) ||
          (s.verdict || s.status).toLowerCase().includes(q)
        );
      });
  }, [submissions, subQuery, questionCodeMap]);

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      notify('error', '复制代码失败');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
      <div className="flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-6 py-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-bold text-slate-100">实时榜单与监考台 · {exam.title}</h2>
              <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-xs text-amber-300">
                {leaderboard.length} 人参赛 · {submissions.length} 次提交
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              实时监听学生提交与判题队列更新，支持逐题矩阵查看与源码审查
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchProctorData()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:border-amber-500/50 hover:text-amber-300"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>刷新</span>
            </button>
            <button
              type="button"
              onClick={onExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
            >
              <Download className="h-3.5 w-3.5" />
              <span>导出 CSV</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex items-center gap-2 border-b border-slate-800 bg-slate-950/60 px-6 py-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('leaderboard')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === 'leaderboard'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            实时榜单与分题矩阵 ({leaderboard.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('submissions')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === 'submissions'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            实时提交流水与代码审查 ({submissions.length})
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-5">
          {loading ? (
            <div className="flex h-full items-center justify-center text-xs text-slate-400">
              <RefreshCw className="mr-2 h-4 w-4 animate-spin text-amber-400" />
              正在加载实时监考数据...
            </div>
          ) : activeTab === 'leaderboard' ? (
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="min-w-full divide-y divide-slate-800 text-left text-xs">
                <thead className="bg-slate-950 text-slate-400">
                  <tr>
                    <th className="px-3 py-3 font-semibold">排名</th>
                    <th className="px-3 py-3 font-semibold">学号</th>
                    <th className="px-3 py-3 font-semibold">姓名</th>
                    <th className="px-3 py-3 font-semibold">总分</th>
                    <th className="px-3 py-3 font-semibold">AC 题数</th>
                    {exam.questions.map((q, idx) => (
                      <th key={q.problemId} className="px-3 py-3 text-center font-semibold">
                        <div className="font-mono text-amber-300">Q{idx + 1}</div>
                        <div className="font-mono text-[10px] text-slate-500">
                          {q.code} ({q.weight})
                        </div>
                      </th>
                    ))}
                    <th className="px-3 py-3 font-semibold">最后提交</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 bg-slate-900/60">
                  {leaderboard.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6 + exam.questions.length}
                        className="px-4 py-12 text-center text-slate-500"
                      >
                        暂无考生提交记录
                      </td>
                    </tr>
                  ) : (
                    leaderboard.map((row) => (
                      <tr key={row.studentId} className="hover:bg-slate-800/40">
                        <td className="whitespace-nowrap px-3 py-3 font-mono font-bold text-amber-300">
                          #{row.rank}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 font-mono text-slate-300">
                          {row.studentNo}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 font-semibold text-slate-100">
                          {row.studentName}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 font-mono font-bold text-emerald-300">
                          {row.totalScore}{' '}
                          <span className="font-normal text-slate-500">/ {row.maxTotalScore}</span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 font-mono text-slate-300">
                          {row.solvedCount} / {row.totalQuestions}
                        </td>
                        {exam.questions.map((q) => {
                          const cell = row.questions[q.problemId];
                          if (!cell || cell.attempts === 0) {
                            return (
                              <td
                                key={q.problemId}
                                className="px-3 py-3 text-center font-mono text-slate-600"
                              >
                                —
                              </td>
                            );
                          }
                          const isFull = cell.bestScore >= cell.maxScore && cell.maxScore > 0;
                          const isPartial = cell.bestScore > 0 && !isFull;
                          return (
                            <td key={q.problemId} className="px-2 py-2 text-center">
                              <div
                                className={`inline-flex flex-col items-center rounded-lg border px-2 py-1 font-mono ${
                                  isFull
                                    ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                                    : isPartial
                                    ? 'border-amber-500/35 bg-amber-500/15 text-amber-300'
                                    : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                                }`}
                              >
                                <span className="font-bold">{cell.bestScore}</span>
                                <span className="text-[10px] opacity-80">
                                  {cell.verdict || '—'} · {cell.attempts}次
                                </span>
                              </div>
                            </td>
                          );
                        })}
                        <td className="whitespace-nowrap px-3 py-3 font-mono text-[11px] text-slate-400">
                          {formatShortDateTime(row.lastSubmitAt)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid h-full grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Submissions List */}
              <div
                className={`flex flex-col space-y-3 ${
                  selectedSub ? 'lg:col-span-6' : 'lg:col-span-12'
                }`}
              >
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={subQuery}
                    onChange={(e) => setSubQuery(e.target.value)}
                    placeholder="筛选学号、姓名、题号或判题状态 (AC / WA / TLE)..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div className="flex-1 overflow-auto rounded-xl border border-slate-800">
                  <table className="min-w-full divide-y divide-slate-800 text-left text-xs">
                    <thead className="bg-slate-950 text-slate-400">
                      <tr>
                        <th className="px-3 py-2.5 font-semibold">提交时间</th>
                        <th className="px-3 py-2.5 font-semibold">考生</th>
                        <th className="px-3 py-2.5 font-semibold">题目</th>
                        <th className="px-3 py-2.5 font-semibold">结果</th>
                        <th className="px-3 py-2.5 font-semibold">得分</th>
                        <th className="px-3 py-2.5 font-semibold">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 bg-slate-900/50">
                      {filteredSubmissions.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                            暂无符合条件的提交记录
                          </td>
                        </tr>
                      ) : (
                        filteredSubmissions.map((sub) => {
                          const isSelected = selectedSub?.id === sub.id;
                          return (
                            <tr
                              key={sub.id}
                              onClick={() => setSelectedSub(sub)}
                              className={`cursor-pointer transition ${
                                isSelected ? 'bg-amber-500/15' : 'hover:bg-slate-800/40'
                              }`}
                            >
                              <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] text-slate-400">
                                {formatShortDateTime(sub.submittedAt)}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2.5">
                                <span className="font-medium text-slate-100">{sub.studentName}</span>
                                <span className="ml-1.5 font-mono text-[11px] text-slate-500">
                                  {sub.studentNo}
                                </span>
                              </td>
                              <td className="whitespace-nowrap px-3 py-2.5 font-mono text-amber-300">
                                {questionCodeMap.get(sub.problemId) || sub.problemId}
                                <span className="ml-1.5 uppercase text-slate-500">
                                  [{sub.language}]
                                </span>
                              </td>
                              <td className="whitespace-nowrap px-3 py-2.5">
                                {sub.status === 'finished' && sub.verdict ? (
                                  <VerdictBadge verdict={sub.verdict} size="sm" />
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded bg-sky-500/15 px-2 py-0.5 text-[11px] text-sky-300">
                                    <RefreshCw className="h-3 w-3 animate-spin" />
                                    {sub.status === 'judging' ? '评测中' : '排队中'}
                                  </span>
                                )}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2.5 font-mono text-slate-200">
                                {sub.score}/{sub.maxScore}
                              </td>
                              <td className="whitespace-nowrap px-3 py-2.5">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedSub(sub);
                                  }}
                                  className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] text-amber-300 hover:border-amber-500"
                                >
                                  <Code2 className="h-3 w-3" />
                                  <span>查代码</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Code & Case Viewer Pane */}
              {selectedSub && (
                <div className="flex flex-col overflow-hidden rounded-xl border border-amber-500/30 bg-slate-950 lg:col-span-6">
                  <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-100">
                        <span>
                          {selectedSub.studentName} ({selectedSub.studentNo})
                        </span>
                        <span className="font-mono text-amber-300">
                          {questionCodeMap.get(selectedSub.problemId) || selectedSub.problemId}
                        </span>
                        {selectedSub.verdict && (
                          <VerdictBadge verdict={selectedSub.verdict} size="sm" />
                        )}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                        得分 {selectedSub.score}/{selectedSub.maxScore} · 通过 {selectedSub.passed}/
                        {selectedSub.total} · 峰值 {selectedSub.maxTimeMs}ms /{' '}
                        {Math.round(selectedSub.maxMemoryKb / 1024)}MB
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleCopyCode(selectedSub.sourceCode)}
                        className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300 hover:border-amber-500 hover:text-amber-300"
                      >
                        {copiedCode ? (
                          <Check className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        <span>{copiedCode ? '已复制' : '复制源码'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedSub(null)}
                        className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 space-y-3 overflow-y-auto p-4">
                    {selectedSub.compileOutput && (
                      <div className="rounded-lg border border-rose-500/30 bg-rose-950/30 p-3">
                        <div className="mb-1 text-[11px] font-semibold text-rose-300">
                          编译输出 / 错误信息
                        </div>
                        <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-[11px] text-rose-200">
                          {selectedSub.compileOutput}
                        </pre>
                      </div>
                    )}

                    <div>
                      <div className="mb-1.5 text-[11px] font-semibold text-slate-400">
                        提交源码 ({selectedSub.language.toUpperCase()})
                      </div>
                      <pre className="max-h-80 overflow-auto rounded-lg border border-slate-800 bg-slate-900 p-3 font-mono text-xs leading-relaxed text-slate-100">
                        {selectedSub.sourceCode}
                      </pre>
                    </div>

                    {selectedSub.cases.length > 0 && (
                      <div>
                        <div className="mb-1.5 text-[11px] font-semibold text-slate-400">
                          分测试点评测详情 ({selectedSub.cases.length} 点)
                        </div>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                          {selectedSub.cases.map((c) => (
                            <div
                              key={c.caseId}
                              className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-[11px]"
                            >
                              <span className="font-mono text-slate-300">{c.caseId}</span>
                              <div className="flex items-center gap-1.5">
                                <VerdictBadge verdict={c.status} size="sm" />
                                <span className="font-mono text-slate-400">{c.timeMs}ms</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
