import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  ChapterSummary,
  CoverageReport,
  ProblemSummary,
  VerificationReport,
} from '@dsa/core';
import {
  AlertTriangle,
  CheckCircle2,
  Filter,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Target,
  XCircle,
} from 'lucide-react';

export interface CoveragePageProps {
  notify: (kind: 'success' | 'error' | 'info', msg: string) => void;
  onJumpToProblem?: (problemId: string) => void;
}

export function CoveragePage({
  notify,
  onJumpToProblem,
}: CoveragePageProps): JSX.Element {
  const [coverage, setCoverage] = useState<CoverageReport | null>(null);
  const [verifyReport, setVerifyReport] = useState<VerificationReport | null>(null);
  const [chapters, setChapters] = useState<ChapterSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters
  const [query, setQuery] = useState('');
  const [chapterFilter, setChapterFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'covered' | 'missing'>('all');
  const [minWeight, setMinWeight] = useState<number>(0);
  const [showIssues, setShowIssues] = useState(true);

  const loadData = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      else setLoading(true);
      try {
        const [cov, ver, chaps] = await Promise.all([
          window.dsaApi.adminGetCoverage(),
          window.dsaApi.adminVerifyBank(),
          window.dsaApi.listChapters(),
        ]);
        setCoverage(cov);
        setVerifyReport(ver);
        setChapters(chaps);
        if (isManual) {
          notify(
            ver.ok ? 'success' : 'info',
            `覆盖率与质量门禁已刷新：覆盖 ${cov.coveredCount}/${cov.totalKnowledgePoints}，校验通过 ${ver.passedProblems}/${ver.checkedProblems} 题`
          );
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        notify('error', `加载考纲覆盖率失败：${msg}`);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [notify]
  );

  useEffect(() => {
    void loadData(false);
  }, [loadData]);

  const chapterTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of chapters) {
      map.set(c.id, `${String(c.order).padStart(2, '0')} · ${c.title}`);
    }
    return map;
  }, [chapters]);

  const problemMap = useMemo(() => {
    const map = new Map<string, ProblemSummary>();
    for (const c of chapters) {
      for (const p of c.problems) {
        map.set(p.id, p);
      }
    }
    return map;
  }, [chapters]);

  const chapterBreakdown = useMemo(() => {
    if (!coverage) return [];
    const groups = new Map<
      string,
      { chapterId: string; title: string; covered: number; total: number }
    >();
    for (const item of coverage.items) {
      const ch = item.knowledgePoint.chapter;
      const existing = groups.get(ch) ?? {
        chapterId: ch,
        title: chapterTitleMap.get(ch) || ch,
        covered: 0,
        total: 0,
      };
      existing.total += 1;
      if (item.covered) existing.covered += 1;
      groups.set(ch, existing);
    }
    return Array.from(groups.values()).sort((a, b) => a.chapterId.localeCompare(b.chapterId));
  }, [coverage, chapterTitleMap]);

  const highWeightStats = useMemo(() => {
    if (!coverage) return { covered: 0, total: 0 };
    const high = coverage.items.filter((i) => i.knowledgePoint.exam_weight >= 4);
    return {
      covered: high.filter((i) => i.covered).length,
      total: high.length,
    };
  }, [coverage]);

  const filteredItems = useMemo(() => {
    if (!coverage) return [];
    const q = query.trim().toLowerCase();
    return coverage.items.filter((item) => {
      const kp = item.knowledgePoint;
      if (chapterFilter !== 'all' && kp.chapter !== chapterFilter) return false;
      if (statusFilter === 'covered' && !item.covered) return false;
      if (statusFilter === 'missing' && item.covered) return false;
      if (minWeight > 0 && kp.exam_weight < minWeight) return false;
      if (!q) return true;
      return (
        kp.id.toLowerCase().includes(q) ||
        kp.name.toLowerCase().includes(q) ||
        kp.chapter.toLowerCase().includes(q) ||
        kp.tags.some((t) => t.toLowerCase().includes(q)) ||
        kp.pitfalls.some((p) => p.toLowerCase().includes(q)) ||
        item.problemIds.some((pid) => pid.toLowerCase().includes(q))
      );
    });
  }, [coverage, query, chapterFilter, statusFilter, minWeight]);

  const errorCount = useMemo(
    () => verifyReport?.issues.filter((i) => i.level === 'error').length ?? 0,
    [verifyReport]
  );
  const warningCount = useMemo(
    () => verifyReport?.issues.filter((i) => i.level === 'warning').length ?? 0,
    [verifyReport]
  );

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900">
        <div className="flex items-center gap-3 text-sm text-slate-400">
          <RefreshCw className="h-5 w-5 animate-spin text-amber-400" />
          <span>正在分析大纲覆盖率并运行题库质量门禁...</span>
        </div>
      </div>
    );
  }

  const coveragePct = coverage ? Math.round(coverage.coverageRate * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Top Coverage Hero + Quality Gate KPIs */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/15 text-amber-400">
              <Target className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">考纲覆盖率与题库质量门禁</h2>
              <p className="text-xs text-slate-400">
                实时核对课程考纲知识点覆盖完整度与全量题目元数据/测试用例一致性
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={refreshing}
            onClick={() => void loadData(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/25 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? '正在重新检测...' : '重新检测覆盖率与门禁'}</span>
          </button>
        </div>

        {/* Big Overall Progress Bar */}
        {coverage && (
          <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="mb-2 flex items-baseline justify-between">
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-semibold text-slate-200">总考纲覆盖率</span>
                <span className="font-mono text-xs text-slate-400">
                  {coverage.coveredCount} / {coverage.totalKnowledgePoints} 个核心知识点已覆盖
                </span>
              </div>
              <span className="font-mono text-2xl font-bold text-amber-400">{coveragePct}%</span>
            </div>

            <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, coveragePct))}%` }}
              />
            </div>
          </div>
        )}

        {/* 3 KPI Summary Cards */}
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>题库质量门禁 (Verify)</span>
              {verifyReport?.ok ? (
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-rose-400" />
              )}
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span
                className={`text-lg font-bold ${
                  verifyReport?.ok ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {verifyReport?.ok ? '全部通过' : '存在阻塞错误'}
              </span>
              <span className="font-mono text-xs text-slate-400">
                {verifyReport
                  ? `${verifyReport.passedProblems}/${verifyReport.checkedProblems} 题合规`
                  : '—'}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-3 text-xs">
              <span className="text-rose-400">错误: {errorCount}</span>
              <span className="text-amber-400">警告: {warningCount}</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>高频必考知识点 (4-5★)</span>
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold text-slate-100">
                {highWeightStats.covered} / {highWeightStats.total}
              </span>
              <span className="text-xs text-emerald-400">
                {highWeightStats.total > 0
                  ? `${Math.round((highWeightStats.covered / highWeightStats.total) * 100)}%`
                  : '100%'}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">优先保障高频考点均有真题/练习题覆盖</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>待补齐知识点</span>
              <XCircle className="h-4 w-4 text-rose-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold text-rose-300">
                {coverage ? coverage.totalKnowledgePoints - coverage.coveredCount : 0}
              </span>
              <span className="text-xs text-slate-400">个知识点暂无关联题目</span>
            </div>
            <button
              type="button"
              onClick={() =>
                setStatusFilter((prev) => (prev === 'missing' ? 'all' : 'missing'))
              }
              className="mt-1 text-xs text-amber-400 underline-offset-2 hover:underline"
            >
              {statusFilter === 'missing' ? '显示全部知识点' : '点击仅筛选待补齐项 →'}
            </button>
          </div>
        </div>
      </section>

      {/* Quality Gate Issues Alert Box */}
      {verifyReport && verifyReport.issues.length > 0 && (
        <section className="rounded-2xl border border-rose-500/30 bg-rose-950/15 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-rose-300">
              <AlertTriangle className="h-4 w-4" />
              <span>
                质量门禁检测清单（{errorCount} 项错误，{warningCount} 项警告）
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowIssues((v) => !v)}
              className="text-xs text-slate-400 hover:text-slate-200"
            >
              {showIssues ? '收起' : '展开详情'}
            </button>
          </div>
          {showIssues && (
            <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
              {verifyReport.issues.map((issue, idx) => (
                <div
                  key={`${issue.problemId ?? 'global'}-${idx}`}
                  className={`flex items-start justify-between gap-3 rounded-lg border px-3 py-2 text-xs ${
                    issue.level === 'error'
                      ? 'border-rose-500/30 bg-rose-950/40 text-rose-200'
                      : 'border-amber-500/30 bg-amber-950/30 text-amber-200'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span
                      className={`mt-0.5 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        issue.level === 'error'
                          ? 'bg-rose-500/30 text-rose-200'
                          : 'bg-amber-500/30 text-amber-200'
                      }`}
                    >
                      {issue.level}
                    </span>
                    <div>
                      {issue.problemId && (
                        <span className="mr-2 font-mono font-semibold text-slate-100">
                          [{issue.problemId}]
                        </span>
                      )}
                      <span>{issue.message}</span>
                    </div>
                  </div>
                  {issue.problemId && onJumpToProblem && (
                    <button
                      type="button"
                      onClick={() => onJumpToProblem(issue.problemId!)}
                      className="shrink-0 rounded border border-slate-600 bg-slate-900 px-2 py-0.5 text-[11px] text-amber-300 hover:border-amber-400"
                    >
                      前往编辑
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Per-Chapter Breakdown Grid */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-100">分章节覆盖分布（点击章节快速筛选）</h3>
          {chapterFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setChapterFilter('all')}
              className="text-xs text-amber-400 hover:underline"
            >
              清除章节筛选
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {chapterBreakdown.map((ch) => {
            const pct = ch.total > 0 ? Math.round((ch.covered / ch.total) * 100) : 0;
            const active = chapterFilter === ch.chapterId;
            return (
              <button
                key={ch.chapterId}
                type="button"
                onClick={() =>
                  setChapterFilter((prev) => (prev === ch.chapterId ? 'all' : ch.chapterId))
                }
                className={`rounded-xl border p-3 text-left transition ${
                  active
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                }`}
              >
                <div className="truncate text-xs font-semibold text-slate-200" title={ch.title}>
                  {ch.title}
                </div>
                <div className="mt-2 flex items-center justify-between font-mono text-xs">
                  <span className={pct === 100 ? 'text-emerald-400' : 'text-amber-300'}>
                    {ch.covered}/{ch.total}
                  </span>
                  <span className="text-slate-400">{pct}%</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full ${
                      pct === 100 ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filterable Syllabus Knowledge Points Table */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-amber-400" />
            <h3 className="text-sm font-bold text-slate-100">
              考纲知识点明细表 ({filteredItems.length} / {coverage?.totalKnowledgePoints ?? 0})
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索知识点 / 标签 / 易错点..."
                className="w-56 rounded-lg border border-slate-700 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <select
              value={chapterFilter}
              onChange={(e) => setChapterFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
            >
              <option value="all">全部章节</option>
              {chapterBreakdown.map((ch) => (
                <option key={ch.chapterId} value={ch.chapterId}>
                  {ch.title}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'covered' | 'missing')}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
            >
              <option value="all">全部状态</option>
              <option value="covered">已覆盖</option>
              <option value="missing">待补齐（缺失）</option>
            </select>

            <select
              value={minWeight}
              onChange={(e) => setMinWeight(Number(e.target.value))}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
            >
              <option value={0}>全部权重</option>
              <option value={4}>4★ 及以上高频</option>
              <option value={5}>仅 5★ 核心必考</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="min-w-full divide-y divide-slate-800 text-left text-xs">
            <thead className="bg-slate-950/90 uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">知识点 ID / 章节</th>
                <th className="px-4 py-3 font-semibold">名称与标签</th>
                <th className="px-4 py-3 font-semibold">考纲权重</th>
                <th className="px-4 py-3 font-semibold">状态</th>
                <th className="px-4 py-3 font-semibold">高频易错点 (Pitfalls)</th>
                <th className="px-4 py-3 font-semibold">关联题目</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-slate-900/40">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    没有匹配的考纲知识点
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const kp = item.knowledgePoint;
                  return (
                    <tr
                      key={kp.id}
                      className={`align-top transition hover:bg-slate-800/40 ${
                        !item.covered ? 'bg-rose-950/10' : ''
                      }`}
                    >
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="font-mono font-semibold text-amber-300">{kp.id}</div>
                        <div className="mt-1 text-[11px] text-slate-500">
                          {chapterTitleMap.get(kp.chapter) || kp.chapter}
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <div className="text-sm font-semibold text-slate-100">{kp.name}</div>
                        {kp.tags.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {kp.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-0.5" title={`权重 ${kp.exam_weight}/5`}>
                          {[1, 2, 3, 4, 5].map((starIdx) => (
                            <Star
                              key={starIdx}
                              className={`h-3.5 w-3.5 ${
                                starIdx <= kp.exam_weight
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-700'
                              }`}
                            />
                          ))}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        {item.covered ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" />
                            已覆盖
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-medium text-rose-300">
                            <XCircle className="h-3 w-3" />
                            缺失
                          </span>
                        )}
                      </td>

                      <td className="max-w-xs px-4 py-3">
                        {kp.pitfalls.length === 0 ? (
                          <span className="text-slate-500">—</span>
                        ) : (
                          <ul className="space-y-1 text-slate-300">
                            {kp.pitfalls.map((pit, i) => (
                              <li key={i} className="flex items-start gap-1.5 leading-snug">
                                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400/70" />
                                <span>{pit}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        {item.problemIds.length === 0 ? (
                          <span className="text-rose-400/80">暂无题目</span>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {item.problemIds.map((pid) => {
                              const prob = problemMap.get(pid);
                              const label = prob ? `${prob.code} ${prob.title}` : pid;
                              return (
                                <button
                                  key={pid}
                                  type="button"
                                  disabled={!onJumpToProblem}
                                  onClick={() => onJumpToProblem?.(pid)}
                                  title={pid}
                                  className="rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-[11px] text-slate-200 transition hover:border-amber-500/60 hover:text-amber-300 disabled:cursor-default"
                                >
                                  {label}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
