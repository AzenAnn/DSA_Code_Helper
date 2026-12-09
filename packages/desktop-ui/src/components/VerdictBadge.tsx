import React from 'react';
import type { Difficulty, Verdict } from '@dsa/core';

export type ExtendedVerdict = Verdict | 'OK' | 'pending' | 'judging' | 'finished';

interface VerdictBadgeProps {
  verdict: ExtendedVerdict;
  size?: 'xs' | 'sm' | 'md';
  showFullLabel?: boolean;
  className?: string;
}

const VERDICT_META: Record<
  ExtendedVerdict,
  { short: string; label: string; style: string; dot: string }
> = {
  AC: {
    short: 'AC',
    label: 'Accepted',
    style: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    dot: 'bg-emerald-400',
  },
  OK: {
    short: 'OK',
    label: '运行成功',
    style: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    dot: 'bg-emerald-400',
  },
  WA: {
    short: 'WA',
    label: 'Wrong Answer',
    style: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    dot: 'bg-rose-400',
  },
  TLE: {
    short: 'TLE',
    label: 'Time Limit',
    style: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    dot: 'bg-amber-400',
  },
  MLE: {
    short: 'MLE',
    label: 'Memory Limit',
    style: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
    dot: 'bg-orange-400',
  },
  RE: {
    short: 'RE',
    label: 'Runtime Error',
    style: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
    dot: 'bg-purple-400',
  },
  OLE: {
    short: 'OLE',
    label: 'Output Limit',
    style: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
    dot: 'bg-yellow-400',
  },
  CE: {
    short: 'CE',
    label: 'Compile Error',
    style: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    dot: 'bg-sky-400',
  },
  SE: {
    short: 'SE',
    label: 'System Error',
    style: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
    dot: 'bg-slate-400',
  },
  pending: {
    short: '排队中',
    label: '等待评测',
    style: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
    dot: 'bg-slate-400 animate-pulse',
  },
  judging: {
    short: '评测中',
    label: '正在评测',
    style: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    dot: 'bg-blue-400 animate-pulse',
  },
  finished: {
    short: '已完成',
    label: '评测完成',
    style: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    dot: 'bg-emerald-400',
  },
};

export function VerdictBadge({
  verdict,
  size = 'sm',
  showFullLabel = false,
  className = '',
}: VerdictBadgeProps): JSX.Element {
  const meta = VERDICT_META[verdict] || VERDICT_META.SE;
  const sizeCls =
    size === 'xs'
      ? 'px-1.5 py-0.5 text-[11px] gap-1'
      : size === 'md'
        ? 'px-2.5 py-1 text-xs gap-1.5'
        : 'px-2 py-0.5 text-xs gap-1.5';

  return (
    <span
      className={`inline-flex items-center font-mono font-semibold rounded-md border whitespace-nowrap ${meta.style} ${sizeCls} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
      <span>{meta.short}</span>
      {showFullLabel && meta.label !== meta.short && (
        <span className="font-sans font-normal opacity-85">· {meta.label}</span>
      )}
    </span>
  );
}

interface DifficultyBadgeProps {
  difficulty: Difficulty | string;
  size?: 'xs' | 'sm';
  className?: string;
}

const DIFFICULTY_META: Record<string, { label: string; style: string }> = {
  easy: {
    label: '简单',
    style: 'bg-emerald-500/12 text-emerald-400 border-emerald-500/25',
  },
  medium: {
    label: '中等',
    style: 'bg-amber-500/12 text-amber-400 border-amber-500/25',
  },
  hard: {
    label: '困难',
    style: 'bg-rose-500/12 text-rose-400 border-rose-500/25',
  },
};

export function DifficultyBadge({
  difficulty,
  size = 'sm',
  className = '',
}: DifficultyBadgeProps): JSX.Element {
  const key = String(difficulty).toLowerCase();
  const meta = DIFFICULTY_META[key] || {
    label: String(difficulty),
    style: 'bg-slate-500/15 text-slate-400 border-slate-500/25',
  };
  const sizeCls = size === 'xs' ? 'px-1.5 py-0.5 text-[11px]' : 'px-2 py-0.5 text-xs';
  return (
    <span
      className={`inline-flex items-center font-medium rounded-md border whitespace-nowrap ${meta.style} ${sizeCls} ${className}`}
    >
      {meta.label}
    </span>
  );
}
