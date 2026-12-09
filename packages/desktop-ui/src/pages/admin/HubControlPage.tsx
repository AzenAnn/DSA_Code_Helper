import React, { useEffect, useMemo, useState } from 'react';
import type {
  CampusExamDetail,
  CampusNotice,
  CampusServerStatus,
  CampusStudent,
} from '@dsa/core';
import {
  Activity,
  Check,
  Clock,
  Copy,
  Cpu,
  Megaphone,
  Play,
  Radio,
  RefreshCw,
  Search,
  Send,
  Server,
  Square,
  Trophy,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';

export interface HubControlPageProps {
  serverStatus: CampusServerStatus | null;
  students: CampusStudent[];
  exams: CampusExamDetail[];
  notices: CampusNotice[];
  onStatusChange: (status: CampusServerStatus) => void;
  onRefreshAll: () => Promise<void>;
  onNoticeCreated: (notice: CampusNotice) => void;
  notify: (kind: 'success' | 'error' | 'info', msg: string) => void;
}

const BROADCAST_PRESETS = [
  {
    label: '剩余15分钟提醒',
    title: '考试倒计时提醒',
    message: '距离本场考试结束还有 15 分钟，请各位同学抓紧时间完善并提交代码。',
  },
  {
    label: '检查提交记录',
    title: '请确认最终提交状态',
    message: '请同学们检查每一道题目的最新评测状态与得分，以最高分/最终评测记录为准。',
  },
  {
    label: '纪律提醒',
    title: '考场纪律重申',
    message: '上机考试期间请独立作答，严禁交头接耳或使用外部通讯工具。',
  },
];

function formatTime(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function formatDateTime(iso?: string): string {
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

function formatRelative(iso?: string): string {
  if (!iso) return '—';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 10) return '刚刚';
  if (diffSec < 60) return `${diffSec} 秒前`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} 分钟前`;
  const diffHr = Math.floor(diffMin / 60);
  return `${diffHr} 小时前`;
}

function noticeTypeBadge(type: CampusNotice['type']): { label: string; cls: string } {
  switch (type) {
    case 'broadcast':
      return { label: '全场广播', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' };
    case 'exam_published':
      return { label: '考试发布', cls: 'bg-sky-500/15 text-sky-300 border-sky-500/30' };
    case 'exam_started':
      return { label: '考试开始', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' };
    case 'exam_extended':
      return { label: '考试延时', cls: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' };
    case 'exam_ended':
      return { label: '考试收卷', cls: 'bg-rose-500/15 text-rose-300 border-rose-500/30' };
    case 'bank_updated':
      return { label: '题库推送', cls: 'bg-purple-500/15 text-purple-300 border-purple-500/30' };
    default:
      return { label: '系统通知', cls: 'bg-slate-700/60 text-slate-300 border-slate-600' };
  }
}

export function HubControlPage({
  serverStatus,
  students,
  exams,
  notices,
  onStatusChange,
  onRefreshAll,
  onNoticeCreated,
  notify,
}: HubControlPageProps): JSX.Element {
  const [serverName, setServerName] = useState<string>(
    serverStatus?.name || '数据结构期末上机考场'
  );
  const [port, setPort] = useState<number>(serverStatus?.port || 8765);
  const [workerConcurrency, setWorkerConcurrency] = useState<number>(
    serverStatus?.workerConcurrency || 4
  );
  const [toggling, setToggling] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  // Broadcast state
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');
  const [noticeExamId, setNoticeExamId] = useState('');
  const [sendingNotice, setSendingNotice] = useState(false);

  // Student list filters
  const [studentQuery, setStudentQuery] = useState('');
  const [onlyOnline, setOnlyOnline] = useState(false);
  const [refreshingStudents, setRefreshingStudents] = useState(false);

  const isRunning = Boolean(serverStatus?.running);

  useEffect(() => {
    if (serverStatus) {
      if (serverStatus.name) setServerName(serverStatus.name);
      if (serverStatus.port) setPort(serverStatus.port);
      if (serverStatus.workerConcurrency) {
        setWorkerConcurrency(serverStatus.workerConcurrency);
      }
    }
  }, [serverStatus?.running, serverStatus?.name, serverStatus?.port, serverStatus?.workerConcurrency]);

  const handleToggleServer = async () => {
    setToggling(true);
    try {
      if (isRunning) {
        const next = await window.dsaApi.adminStopServer();
        onStatusChange(next);
        notify('info', '校园网服务已停止，在线连接已断开');
      } else {
        const safePort = Math.min(65535, Math.max(1024, Math.floor(Number(port) || 8765)));
        const safeWorkers = Math.min(8, Math.max(1, Math.floor(Number(workerConcurrency) || 4)));
        const next = await window.dsaApi.adminStartServer({
          name: serverName.trim() || '数据结构期末上机考场',
          port: safePort,
          workerConcurrency: safeWorkers,
        });
        onStatusChange(next);
        notify('success', `校园网服务已启动，监听端口 ${next.port}`);
        await onRefreshAll();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      notify('error', `${isRunning ? '停止' : '启动'}校园网服务失败：${msg}`);
    } finally {
      setToggling(false);
    }
  };

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      notify('success', `已复制局域网地址：${url}`);
      setTimeout(() => setCopiedUrl((prev) => (prev === url ? null : prev)), 2000);
    } catch {
      notify('error', '复制失败，请手动选中复制');
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isRunning) {
      notify('error', '请先开启校园网服务后再发送广播');
      return;
    }
    if (!noticeTitle.trim() || !noticeMessage.trim()) {
      notify('error', '请填写广播标题和广播内容');
      return;
    }
    setSendingNotice(true);
    try {
      const created = await window.dsaApi.adminBroadcast({
        title: noticeTitle.trim(),
        message: noticeMessage.trim(),
        examId: noticeExamId || undefined,
      });
      onNoticeCreated(created);
      setNoticeTitle('');
      setNoticeMessage('');
      notify('success', '全场广播已实时推送至所有在线同学');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      notify('error', `发送广播失败：${msg}`);
    } finally {
      setSendingNotice(false);
    }
  };

  const handleRefreshList = async () => {
    setRefreshingStudents(true);
    try {
      await onRefreshAll();
    } finally {
      setRefreshingStudents(false);
    }
  };

  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    return [...students]
      .filter((s) => {
        if (onlyOnline && !s.online) return false;
        if (!q) return true;
        return (
          s.studentNo.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          (s.className || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (Boolean(a.online) !== Boolean(b.online)) return a.online ? -1 : 1;
        return (b.lastSeenAt || '').localeCompare(a.lastSeenAt || '');
      });
  }, [students, studentQuery, onlyOnline]);

  const activeExamCount =
    serverStatus?.activeExamCount ?? exams.filter((e) => e.status === 'running').length;
  const onlineCount =
    serverStatus?.onlineStudents ?? students.filter((s) => s.online).length;
  const totalStudents = serverStatus?.totalStudents ?? students.length;
  const queuePending = serverStatus?.queuePending ?? 0;
  const queueActive = serverStatus?.queueActive ?? 0;

  return (
    <div className="space-y-6">
      {/* Hero Server Control Card */}
      <section
        className={`relative overflow-hidden rounded-2xl border p-6 transition-all ${
          isRunning
            ? 'border-amber-500/40 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/25 shadow-lg shadow-amber-950/20'
            : 'border-slate-800 bg-slate-900'
        }`}
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex-1 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
                  isRunning
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                    : 'border-slate-700 bg-slate-800 text-slate-400'
                }`}
              >
                <Server className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-lg font-bold text-slate-100">校园网考场与题库中枢</h2>
                  {isRunning ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                      服务运行中
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-400">
                      <span className="h-2 w-2 rounded-full bg-slate-500" />
                      已停止
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  启动后同学端可通过局域网自动发现或直连地址接入考场、同步题库与实时提交判题
                </p>
              </div>
            </div>

            {/* Config fields */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">
                  考场 / 服务器名称
                </span>
                <input
                  type="text"
                  value={serverName}
                  disabled={isRunning || toggling}
                  onChange={(e) => setServerName(e.target.value)}
                  placeholder="例如：数据结构期末上机考场"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">
                  监听端口 (HTTP / WS)
                </span>
                <input
                  type="number"
                  min={1024}
                  max={65535}
                  value={port}
                  disabled={isRunning || toggling}
                  onChange={(e) => setPort(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 font-mono text-sm text-slate-100 focus:border-amber-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                />
              </label>

              <label className="block">
                <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-400">
                  <span>判题并发 Worker 数</span>
                  <span className="font-mono font-semibold text-amber-400">
                    {workerConcurrency} 线程
                  </span>
                </div>
                <div className="flex h-[38px] items-center gap-3 rounded-lg border border-slate-700 bg-slate-950/80 px-3">
                  <input
                    type="range"
                    min={1}
                    max={8}
                    step={1}
                    value={workerConcurrency}
                    disabled={isRunning || toggling}
                    onChange={(e) => setWorkerConcurrency(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-amber-500 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  <span className="w-4 text-right font-mono text-xs text-slate-300">
                    {workerConcurrency}
                  </span>
                </div>
              </label>
            </div>
          </div>

          {/* Primary Start / Stop CTA */}
          <div className="flex shrink-0 flex-col items-stretch gap-2 lg:w-60">
            <button
              type="button"
              disabled={toggling}
              onClick={handleToggleServer}
              className={`flex items-center justify-center gap-2.5 rounded-xl px-5 py-4 text-sm font-bold shadow-lg transition-all active:scale-[0.99] disabled:opacity-60 ${
                isRunning
                  ? 'border border-rose-500/40 bg-gradient-to-r from-rose-600 to-red-600 text-white hover:from-rose-500 hover:to-red-500 shadow-rose-950/40'
                  : 'border border-amber-400/40 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 hover:from-amber-400 hover:to-orange-400 shadow-amber-950/40'
              }`}
            >
              {toggling ? (
                <RefreshCw className="h-5 w-5 animate-spin" />
              ) : isRunning ? (
                <Square className="h-5 w-5 fill-current" />
              ) : (
                <Play className="h-5 w-5 fill-current" />
              )}
              <span>
                {toggling
                  ? isRunning
                    ? '正在停止服务...'
                    : '正在启动服务...'
                  : isRunning
                  ? '停止服务'
                  : '一键开启校园网服务'}
              </span>
            </button>

            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
              {isRunning ? (
                <>
                  <Wifi className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-300">已开启局域网自动发现</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5 text-slate-500" />
                  <span>启动后自动开启 UDP 广播发现</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Running LAN URLs strip */}
        {isRunning && serverStatus && (
          <div className="mt-5 rounded-xl border border-amber-500/25 bg-slate-950/75 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                <Radio className="h-4 w-4 animate-pulse" />
                <span>学生端校园网接入地址（点击复制分发给同学）</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span>
                  题库版本：<strong className="font-mono text-slate-200">{serverStatus.bankVersion}</strong>
                </span>
                {serverStatus.startedAt && (
                  <span>
                    启动于：<strong className="font-mono text-slate-200">{formatTime(serverStatus.startedAt)}</strong>
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {(serverStatus.urls.length > 0
                ? serverStatus.urls
                : [`http://127.0.0.1:${serverStatus.port}`]
              ).map((url) => {
                const isCopied = copiedUrl === url;
                return (
                  <button
                    key={url}
                    type="button"
                    onClick={() => handleCopyUrl(url)}
                    className="group inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-sm text-amber-200 transition hover:border-amber-500/60 hover:bg-slate-800"
                  >
                    <span>{url}</span>
                    {isCopied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-slate-400 group-hover:text-amber-300" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 4 Live Telemetry Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">在线同学数</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-slate-100">{onlineCount}</span>
            <span className="text-xs text-emerald-400">人实时在线</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">注册总人数</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400">
              <Activity className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-slate-100">{totalStudents}</span>
            <span className="text-xs text-slate-400">累计签到接入</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">待判 / 正在判题队列</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
              <Cpu className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-amber-300">{queuePending}</span>
            <span className="text-sm text-slate-500">/</span>
            <span className="font-mono text-2xl font-bold text-slate-100">{queueActive}</span>
            <span className="text-xs text-slate-400">
              (并发上限 {serverStatus?.workerConcurrency ?? workerConcurrency})
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">进行中考试数</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400">
              <Trophy className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-slate-100">{activeExamCount}</span>
            <span className="text-xs text-slate-400">场正在监考</span>
          </div>
        </div>
      </section>

      {/* Broadcast Panel + Notice Log */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Broadcast Form */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
                <Megaphone className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-100">全场即时广播面板</h3>
                <p className="text-xs text-slate-400">
                  向所有已连接校园网的同学桌面弹窗推送实时通知
                </p>
              </div>
            </div>
          </div>

          {/* Preset Quick-fill Chips */}
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">常用模板：</span>
            {BROADCAST_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setNoticeTitle(preset.title);
                  setNoticeMessage(preset.message);
                }}
                className="rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs text-slate-300 transition hover:border-amber-500/50 hover:text-amber-300"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSendBroadcast} className="space-y-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-400">广播标题</span>
                <input
                  type="text"
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  placeholder="例如：重要提醒 / 题目勘误"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-400">
                  关联考试（可选）
                </span>
                <select
                  value={noticeExamId}
                  onChange={(e) => setNoticeExamId(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                >
                  <option value="">全场广播（不关联特定考试）</option>
                  {exams.map((exam) => (
                    <option key={exam.id} value={exam.id}>
                      [{exam.status === 'running' ? '进行中' : exam.status === 'scheduled' ? '未开始' : '已结束'}] {exam.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-400">广播正文</span>
              <textarea
                rows={3}
                value={noticeMessage}
                onChange={(e) => setNoticeMessage(e.target.value)}
                placeholder="输入要推送给全部在线同学的通知内容..."
                className="w-full resize-none rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </label>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-slate-500">
                {isRunning
                  ? `当前可触达 ${onlineCount} 名在线同学`
                  : '服务未运行，请先开启校园网服务'}
              </span>
              <button
                type="submit"
                disabled={!isRunning || sendingNotice || !noticeTitle.trim() || !noticeMessage.trim()}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                <span>{sendingNotice ? '推送中...' : '立即推送给全部在线同学'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Recent Broadcast Log */}
        <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900 p-5 xl:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-100">近期广播与系统公告记录</h3>
            <span className="rounded-full bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-400">
              {notices.length} 条
            </span>
          </div>

          <div className="max-h-72 flex-1 space-y-2.5 overflow-y-auto pr-1">
            {notices.length === 0 ? (
              <div className="flex h-44 flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 text-xs text-slate-500">
                <Megaphone className="mb-2 h-6 w-6 opacity-40" />
                <span>暂无广播记录</span>
              </div>
            ) : (
              notices.slice(0, 20).map((notice) => {
                const badge = noticeTypeBadge(notice.type);
                return (
                  <div
                    key={notice.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/70 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        <span className="text-xs font-semibold text-slate-100">
                          {notice.title}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-slate-500">
                        {formatTime(notice.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-300">
                      {notice.message}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Online Students Table */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-amber-400" />
            <div>
              <h3 className="text-sm font-bold text-slate-100">在线同学与签到监控列表</h3>
              <p className="text-xs text-slate-400">
                实时追踪校园网接入学生的在线状态与心跳活跃时间
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={studentQuery}
                onChange={(e) => setStudentQuery(e.target.value)}
                placeholder="搜索学号 / 姓名 / 班级..."
                className="w-52 rounded-lg border border-slate-700 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={onlyOnline}
                onChange={(e) => setOnlyOnline(e.target.checked)}
                className="accent-amber-500"
              />
              <span>仅看在线</span>
            </label>

            <button
              type="button"
              onClick={handleRefreshList}
              disabled={refreshingStudents}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-amber-500/50 hover:text-amber-300 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshingStudents ? 'animate-spin' : ''}`} />
              <span>刷新</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="min-w-full divide-y divide-slate-800 text-left text-sm">
            <thead className="bg-slate-950/90 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">学号</th>
                <th className="px-4 py-3 font-semibold">姓名</th>
                <th className="px-4 py-3 font-semibold">班级</th>
                <th className="px-4 py-3 font-semibold">在线状态</th>
                <th className="px-4 py-3 font-semibold">最近活跃时间</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-slate-900/50">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-xs text-slate-500">
                    {students.length === 0
                      ? isRunning
                        ? '尚无同学连接校园网服务器，等待同学端接入...'
                        : '校园网服务未启动，开启后同学连接记录将在此实时显示'
                      : '没有符合筛选条件的同学'}
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student.id} className="transition hover:bg-slate-800/40">
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-medium text-amber-200">
                      {student.studentNo}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-slate-100">
                      {student.name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-300">
                      {student.className || '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {student.online ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          在线
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
                          离线
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1.5 font-mono">
                        <Clock className="h-3.5 w-3.5 text-slate-500" />
                        <span>{formatDateTime(student.lastSeenAt)}</span>
                        <span className="text-slate-500">({formatRelative(student.lastSeenAt)})</span>
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
