import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Code2,
  Filter,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { ChapterSummary, Syllabus, UserProgress } from '@dsa/core';
import type { CampusConnectionState } from '../../types/dsaApi';
import { DifficultyBadge, VerdictBadge } from '../../components/VerdictBadge';
import { MarkdownView } from '../../components/MarkdownView';

interface ProblemBankPageProps {
  campusState: CampusConnectionState | null;
  bankRefreshKey: number;
  onOpenProblem: (problemId: string) => void;
  onBankSynced: () => void;
  onNotify: (type: 'info' | 'success' | 'warning' | 'error', title: string, message?: string) => void;
}

export const ProblemBankPage: React.FC<ProblemBankPageProps> = ({
  campusState,
  bankRefreshKey,
  onOpenProblem,
  onBankSynced,
  onNotify,
}) => {
  const [chapters, setChapters] = useState<ChapterSummary[]>([]);
  const [syllabus, setSyllabus] = useState<Syllabus | null>(null);
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const [query, setQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unaccepted' | 'accepted'>('all');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  // Chapter notes drawer
  const [notesDrawer, setNotesDrawer] = useState<{
    chapterId: string;
    title: string;
    content: string;
    loading: boolean;
  } | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      window.dsaApi.listChapters().catch(() => [] as ChapterSummary[]),
      window.dsaApi.getSyllabus().catch(() => null),
      window.dsaApi.getProgress().catch(() => null),
    ]).then(([ch, syl, prog]) => {
      if (!active) return;
      setChapters(ch);
      setSyllabus(syl);
      setProgress(prog);
      setExpanded((prev) => {
        if (Object.keys(prev).length > 0) return prev;
        const init: Record<string, boolean> = {};
        ch.forEach((c, idx) => {
          init[c.id] = idx < 3;
        });
        return init;
      });
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [bankRefreshKey]);

  const kpNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const kp of syllabus?.knowledge_points || []) {
      map.set(kp.id, kp.name);
    }
    return map;
  }, [syllabus]);

  const handleSyncBank = async () => {
    setSyncing(true);
    try {
      const report = campusState?.connected
        ? await window.dsaApi.campusSyncBank()
        : await window.dsaApi.syncBankNow();
      onBankSynced();
      const summary = `版本 ${report.previousVersion} → ${report.currentVersion}｜新增 ${report.addedProblems.length} 题，更新 ${report.updatedProblems.length} 题`;
      onNotify('success', '题库同步完成', summary);
    } catch (err) {
      onNotify('error', '题库同步失败', String(err));
    } finally {
      setSyncing(false);
    }
  };

  const openChapterNotes = async (ch: ChapterSummary) => {
    setNotesDrawer({ chapterId: ch.id, title: ch.title, content: '', loading: true });
    try {
      const res = await window.dsaApi.getChapterNotes(ch.id);
      setNotesDrawer({
        chapterId: ch.id,
        title: res.title || ch.title,
        content: res.content || '> 本章暂无模板笔记。',
        loading: false,
      });
    } catch {
      setNotesDrawer({
        chapterId: ch.id,
        title: ch.title,
        content: '> 本章暂未找到模板笔记文件。',
        loading: false,
      });
    }
  };

  const toggleChapter = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    return chapters
      .map((ch) => {
        const chapterMatched =
          !q || ch.title.toLowerCase().includes(q) || ch.description.toLowerCase().includes(q);

        const problems = ch.problems.filter((p) => {
          const entry = progress?.problems[p.id];
          const isAc = entry?.status === 'accepted';

          if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
          if (statusFilter === 'accepted' && !isAc) return false;
          if (statusFilter === 'unaccepted' && isAc) return false;

          if (!q || chapterMatched) return true;
          const kpText = p.knowledgePoints
            .map((id) => `${id} ${kpNameMap.get(id) || ''}`)
            .join(' ')
            .toLowerCase();
          return (
            p.code.toLowerCase().includes(q) ||
            p.title.toLowerCase().includes(q) ||
            kpText.includes(q)
          );
        });

        return { ...ch, filteredProblems: problems };
      })
      .filter((ch) => ch.filteredProblems.length > 0 || (!q && difficultyFilter === 'all' && statusFilter === 'all'));
  }, [chapters, query, difficultyFilter, statusFilter, progress, kpNameMap]);

  const totalCount = useMemo(
    () => chapters.reduce((acc, c) => acc + c.problems.length, 0),
    [chapters]
  );
  const totalAc = useMemo(() => {
    if (!progress) return 0;
    return Object.values(progress.problems).filter((p) => p.status === 'accepted').length;
  }, [progress]);

  const expandAll = () => {
    const next: Record<string, boolean> = {};
    chapters.forEach((c) => {
      next[c.id] = true;
    });
    setExpanded(next);
  };

  const collapseAll = () => {
    const next: Record<string, boolean> = {};
    chapters.forEach((c) => {
      next[c.id] = false;
    });
    setExpanded(next);
  };

  return (
    <div className="h-full flex flex-col min-h-0">
      {/* Top Toolbar */}
      <div className="shrink-0 px-6 py-4 border-b border-default bg-surface/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-bold text-primary">题库练习</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
              {totalAc} / {totalCount} AC
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search */}
            <div className="relative flex-1 sm:flex-none sm:w-64">
              <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索题号、标题、知识点…"
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-subtle border border-default text-xs text-primary placeholder:text-muted focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Difficulty Filter */}
            <div className="inline-flex items-center gap-1 rounded-xl bg-subtle p-1 border border-default text-xs">
              <Filter className="w-3 h-3 text-muted ml-1.5 mr-0.5" />
              {(
                [
                  { id: 'all', label: '全部难度' },
                  { id: 'easy', label: '简单' },
                  { id: 'medium', label: '中等' },
                  { id: 'hard', label: '困难' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDifficultyFilter(opt.id)}
                  className={`px-2.5 py-1 rounded-lg transition font-medium ${
                    difficultyFilter === opt.id
                      ? 'bg-surface text-primary shadow-sm'
                      : 'text-secondary hover:text-primary'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Status Filter */}
            <div className="inline-flex items-center gap-1 rounded-xl bg-subtle p-1 border border-default text-xs">
              {(
                [
                  { id: 'all', label: '全部' },
                  { id: 'unaccepted', label: '未通过' },
                  { id: 'accepted', label: '已 AC' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStatusFilter(opt.id)}
                  className={`px-2.5 py-1 rounded-lg transition font-medium ${
                    statusFilter === opt.id
                      ? 'bg-surface text-primary shadow-sm'
                      : 'text-secondary hover:text-primary'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Sync Button */}
            <button
              type="button"
              onClick={handleSyncBank}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition shadow-sm"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? '同步中…' : '一键同步最新题库'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Chapter Cards List */}
      <div className="flex-1 overflow-y-auto px-6 py-5">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>
              共 {filteredChapters.length} 个章节 ·{' '}
              {filteredChapters.reduce((a, c) => a + c.filteredProblems.length, 0)} 道匹配题目
            </span>
            <div className="flex items-center gap-3">
              <button type="button" onClick={expandAll} className="hover:text-primary transition">
                全部展开
              </button>
              <span>·</span>
              <button type="button" onClick={collapseAll} className="hover:text-primary transition">
                全部折叠
              </button>
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-sm text-secondary">正在加载章节题库…</div>
          ) : filteredChapters.length === 0 ? (
            <div className="glass-card rounded-2xl py-16 text-center space-y-2">
              <Sparkles className="w-8 h-8 text-muted mx-auto" />
              <div className="text-sm font-medium text-primary">没有找到符合条件的题目</div>
              <p className="text-xs text-muted">试试清除关键词或切换难度 / 状态筛选</p>
            </div>
          ) : (
            filteredChapters.map((ch) => {
              const isOpen = Boolean(query.trim()) || Boolean(expanded[ch.id]);
              const chTotal = ch.problems.length;
              const chAc = ch.problems.filter(
                (p) => progress?.problems[p.id]?.status === 'accepted'
              ).length;
              const pct = chTotal > 0 ? Math.round((chAc / chTotal) * 100) : 0;

              return (
                <div
                  key={ch.id}
                  className="glass-card rounded-2xl overflow-hidden transition-all"
                >
                  {/* Chapter Header */}
                  <div
                    onClick={() => toggleChapter(ch.id)}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-subtle/40 transition"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="mt-0.5 text-muted">
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-blue-500/15 text-blue-400 border border-blue-500/25">
                            CH {String(ch.order).padStart(2, '0')}
                          </span>
                          <h2 className="text-base font-semibold text-primary">{ch.title}</h2>
                        </div>
                        {ch.description && (
                          <p className="text-xs text-secondary mt-1 line-clamp-1">
                            {ch.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-3 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-1.5 rounded-full bg-subtle overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-400 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs text-secondary w-14 text-right">
                          {chAc}/{chTotal} AC
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => openChapterNotes(ch)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-subtle hover:bg-blue-600/15 text-primary hover:text-blue-400 border border-default text-xs font-medium transition"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                        <span>本章模板笔记</span>
                      </button>
                    </div>
                  </div>

                  {/* Problems List */}
                  {isOpen && (
                    <div className="border-t border-default divide-y divide-[var(--border-default)]">
                      {ch.filteredProblems.map((p) => {
                        const entry = progress?.problems[p.id];
                        const isAc = entry?.status === 'accepted';
                        return (
                          <div
                            key={p.id}
                            onClick={() => onOpenProblem(p.id)}
                            className="px-5 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-subtle/35 cursor-pointer transition group"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="shrink-0">
                                {isAc ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                ) : entry?.lastVerdict ? (
                                  <VerdictBadge verdict={entry.lastVerdict} size="xs" />
                                ) : (
                                  <Circle className="w-4 h-4 text-muted/50" />
                                )}
                              </div>
                              <span className="font-mono text-xs font-semibold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded shrink-0">
                                {p.code}
                              </span>
                              <span className="text-sm font-medium text-primary group-hover:text-blue-400 transition truncate">
                                {p.title}
                              </span>
                              <DifficultyBadge difficulty={p.difficulty} size="xs" />
                              <span className="px-1.5 py-0.5 rounded text-[11px] font-medium bg-subtle text-secondary border border-default shrink-0">
                                {p.judgeMode === 'function' ? '函数题' : '标准IO'}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 flex-wrap justify-end shrink-0">
                              <div className="hidden xl:flex items-center gap-1.5">
                                {p.knowledgePoints.slice(0, 2).map((kpId) => (
                                  <span
                                    key={kpId}
                                    className="px-2 py-0.5 rounded-md text-[11px] bg-subtle/80 text-muted border border-default max-w-[140px] truncate"
                                    title={kpNameMap.get(kpId) || kpId}
                                  >
                                    {kpNameMap.get(kpId) || kpId}
                                  </span>
                                ))}
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenProblem(p.id);
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-subtle group-hover:bg-accent group-hover:text-white text-primary border border-default group-hover:border-transparent text-xs font-medium transition"
                              >
                                <Play className="w-3 h-3" />
                                <span>{isAc ? '再练一次' : '开始做题'}</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Chapter Notes Slide-Over Drawer */}
      {notesDrawer && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex justify-end"
          onClick={() => setNotesDrawer(null)}
        >
          <div
            className="w-full max-w-3xl h-full bg-surface border-l border-strong shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-default flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-blue-500/15 text-blue-400 flex items-center justify-center shrink-0">
                  <Code2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-blue-400">CHAPTER TEMPLATES</div>
                  <h3 className="text-base font-semibold text-primary truncate">
                    {notesDrawer.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNotesDrawer(null)}
                className="p-2 rounded-lg hover:bg-subtle text-secondary hover:text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-7 py-6">
              {notesDrawer.loading ? (
                <div className="py-16 flex items-center justify-center gap-2 text-sm text-secondary">
                  <div className="w-5 h-5 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
                  <span>正在加载本章模板与考点笔记…</span>
                </div>
              ) : (
                <MarkdownView content={notesDrawer.content} />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
