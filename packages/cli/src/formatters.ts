import {
  CaseJudgeResult,
  ChapterSummary,
  CoverageReport,
  Difficulty,
  JudgeEvent,
  JudgeSummary,
  KnowledgeMastery,
  LanguageId,
  ProblemDetail,
  ProblemProgressEntry,
  SyncCheckResult,
  SyncDiffReport,
  UserProgress,
  Verdict,
  VerificationReport,
} from '@dsa/core';

let colorEnabled = !process.env.NO_COLOR;

export function setColorEnabled(enabled: boolean): void {
  colorEnabled = enabled;
}

export function isColorEnabled(): boolean {
  return colorEnabled;
}

function wrapAnsi(code: string, text: string): string {
  if (!colorEnabled) {
    return text;
  }
  return `\x1b[${code}m${text}\x1b[0m`;
}

export const ansi = {
  bold: (s: string): string => wrapAnsi('1', s),
  dim: (s: string): string => wrapAnsi('2', s),
  red: (s: string): string => wrapAnsi('31', s),
  green: (s: string): string => wrapAnsi('32', s),
  yellow: (s: string): string => wrapAnsi('33', s),
  blue: (s: string): string => wrapAnsi('34', s),
  magenta: (s: string): string => wrapAnsi('35', s),
  cyan: (s: string): string => wrapAnsi('36', s),
  white: (s: string): string => wrapAnsi('37', s),
  gray: (s: string): string => wrapAnsi('90', s),
  bgGreen: (s: string): string => wrapAnsi('1;30;42', s),
  bgRed: (s: string): string => wrapAnsi('1;37;41', s),
  bgYellow: (s: string): string => wrapAnsi('1;30;43', s),
  bgMagenta: (s: string): string => wrapAnsi('1;37;45', s),
};

const ANSI_ESCAPE_RE = /\x1b\[[0-9;]*m/g;

export function stripAnsi(text: string): string {
  return text.replace(ANSI_ESCAPE_RE, '');
}

function isWideCodePoint(cp: number): boolean {
  return (
    (cp >= 0x1100 && cp <= 0x115f) ||
    cp === 0x2329 ||
    cp === 0x232a ||
    (cp >= 0x2e80 && cp <= 0x303e) ||
    (cp >= 0x3040 && cp <= 0xa4cf) ||
    (cp >= 0xac00 && cp <= 0xd7a3) ||
    (cp >= 0xf900 && cp <= 0xfaff) ||
    (cp >= 0xfe10 && cp <= 0xfe19) ||
    (cp >= 0xfe30 && cp <= 0xfe6f) ||
    (cp >= 0xff00 && cp <= 0xff60) ||
    (cp >= 0xffe0 && cp <= 0xffe6) ||
    (cp >= 0x20000 && cp <= 0x2fffd) ||
    (cp >= 0x30000 && cp <= 0x3fffd)
  );
}

export function displayWidth(text: string): number {
  const plain = stripAnsi(text);
  let width = 0;
  for (const ch of plain) {
    const cp = ch.codePointAt(0);
    if (cp !== undefined) {
      width += isWideCodePoint(cp) ? 2 : 1;
    }
  }
  return width;
}

export function padEndDisplay(text: string, targetWidth: number): string {
  const diff = targetWidth - displayWidth(text);
  return diff > 0 ? text + ' '.repeat(diff) : text;
}

export function padStartDisplay(text: string, targetWidth: number): string {
  const diff = targetWidth - displayWidth(text);
  return diff > 0 ? ' '.repeat(diff) + text : text;
}

export function formatVerdictBadge(verdict: Verdict, solid = false): string {
  const label = ` ${verdict.padEnd(3)} `;
  if (solid) {
    switch (verdict) {
      case 'AC':
        return ansi.bgGreen(label);
      case 'WA':
        return ansi.bgRed(label);
      case 'TLE':
      case 'MLE':
      case 'OLE':
        return ansi.bgYellow(label);
      case 'RE':
      case 'CE':
      case 'SE':
        return ansi.bgMagenta(label);
    }
  }
  const bracketed = `[${verdict}]`;
  switch (verdict) {
    case 'AC':
      return ansi.bold(ansi.green(bracketed));
    case 'WA':
      return ansi.bold(ansi.red(bracketed));
    case 'TLE':
    case 'MLE':
    case 'OLE':
      return ansi.bold(ansi.yellow(bracketed));
    case 'RE':
    case 'CE':
    case 'SE':
      return ansi.bold(ansi.magenta(bracketed));
  }
}

export function formatDifficulty(difficulty: Difficulty): string {
  switch (difficulty) {
    case 'easy':
      return ansi.green('easy  ');
    case 'medium':
      return ansi.yellow('medium');
    case 'hard':
      return ansi.red('hard  ');
  }
}

function formatMemory(memoryKb: number): string {
  if (memoryKb <= 0) {
    return '-';
  }
  if (memoryKb >= 1024) {
    return `${(memoryKb / 1024).toFixed(1)}MB`;
  }
  return `${Math.round(memoryKb)}KB`;
}

function formatProgressBar(ratio: number, width = 12): string {
  const clamped = Math.max(0, Math.min(1, ratio));
  const filled = Math.round(clamped * width);
  const empty = width - filled;
  const bar = '#'.repeat(filled) + '-'.repeat(empty);
  if (clamped >= 0.8) {
    return ansi.green(`[${bar}]`);
  }
  if (clamped >= 0.4) {
    return ansi.yellow(`[${bar}]`);
  }
  return ansi.red(`[${bar}]`);
}

function truncateLines(text: string, maxLines: number): string[] {
  const lines = text.replace(/\r\n/g, '\n').trimEnd().split('\n');
  if (lines.length <= maxLines) {
    return lines;
  }
  return [
    ...lines.slice(0, maxLines),
    `... (${lines.length - maxLines} more lines truncated)`,
  ];
}

function printCaseTableHeader(): void {
  const header = [
    padEndDisplay('Case', 14),
    padEndDisplay('Status', 9),
    padStartDisplay('Time', 9),
    padStartDisplay('Score', 11),
    'Label',
  ].join('  ');
  console.log(ansi.dim(header));
  console.log(ansi.dim('-'.repeat(68)));
}

function printCaseDetailDiagnostics(result: CaseJudgeResult): void {
  if (result.status === 'AC') {
    return;
  }

  if (result.diff) {
    const { lineNumber, expectedSnippet, actualSnippet, message } = result.diff;
    console.log(ansi.red(`    ┌─ WA Diff (Line ${lineNumber}) ${message ? `- ${message}` : ''}`));
    console.log(`    │ ${ansi.green('Expected:')} ${expectedSnippet}`);
    console.log(`    │ ${ansi.red('Actual:  ')} ${actualSnippet}`);
    console.log(ansi.red('    └────────────────────────────────────────'));
  }

  if (result.diagnostic) {
    const label = result.status === 'RE' ? 'RE Hint' : `${result.status} Hint`;
    console.log(ansi.magenta(`    ▸ ${label}: `) + result.diagnostic);
  }

  if (result.inputPreview && result.inputPreview.trim().length > 0) {
    console.log(ansi.dim('    ▸ Input Preview:'));
    for (const line of truncateLines(result.inputPreview, 6)) {
      console.log(ansi.dim(`      ${line}`));
    }
  }

  if (result.stderr && result.stderr.trim().length > 0) {
    console.log(ansi.yellow('    ▸ Stderr:'));
    for (const line of truncateLines(result.stderr, 8)) {
      console.log(ansi.dim(`      ${line}`));
    }
  }
}

function printCaseRow(result: CaseJudgeResult): void {
  const caseTag = result.isSample ? `${result.caseId} (S)` : result.caseId;
  const statusStr = formatVerdictBadge(result.status);
  const timeStr = `${Math.round(result.timeMs)}ms`;
  const scoreStr = `${result.score}/${result.maxScore}`;
  const labelStr = result.label ? ansi.dim(result.label) : '';

  const row = [
    padEndDisplay(caseTag, 14),
    padEndDisplay(statusStr, 9),
    padStartDisplay(timeStr, 9),
    padStartDisplay(scoreStr, 11),
    labelStr,
  ].join('  ');

  console.log(row);
  printCaseDetailDiagnostics(result);
}

let caseHeaderPrinted = false;

export function printJudgeEvent(event: JudgeEvent): void {
  switch (event.type) {
    case 'start': {
      caseHeaderPrinted = false;
      console.log('');
      console.log(
        `${ansi.bold(ansi.cyan('▶ Judging'))} ${ansi.bold(event.title)} ${ansi.dim(`(${event.problemId})`)}`
      );
      console.log(
        ansi.dim(`  Mode: ${event.mode} | Test cases: ${event.totalCases}`)
      );
      console.log('');
      break;
    }
    case 'compiling': {
      console.log(ansi.dim(`  Compiling (${event.language})...`));
      break;
    }
    case 'compiled': {
      if (event.success) {
        console.log(
          `  ${ansi.green('✓')} Compiled successfully ${ansi.dim(`(${Math.round(event.timeMs)}ms)`)}`
        );
        if (event.output && event.output.trim().length > 0) {
          console.log(ansi.yellow('  Compiler warnings:'));
          for (const line of truncateLines(event.output, 10)) {
            console.log(ansi.dim(`    ${line}`));
          }
        }
        console.log('');
      } else {
        console.log(
          `  ${formatVerdictBadge('CE')} Compilation failed ${ansi.dim(`(${Math.round(event.timeMs)}ms)`)}`
        );
        if (event.output && event.output.trim().length > 0) {
          console.log(ansi.magenta('  ┌─ Compiler Output ─────────────────────'));
          for (const line of truncateLines(event.output, 25)) {
            console.log(`  │ ${line}`);
          }
          console.log(ansi.magenta('  └───────────────────────────────────────'));
        }
        console.log('');
      }
      break;
    }
    case 'case_start': {
      if (!caseHeaderPrinted) {
        printCaseTableHeader();
        caseHeaderPrinted = true;
      }
      break;
    }
    case 'case_result': {
      if (!caseHeaderPrinted) {
        printCaseTableHeader();
        caseHeaderPrinted = true;
      }
      printCaseRow(event.result);
      break;
    }
    case 'finished': {
      caseHeaderPrinted = false;
      printJudgeSummary(event.summary, { includeCases: false });
      break;
    }
    case 'error': {
      caseHeaderPrinted = false;
      console.error(
        `${ansi.bold(ansi.red(`[ERROR:${event.code}]`))} ${event.message}`
      );
      break;
    }
  }
}

export function printJudgeSummary(
  summary: JudgeSummary,
  options?: { includeCases?: boolean }
): void {
  const includeCases = options?.includeCases ?? false;

  if (includeCases) {
    console.log('');
    console.log(
      `${ansi.bold(ansi.cyan('▶ Judge Result'))} ${ansi.bold(`[${summary.code}] ${summary.title}`)} ${ansi.dim(`(${summary.problemId})`)}`
    );
    if (summary.verdict === 'CE' && summary.compileOutput) {
      console.log(ansi.magenta('  Compiler Output:'));
      for (const line of truncateLines(summary.compileOutput, 25)) {
        console.log(`    ${line}`);
      }
    }
    if (summary.cases.length > 0) {
      console.log('');
      printCaseTableHeader();
      for (const c of summary.cases) {
        printCaseRow(c);
      }
    }
  }

  console.log('');
  console.log(ansi.dim('═'.repeat(68)));

  const badge = formatVerdictBadge(summary.verdict, true);
  const titlePart = `${ansi.bold(`[${summary.code}] ${summary.title}`)} ${ansi.dim(`(${summary.language} · ${summary.mode})`)}`;
  console.log(`${badge}  ${titlePart}`);

  const stats: string[] = [
    `Passed: ${ansi.bold(`${summary.passed}/${summary.total}`)}`,
    `Score: ${ansi.bold(`${summary.score}/${summary.maxScore}`)}`,
    `Max Time: ${Math.round(summary.maxTimeMs)}ms`,
    `Total Time: ${Math.round(summary.totalTimeMs)}ms`,
  ];

  if (summary.maxMemoryKb > 0) {
    stats.push(`Max Mem: ${formatMemory(summary.maxMemoryKb)}`);
  }
  if (summary.compileTimeMs > 0) {
    stats.push(`Compile: ${Math.round(summary.compileTimeMs)}ms`);
  }

  console.log(`  ${stats.join(ansi.dim('  |  '))}`);
  console.log(ansi.dim('═'.repeat(68)));
  console.log('');
}

function formatProblemStatusIcon(entry?: ProblemProgressEntry): string {
  if (!entry || entry.status === 'unattempted') {
    return ansi.dim('[  ]');
  }
  if (entry.status === 'accepted') {
    return ansi.bold(ansi.green('[AC]'));
  }
  if (entry.lastVerdict) {
    return formatVerdictBadge(entry.lastVerdict);
  }
  return ansi.yellow('[WA]');
}

export function printProblemList(
  chapters: ChapterSummary[],
  progress?: UserProgress
): void {
  if (chapters.length === 0) {
    console.log(ansi.yellow('No chapters or problems found.'));
    return;
  }

  const progressMap = progress?.problems ?? {};
  let totalProblems = 0;
  let totalAccepted = 0;

  console.log('');
  for (const chapter of chapters) {
    const chTotal = chapter.problems.length;
    const chAccepted = chapter.problems.filter(
      (p) => progressMap[p.id]?.status === 'accepted'
    ).length;
    totalProblems += chTotal;
    totalAccepted += chAccepted;

    const chHeader = `${ansi.bold(ansi.cyan(`Chapter ${String(chapter.order).padStart(2, '0')}: ${chapter.title}`))} ${ansi.dim(`(${chapter.id})`)}`;
    const chCount = ansi.dim(`[${chAccepted}/${chTotal} AC]`);
    console.log(`${chHeader}  ${chCount}`);
    if (chapter.description) {
      console.log(ansi.dim(`  ${chapter.description}`));
    }

    if (chapter.problems.length === 0) {
      console.log(ansi.dim('  (No problems in this chapter)'));
    } else {
      for (const p of chapter.problems) {
        const entry = progressMap[p.id];
        const statusIcon = padEndDisplay(formatProblemStatusIcon(entry), 6);
        const codeCol = padEndDisplay(ansi.bold(p.code), 7);
        const titleCol = padEndDisplay(p.title, 28);
        const diffCol = padEndDisplay(formatDifficulty(p.difficulty), 7);
        const modeCol = padEndDisplay(ansi.dim(p.judgeMode), 9);
        const kpCol =
          p.knowledgePoints.length > 0
            ? ansi.cyan(p.knowledgePoints.join(','))
            : ansi.dim('-');
        const rejudgeTag = entry?.needsRejudge
          ? ` ${ansi.yellow('[rejudge]')}`
          : '';

        console.log(
          `  ${statusIcon} ${codeCol} ${titleCol} ${diffCol} ${modeCol} ${kpCol}${rejudgeTag}`
        );
        console.log(ansi.dim(`         id: ${p.id}`));
      }
    }
    console.log('');
  }

  const pct =
    totalProblems > 0 ? Math.round((totalAccepted / totalProblems) * 100) : 0;
  console.log(
    ansi.dim('─'.repeat(68)) +
      `\nTotal Progress: ${ansi.bold(`${totalAccepted}/${totalProblems}`)} AC (${pct}%)  ${formatProgressBar(totalProblems > 0 ? totalAccepted / totalProblems : 0, 16)}\n`
  );
}

export function printSyncCheck(check: SyncCheckResult): void {
  console.log('');
  console.log(ansi.bold(ansi.cyan('Problem Bank Sync Check / 题库同步检查')));
  console.log(ansi.dim('─'.repeat(56)));
  console.log(`  Source:          ${check.sourceType}`);
  console.log(`  Current Version: ${ansi.bold(check.currentVersion || '(none)')}`);
  console.log(`  Latest Version:  ${ansi.bold(check.latestVersion || '(unknown)')}`);
  console.log(
    `  Status:          ${
      check.hasUpdate
        ? ansi.yellow('Update available / 有可用更新')
        : ansi.green('Up to date / 已是最新')
    }`
  );
  if (check.changelog) {
    console.log(`  Changelog:       ${check.changelog}`);
  }
  console.log('');
}

export function printSyncReport(report: SyncDiffReport): void {
  console.log('');
  console.log(ansi.bold(ansi.cyan('Problem Bank Sync Report / 题库同步报告')));
  console.log(ansi.dim('═'.repeat(60)));
  console.log(
    `  Version: ${ansi.dim(report.previousVersion || '(none)')} -> ${ansi.bold(ansi.green(report.currentVersion))}`
  );
  console.log(
    `  Summary: +${report.addedProblems.length} added, ~${report.updatedProblems.length} updated, ${report.unchangedCount} unchanged, ${report.workspaceInitializedCount} workspace initialized`
  );

  if (report.addedProblems.length > 0) {
    console.log('');
    console.log(ansi.green(`  Added Problems (${report.addedProblems.length}):`));
    for (const id of report.addedProblems) {
      console.log(`    ${ansi.green('+')} ${id}`);
    }
  }

  if (report.updatedProblems.length > 0) {
    console.log('');
    console.log(ansi.cyan(`  Updated Problems (${report.updatedProblems.length}):`));
    for (const id of report.updatedProblems) {
      console.log(`    ${ansi.cyan('~')} ${id}`);
    }
  }

  if (report.templateConflicts.length > 0) {
    console.log('');
    console.log(
      ansi.yellow(
        `  ⚠ Template Conflicts (${report.templateConflicts.length}) — existing workspace files preserved:`
      )
    );
    for (const conflict of report.templateConflicts) {
      console.log(`    ${ansi.yellow('!')} ${conflict.problemId}`);
      console.log(ansi.dim(`      New template saved to: ${conflict.newTemplatePath}`));
    }
  }

  if (report.archivedProblems.length > 0) {
    console.log('');
    console.log(ansi.dim(`  Archived Problems (${report.archivedProblems.length}):`));
    for (const id of report.archivedProblems) {
      console.log(ansi.dim(`    - ${id}`));
    }
  }

  console.log(ansi.dim('═'.repeat(60)));
  console.log('');
}

export function printWeakPointsReport(
  mastery: KnowledgeMastery[],
  options?: {
    progress?: UserProgress;
    totalProblems?: number;
    showAll?: boolean;
  }
): void {
  console.log('');
  console.log(ansi.bold(ansi.cyan('Knowledge Mastery & Weak Points / 知识点掌握度报告')));
  console.log(ansi.dim('═'.repeat(78)));

  if (options?.progress) {
    const entries = Object.values(options.progress.problems);
    const accepted = entries.filter((e) => e.status === 'accepted').length;
    const attempted = entries.filter((e) => e.status === 'attempted').length;
    const total = Math.max(options.totalProblems ?? entries.length, entries.length);
    const unattempted = Math.max(0, total - accepted - attempted);
    const pct = total > 0 ? Math.round((accepted / total) * 100) : 0;

    console.log(
      `  Overall: ${ansi.green(`${accepted} AC`)}  |  ${ansi.yellow(`${attempted} Attempted`)}  |  ${ansi.dim(`${unattempted} Unattempted`)}  |  Total: ${ansi.bold(String(total))} (${pct}%)`
    );
    console.log(ansi.dim('─'.repeat(78)));
  }

  if (mastery.length === 0) {
    console.log(ansi.dim('  No syllabus knowledge points found.'));
    console.log('');
    return;
  }

  const sorted = [...mastery].sort((a, b) => {
    if (a.masteryRate !== b.masteryRate) {
      return a.masteryRate - b.masteryRate;
    }
    if (a.examWeight !== b.examWeight) {
      return b.examWeight - a.examWeight;
    }
    return a.id.localeCompare(b.id);
  });

  const rows = options?.showAll === false ? sorted.slice(0, 10) : sorted;

  const header = [
    padEndDisplay('KP ID', 9),
    padEndDisplay('Knowledge Point', 24),
    padEndDisplay('Weight', 8),
    padStartDisplay('AC/Total', 9),
    padStartDisplay('Mastery', 8),
    'Progress',
  ].join('  ');
  console.log(ansi.dim(`  ${header}`));
  console.log(ansi.dim('  ' + '-'.repeat(74)));

  for (const item of rows) {
    const stars = '★'.repeat(Math.max(1, Math.min(5, item.examWeight)));
    const weightStr =
      item.examWeight >= 4 ? ansi.red(stars) : item.examWeight >= 3 ? ansi.yellow(stars) : ansi.dim(stars);
    const ratioStr = `${item.acceptedProblems}/${item.totalProblems}`;
    const pctNum = Math.round(item.masteryRate * 100);
    const pctStr =
      pctNum >= 80
        ? ansi.green(`${pctNum}%`)
        : pctNum >= 40
        ? ansi.yellow(`${pctNum}%`)
        : ansi.red(`${pctNum}%`);

    const line = [
      padEndDisplay(ansi.cyan(item.id), 9),
      padEndDisplay(item.name, 24),
      padEndDisplay(weightStr, 8),
      padStartDisplay(ratioStr, 9),
      padStartDisplay(pctStr, 8),
      formatProgressBar(item.masteryRate, 10),
    ].join('  ');
    console.log(`  ${line}`);
  }

  if (options?.showAll === false && sorted.length > rows.length) {
    console.log(
      ansi.dim(`  ... showing top ${rows.length} of ${sorted.length} knowledge points. Use --weak-points to view all.`)
    );
  }

  console.log(ansi.dim('═'.repeat(78)));
  console.log('');
}

export function printProblemInfo(
  detail: ProblemDetail,
  progressEntry?: ProblemProgressEntry,
  workspaceFiles?: Array<{ language: LanguageId; filePath: string; exists: boolean }>
): void {
  console.log('');
  console.log(
    `${ansi.bold(ansi.cyan(`[${detail.code}] ${detail.title}`))} ${ansi.dim(`(${detail.id})`)}`
  );
  console.log(ansi.dim('═'.repeat(68)));
  console.log(`  Difficulty:      ${formatDifficulty(detail.difficulty)}`);
  console.log(`  Exam Frequency:  ${detail.examFrequency}`);
  console.log(`  Judge Mode:      ${detail.judgeMode}`);
  console.log(`  Languages:       ${detail.languages.join(', ')}`);
  console.log(
    `  Knowledge Pts:   ${
      detail.knowledgePoints.length > 0
        ? ansi.cyan(detail.knowledgePoints.join(', '))
        : ansi.dim('(none)')
    }`
  );
  if (detail.meta.source) {
    console.log(`  Source:          ${detail.meta.source}`);
  }
  console.log(
    `  Limits:          Time ${detail.meta.limits.time_ms}ms | Memory ${detail.meta.limits.memory_mb}MB | Output ${detail.meta.limits.max_output_kb}KB`
  );
  console.log(
    `  Compare:         ${detail.meta.compare.type}${
      detail.meta.compare.float_eps != null ? ` (eps=${detail.meta.compare.float_eps})` : ''
    }`
  );
  console.log(
    `  Test Cases:      ${detail.samples.length} sample(s), ${detail.cases.length} hidden/all case(s)`
  );
  console.log(`  Status:          ${formatProblemStatusIcon(progressEntry)}${
    progressEntry
      ? ansi.dim(` (best: ${progressEntry.bestScore}/${progressEntry.maxScore}, attempts: ${progressEntry.attempts})`)
      : ''
  }`);
  console.log(`  README:          ${detail.readmePath}`);
  console.log(`  Workspace Dir:   ${detail.workspaceDir}`);

  if (workspaceFiles && workspaceFiles.length > 0) {
    console.log('  Solution Files:');
    for (const wf of workspaceFiles) {
      const existsTag = wf.exists ? ansi.green('[exists]') : ansi.yellow('[missing]');
      console.log(`    - (${wf.language}) ${wf.filePath} ${existsTag}`);
    }
  }
  console.log(ansi.dim('═'.repeat(68)));
  console.log('');
}

export function printVerificationReport(report: VerificationReport): void {
  console.log('');
  const banner = report.ok
    ? ansi.bgGreen(' PASS ')
    : ansi.bgRed(' FAIL ');
  console.log(
    `${banner}  ${ansi.bold('Problem Bank Verification / 题库校验报告')}`
  );
  console.log(ansi.dim('═'.repeat(68)));
  console.log(
    `  Checked Problems: ${ansi.bold(String(report.checkedProblems))}  |  Passed: ${ansi.green(String(report.passedProblems))}  |  Issues: ${report.issues.length}`
  );

  if (report.issues.length === 0) {
    console.log(ansi.green('  All schema checks and standard solutions passed!'));
  } else {
    console.log('');
    const errors = report.issues.filter((i) => i.level === 'error');
    const warnings = report.issues.filter((i) => i.level === 'warning');

    if (errors.length > 0) {
      console.log(ansi.red(`  Errors (${errors.length}):`));
      for (const issue of errors) {
        const prefix = issue.problemId ? `[${issue.problemId}] ` : '';
        console.log(`    ${ansi.bold(ansi.red('✗'))} ${prefix}${issue.message}`);
      }
    }

    if (warnings.length > 0) {
      if (errors.length > 0) {
        console.log('');
      }
      console.log(ansi.yellow(`  Warnings (${warnings.length}):`));
      for (const issue of warnings) {
        const prefix = issue.problemId ? `[${issue.problemId}] ` : '';
        console.log(`    ${ansi.bold(ansi.yellow('!'))} ${prefix}${issue.message}`);
      }
    }
  }

  console.log(ansi.dim('═'.repeat(68)));
  console.log('');
}

export function printCoverageReport(report: CoverageReport): void {
  console.log('');
  console.log(ansi.bold(ansi.cyan('Syllabus Knowledge Point Coverage / 考纲知识点覆盖报告')));
  console.log(ansi.dim('═'.repeat(78)));

  const pct = Math.round(report.coverageRate * 100);
  console.log(
    `  Covered: ${ansi.bold(`${report.coveredCount}/${report.totalKnowledgePoints}`)} (${pct}%)  ${formatProgressBar(report.coverageRate, 16)}`
  );
  console.log(ansi.dim('─'.repeat(78)));

  const header = [
    padEndDisplay('Status', 8),
    padEndDisplay('KP ID', 9),
    padEndDisplay('Weight', 7),
    padEndDisplay('Knowledge Point', 24),
    'Problems',
  ].join('  ');
  console.log(ansi.dim(`  ${header}`));
  console.log(ansi.dim('  ' + '-'.repeat(74)));

  for (const item of report.items) {
    const kp = item.knowledgePoint;
    const statusBadge = item.covered
      ? ansi.green('[OK]  ')
      : ansi.red('[MISS]');
    const stars = '★'.repeat(Math.max(1, Math.min(5, kp.exam_weight)));
    const weightStr =
      kp.exam_weight >= 4 ? ansi.red(stars) : kp.exam_weight >= 3 ? ansi.yellow(stars) : ansi.dim(stars);
    const problemsStr =
      item.problemIds.length > 0
        ? item.problemIds.join(', ')
        : ansi.dim('(none)');

    const line = [
      padEndDisplay(statusBadge, 8),
      padEndDisplay(ansi.cyan(kp.id), 9),
      padEndDisplay(weightStr, 7),
      padEndDisplay(kp.name, 24),
      problemsStr,
    ].join('  ');
    console.log(`  ${line}`);
  }

  console.log(ansi.dim('═'.repeat(78)));
  console.log('');
}
