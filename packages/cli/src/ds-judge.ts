#!/usr/bin/env node

import * as fs from 'fs';
import * as path from 'path';
import {
  createEngine,
  DsaEngine,
  ExamBlueprint,
  ExamSession,
  findProjectRoot,
  JudgeEvent,
  JudgeOptions,
  LanguageId,
  prepareDebugTarget,
} from '@dsa/core';
import {
  ansi,
  formatVerdictBadge,
  printJudgeEvent,
  printProblemInfo,
  printProblemList,
  printSyncCheck,
  printSyncReport,
  printWeakPointsReport,
  setColorEnabled,
} from './formatters';

interface ParsedArgs {
  flags: Record<string, string | boolean>;
  positionals: string[];
}

const BOOLEAN_FLAGS = new Set<string>([
  'help',
  'no-color',
  'json',
  'stream-json',
  'check',
  'apply',
  'weak-points',
]);

function parseArgs(argv: string[]): ParsedArgs {
  const flags: Record<string, string | boolean> = {};
  const positionals: string[] = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--') {
      for (let j = i + 1; j < argv.length; j += 1) {
        positionals.push(argv[j]);
      }
      break;
    }

    if (arg === '-h' || arg === '--help') {
      flags['help'] = true;
      continue;
    }

    if (arg.startsWith('--')) {
      const body = arg.slice(2);
      const eqIdx = body.indexOf('=');
      if (eqIdx !== -1) {
        const key = body.slice(0, eqIdx);
        const value = body.slice(eqIdx + 1);
        flags[key] = BOOLEAN_FLAGS.has(key)
          ? value !== 'false' && value !== '0'
          : value;
      } else if (BOOLEAN_FLAGS.has(body)) {
        flags[body] = true;
      } else {
        const next = argv[i + 1];
        if (next === undefined || next.startsWith('--')) {
          throw new Error(`Option --${body} requires a value.`);
        }
        flags[body] = next;
        i += 1;
      }
      continue;
    }

    positionals.push(arg);
  }

  return { flags, positionals };
}

function getStringFlag(
  flags: Record<string, string | boolean>,
  name: string
): string | undefined {
  const val = flags[name];
  return typeof val === 'string' && val.length > 0 ? val : undefined;
}

function getBoolFlag(
  flags: Record<string, string | boolean>,
  name: string
): boolean {
  return flags[name] === true;
}

function parseLanguage(raw: string | undefined): LanguageId | undefined {
  if (!raw) {
    return undefined;
  }
  if (raw === 'cpp' || raw === 'c' || raw === 'py') {
    return raw;
  }
  throw new Error(`Unsupported language "${raw}". Expected one of: cpp, c, py.`);
}

function inferLanguageFromPath(filePath: string): LanguageId | undefined {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.cpp' || ext === '.cc' || ext === '.cxx') {
    return 'cpp';
  }
  if (ext === '.c') {
    return 'c';
  }
  if (ext === '.py') {
    return 'py';
  }
  return undefined;
}

function defaultFilenameForLang(lang: LanguageId): string {
  switch (lang) {
    case 'cpp':
      return 'solution.cpp';
    case 'c':
      return 'solution.c';
    case 'py':
      return 'solution.py';
  }
}

function printUsage(): void {
  console.log(`
${ansi.bold(ansi.cyan('ds-judge'))} — DSA Code Helper Student CLI / 数据结构刷题评测工具

${ansi.bold('Usage / 用法:')}
  ds-judge <command> [options]

${ansi.bold('Global Options / 全局选项:')}
  --root <dir>        Project root directory (default: auto-detected) / 项目根目录
  --no-color          Disable ANSI colored output / 禁用彩色输出
  -h, --help          Show this help message / 显示帮助信息

${ansi.bold('Commands / 子命令:')}
  ${ansi.cyan('list')} [--chapter <id>] [--json]
      List chapters, problems, and current AC progress.
      列出章节、题目与当前刷题进度。

  ${ansi.cyan('run')} [--file <path>] [--problem <id>] [--mode all|samples|single]
      [--case <id>] [--lang cpp|c|py] [--json] [--stream-json]
      Compile and judge a solution against samples, all cases, or a single case.
      编译并评测代码（支持全部用例 / 样例 / 单个用例）。
      Exit code: 0 on AC, 1 otherwise.

  ${ansi.cyan('sync')} [--check] [--apply] [--json]
      Check or safely apply problem bank updates without overwriting your code.
      检查或安全同步题库更新（不覆盖已有做题代码，模板冲突自动生成 .new）。

  ${ansi.cyan('reset')} --problem <id> [--lang cpp|c|py] [--json]
      Reset a problem workspace template (backs up your existing code first).
      重置指定题目模板（先备份当前代码）。

  ${ansi.cyan('report')} [--weak-points] [--json]
      Show overall progress and weak syllabus knowledge points.
      查看整体刷题进度与薄弱知识点分析。

  ${ansi.cyan('info')} --problem <id> [--json]
      Display problem details, limits, knowledge points, and workspace file path.
      查看题目详情、时空限制、知识点与本地代码路径。

  ${ansi.cyan('debug-prepare')} --file <path> [--problem <id>] [--lang cpp|c] [--json]
      Compile a C/C++ solution with debug symbols (-g -O0, auto-assembling harness)
      and stage tests/samples/01.in for one-click breakpoint debugging.
      使用 -g -O0 编译当前题目（自动组装函数题驱动）并准备样例输入用于断点调试。

  ${ansi.cyan('exam')} <list|start|status|submit|finish> [options] [--json]
      Timed mock exam workflow with isolated workspace and countdown enforcement.
      限时模拟考试子命令（独立隔离考场目录、倒计时管理与交卷计分）。
        exam list                         List available exam blueprints in bank/exams/
        exam start --exam <id>            Start a timed exam session
        exam status                       Show active exam session countdown & scores
        exam submit --file <path>         Submit a solution to the active exam session
        exam finish [--session <id>]      Finish & score the active/specified exam

  ${ansi.cyan('help')}
      Show this usage guide. / 显示使用帮助。

${ansi.bold('Examples / 示例:')}
  ds-judge list
  ds-judge list --chapter 01_linear_list
  ds-judge run --problem 01_linear_list/P01_reverse_linked_list
  ds-judge run --file workspace/01_linear_list/P01_reverse_linked_list/solution.cpp --mode samples
  ds-judge run --problem 01_linear_list/P01_reverse_linked_list --mode single --case 01
  ds-judge debug-prepare --file workspace/01_linear_list/P01_reverse_linked_list/solution.cpp
  ds-judge exam list
  ds-judge sync --check
  ds-judge sync --apply
  ds-judge report --weak-points
`);
}

async function handleList(
  engine: DsaEngine,
  flags: Record<string, string | boolean>
): Promise<void> {
  const chapterFilter = getStringFlag(flags, 'chapter');
  const asJson = getBoolFlag(flags, 'json');

  const [allChapters, progress] = await Promise.all([
    engine.repo.listChapters(),
    engine.progress.getProgress(),
  ]);

  const chapters = chapterFilter
    ? allChapters.filter((ch) => ch.id === chapterFilter)
    : allChapters;

  if (chapterFilter && chapters.length === 0) {
    throw new Error(`Chapter not found: ${chapterFilter}`);
  }

  if (asJson) {
    process.stdout.write(JSON.stringify({ chapters, progress }, null, 2) + '\n');
    return;
  }

  printProblemList(chapters, progress);
}

async function handleRun(
  engine: DsaEngine,
  flags: Record<string, string | boolean>,
  restPositionals: string[]
): Promise<void> {
  let fileArg = getStringFlag(flags, 'file');
  let problemArg = getStringFlag(flags, 'problem');
  const modeArg = getStringFlag(flags, 'mode');
  const caseArg = getStringFlag(flags, 'case');
  const explicitLang = parseLanguage(getStringFlag(flags, 'lang'));
  const asJson = getBoolFlag(flags, 'json');
  const streamJson = getBoolFlag(flags, 'stream-json');

  if (!fileArg && !problemArg && restPositionals.length > 0) {
    const candidate = restPositionals[0];
    const resolved = path.resolve(candidate);
    if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      fileArg = candidate;
    } else {
      problemArg = candidate;
    }
  }

  if (!fileArg && !problemArg) {
    throw new Error('Either --file <path> or --problem <id> must be provided.');
  }

  let problemId: string;
  let sourceFilePath: string;
  let resolvedLang: LanguageId | undefined = explicitLang;

  if (fileArg && !problemArg) {
    sourceFilePath = path.resolve(fileArg);
    if (!fs.existsSync(sourceFilePath)) {
      throw new Error(`Source file not found: ${sourceFilePath}`);
    }
    const resolvedId = await engine.repo.resolveProblemByFilePath(sourceFilePath);
    if (!resolvedId) {
      throw new Error(
        `Could not infer problem ID from "${sourceFilePath}". Please specify --problem <id>.`
      );
    }
    problemId = resolvedId;
    if (!resolvedLang) {
      resolvedLang = inferLanguageFromPath(sourceFilePath);
    }
  } else if (problemArg && !fileArg) {
    problemId = problemArg;
    const [detail, config] = await Promise.all([
      engine.repo.getProblemDetail(problemId),
      engine.getConfig(),
    ]);

    const chosenLang: LanguageId =
      explicitLang ??
      (detail.languages.includes(config.defaultLanguage)
        ? config.defaultLanguage
        : detail.languages[0] ?? config.defaultLanguage);

    const entry = detail.meta.entry_files[chosenLang];
    const targetName = entry?.target_filename ?? defaultFilenameForLang(chosenLang);
    sourceFilePath = path.join(detail.workspaceDir, targetName);
    resolvedLang = chosenLang;

    if (!fs.existsSync(sourceFilePath)) {
      throw new Error(
        `Workspace solution file not found: ${sourceFilePath}\n` +
          `Hint: Run "ds-judge sync --apply" or "ds-judge reset --problem ${problemId}" to initialize it.`
      );
    }
  } else {
    problemId = problemArg as string;
    sourceFilePath = path.resolve(fileArg as string);
    if (!fs.existsSync(sourceFilePath)) {
      throw new Error(`Source file not found: ${sourceFilePath}`);
    }
    if (!resolvedLang) {
      resolvedLang = inferLanguageFromPath(sourceFilePath);
    }
  }

  let mode: 'all' | 'samples' | 'single';
  if (!modeArg) {
    mode = caseArg ? 'single' : 'all';
  } else if (modeArg === 'all' || modeArg === 'samples' || modeArg === 'single') {
    mode = modeArg;
  } else {
    throw new Error(
      `Invalid --mode "${modeArg}". Expected one of: all, samples, single.`
    );
  }

  if (mode === 'single' && !caseArg) {
    throw new Error('Option --case <id> is required when --mode single is used.');
  }

  const judgeOptions: JudgeOptions = {
    problemId,
    sourceFilePath,
    mode,
  };
  if (resolvedLang) {
    judgeOptions.language = resolvedLang;
  }
  if (caseArg) {
    judgeOptions.caseId = caseArg;
  }

  if (streamJson) {
    const summary = await engine.judge.judge(judgeOptions, (event: JudgeEvent) => {
      process.stdout.write(JSON.stringify(event) + '\n');
    });
    process.exitCode = summary.verdict === 'AC' ? 0 : 1;
    return;
  }

  if (asJson) {
    const summary = await engine.judge.judge(judgeOptions);
    process.stdout.write(JSON.stringify(summary, null, 2) + '\n');
    process.exitCode = summary.verdict === 'AC' ? 0 : 1;
    return;
  }

  const summary = await engine.judge.judge(judgeOptions, (event: JudgeEvent) => {
    printJudgeEvent(event);
  });
  process.exitCode = summary.verdict === 'AC' ? 0 : 1;
}

async function handleSync(
  engine: DsaEngine,
  flags: Record<string, string | boolean>
): Promise<void> {
  const doCheck = getBoolFlag(flags, 'check');
  const doApply = getBoolFlag(flags, 'apply');
  const asJson = getBoolFlag(flags, 'json');

  if (doApply) {
    const report = await engine.sync.syncNow(
      asJson
        ? undefined
        : (msg: string, percent: number) => {
            process.stderr.write(
              ansi.dim(`[${String(Math.round(percent)).padStart(3)}%] ${msg}\n`)
            );
          }
    );
    if (asJson) {
      process.stdout.write(JSON.stringify(report, null, 2) + '\n');
    } else {
      printSyncReport(report);
    }
    return;
  }

  // Default to safe --check behavior when neither --check nor --apply is given
  const check = await engine.sync.checkUpdate();
  if (asJson) {
    process.stdout.write(JSON.stringify(check, null, 2) + '\n');
    return;
  }

  printSyncCheck(check);
  if (!doCheck && check.hasUpdate) {
    console.log(
      ansi.dim('Tip: Run "ds-judge sync --apply" to download and apply updates.')
    );
    console.log('');
  }
}

async function handleReset(
  engine: DsaEngine,
  flags: Record<string, string | boolean>,
  restPositionals: string[]
): Promise<void> {
  const problemId = getStringFlag(flags, 'problem') ?? restPositionals[0];
  const lang = parseLanguage(getStringFlag(flags, 'lang'));
  const asJson = getBoolFlag(flags, 'json');

  if (!problemId) {
    throw new Error('Missing required option: --problem <id>');
  }

  const targetPath = await engine.sync.resetProblemTemplate(problemId, lang);

  if (asJson) {
    process.stdout.write(
      JSON.stringify(
        {
          ok: true,
          problemId,
          language: lang ?? null,
          filePath: targetPath,
        },
        null,
        2
      ) + '\n'
    );
    return;
  }

  console.log('');
  console.log(
    `${ansi.green('✓')} Reset template for ${ansi.bold(problemId)}`
  );
  console.log(`  File: ${targetPath}`);
  console.log(
    ansi.dim('  (Any previous solution file was backed up before resetting.)')
  );
  console.log('');
}

async function handleReport(
  engine: DsaEngine,
  flags: Record<string, string | boolean>
): Promise<void> {
  const weakPointsOnly = getBoolFlag(flags, 'weak-points');
  const asJson = getBoolFlag(flags, 'json');

  const [progress, weakPoints, problems] = await Promise.all([
    engine.progress.getProgress(),
    engine.progress.getWeakKnowledgePoints(),
    engine.repo.listProblems(),
  ]);

  const entries = Object.values(progress.problems);
  const accepted = entries.filter((e) => e.status === 'accepted').length;
  const attempted = entries.filter((e) => e.status === 'attempted').length;
  const total = problems.length;

  if (asJson) {
    const payload = weakPointsOnly
      ? { weakPoints }
      : {
          overall: {
            totalProblems: total,
            accepted,
            attempted,
            unattempted: Math.max(0, total - accepted - attempted),
            completionRate: total > 0 ? accepted / total : 0,
          },
          weakPoints,
          progress,
        };
    process.stdout.write(JSON.stringify(payload, null, 2) + '\n');
    return;
  }

  printWeakPointsReport(weakPoints, {
    progress,
    totalProblems: total,
    showAll: weakPointsOnly,
  });
}

async function handleInfo(
  engine: DsaEngine,
  flags: Record<string, string | boolean>,
  restPositionals: string[]
): Promise<void> {
  const problemId = getStringFlag(flags, 'problem') ?? restPositionals[0];
  const asJson = getBoolFlag(flags, 'json');

  if (!problemId) {
    throw new Error('Missing required option: --problem <id>');
  }

  const [detail, progress, config] = await Promise.all([
    engine.repo.getProblemDetail(problemId),
    engine.progress.getProgress(),
    engine.getConfig(),
  ]);

  const orderedLangs: LanguageId[] = [
    ...detail.languages.filter((l) => l === config.defaultLanguage),
    ...detail.languages.filter((l) => l !== config.defaultLanguage),
  ];

  const workspaceFiles = orderedLangs.map((lang) => {
    const entry = detail.meta.entry_files[lang];
    const targetName = entry?.target_filename ?? defaultFilenameForLang(lang);
    const filePath = path.join(detail.workspaceDir, targetName);
    return {
      language: lang,
      filePath,
      exists: fs.existsSync(filePath),
    };
  });

  const progressEntry = progress.problems[detail.id];

  if (asJson) {
    process.stdout.write(
      JSON.stringify(
        {
          ...detail,
          progress: progressEntry ?? null,
          workspaceFiles,
        },
        null,
        2
      ) + '\n'
    );
    return;
  }

  printProblemInfo(detail, progressEntry, workspaceFiles);
}

function formatRemainingDuration(endsAtIso: string): string {
  const diffSec = Math.floor((Date.parse(endsAtIso) - Date.now()) / 1000);
  if (!Number.isFinite(diffSec) || diffSec <= 0) {
    return '00:00:00 (expired)';
  }
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}

function printExamBlueprintList(exams: ExamBlueprint[]): void {
  console.log('');
  console.log(ansi.bold(ansi.cyan('Available Mock Exams / 可用模拟考试蓝图')));
  console.log(ansi.dim('═'.repeat(68)));
  if (exams.length === 0) {
    console.log(
      ansi.dim('  (暂无模拟考试蓝图。请参考 bank/exams/README.md 在 bank/exams/ 添加 *.json 蓝图)')
    );
    console.log(ansi.dim('═'.repeat(68)));
    console.log('');
    return;
  }

  for (const exam of exams) {
    const totalWeight = exam.questions.reduce((sum, q) => sum + q.weight, 0);
    console.log(
      `  ${ansi.bold(exam.id)}  ${ansi.cyan(exam.title)}  ${ansi.dim(`(${exam.durationMinutes} min · ${exam.questions.length} 题 · 满分 ${totalWeight})`)}`
    );
    if (exam.description) {
      console.log(ansi.dim(`    ${exam.description}`));
    }
    console.log(
      ansi.dim(`    Languages: ${exam.allowedLanguages.join(', ')}`)
    );
  }
  console.log(ansi.dim('═'.repeat(68)));
  console.log('');
}

function printExamSession(session: ExamSession): void {
  console.log('');
  const statusTag =
    session.status === 'running'
      ? ansi.bgYellow(' RUNNING ')
      : session.status === 'submitted'
        ? ansi.bgGreen(' SUBMITTED ')
        : ansi.bgRed(' EXPIRED ');

  console.log(`${statusTag}  ${ansi.bold(session.title)} ${ansi.dim(`(${session.examId})`)}`);
  console.log(ansi.dim('═'.repeat(68)));
  console.log(`  Session ID:    ${session.sessionId}`);
  console.log(`  Started At:    ${session.startedAt}`);
  console.log(`  Ends At:       ${session.endsAt}`);
  if (session.status === 'running') {
    console.log(`  Remaining:     ${ansi.bold(ansi.yellow(formatRemainingDuration(session.endsAt)))}`);
  } else if (session.finishedAt) {
    console.log(`  Finished At:   ${session.finishedAt}`);
  }
  console.log(`  Workspace:     ${session.workspaceDir}`);

  const subs = Object.values(session.submissions);
  const totalScore =
    typeof session.totalScore === 'number'
      ? session.totalScore
      : subs.reduce((sum, s) => sum + s.score, 0);
  const maxTotalScore =
    typeof session.maxTotalScore === 'number'
      ? session.maxTotalScore
      : subs.reduce((sum, s) => sum + s.maxScore, 0);

  console.log(`  Total Score:   ${ansi.bold(`${totalScore}/${maxTotalScore}`)}`);

  if (subs.length > 0) {
    console.log('');
    console.log(ansi.dim('  Submissions:'));
    for (const sub of subs) {
      console.log(
        `    ${formatVerdictBadge(sub.verdict)}  ${sub.problemId}  ${ansi.bold(`${sub.score}/${sub.maxScore}`)}  ${ansi.dim(`(+${sub.timeElapsedSec}s)`)}`
      );
    }
  } else {
    console.log(ansi.dim('  Submissions:   (none yet)'));
  }

  console.log(ansi.dim('═'.repeat(68)));
  console.log('');
}

async function handleExam(
  engine: DsaEngine,
  flags: Record<string, string | boolean>,
  restPositionals: string[]
): Promise<void> {
  const action = restPositionals[0] || 'status';
  const asJson = getBoolFlag(flags, 'json');

  switch (action) {
    case 'list': {
      const exams = await engine.exam.listExams();
      if (asJson) {
        process.stdout.write(JSON.stringify({ exams }, null, 2) + '\n');
        return;
      }
      printExamBlueprintList(exams);
      return;
    }
    case 'start': {
      const examId = getStringFlag(flags, 'exam') ?? restPositionals[1];
      if (!examId) {
        throw new Error('Missing exam ID. Usage: ds-judge exam start --exam <examId>');
      }
      const session = await engine.exam.startExam(examId);
      if (asJson) {
        process.stdout.write(JSON.stringify(session, null, 2) + '\n');
        return;
      }
      printExamSession(session);
      return;
    }
    case 'status': {
      const session = await engine.exam.getActiveSession();
      if (asJson) {
        process.stdout.write(JSON.stringify({ activeSession: session }, null, 2) + '\n');
        return;
      }
      if (!session) {
        console.log('');
        console.log(ansi.dim('No active mock exam session. Run "ds-judge exam list" to inspect blueprints.'));
        console.log('');
        return;
      }
      printExamSession(session);
      return;
    }
    case 'submit': {
      const fileArg = getStringFlag(flags, 'file') ?? restPositionals[1];
      if (!fileArg) {
        throw new Error('Missing required option: --file <path>');
      }
      const sourceFilePath = path.resolve(fileArg);
      let sessionId = getStringFlag(flags, 'session');
      if (!sessionId) {
        const active = await engine.exam.getActiveSession();
        if (!active) {
          throw new Error('No active exam session found. Start one first with "ds-judge exam start".');
        }
        sessionId = active.sessionId;
      }
      let problemId = getStringFlag(flags, 'problem');
      if (!problemId) {
        const resolved = await engine.repo.resolveProblemByFilePath(sourceFilePath);
        if (!resolved) {
          throw new Error(
            `Could not infer problem ID from "${sourceFilePath}". Please pass --problem <id>.`
          );
        }
        problemId = resolved;
      }

      const summary = await engine.exam.submitExamQuestion(
        sessionId,
        problemId,
        sourceFilePath,
        asJson ? undefined : (event: JudgeEvent) => printJudgeEvent(event)
      );
      if (asJson) {
        process.stdout.write(JSON.stringify(summary, null, 2) + '\n');
      }
      process.exitCode = summary.verdict === 'AC' ? 0 : 1;
      return;
    }
    case 'finish': {
      let sessionId = getStringFlag(flags, 'session') ?? restPositionals[1];
      if (!sessionId) {
        const active = await engine.exam.getActiveSession();
        if (!active) {
          throw new Error('No active exam session to finish.');
        }
        sessionId = active.sessionId;
      }
      const finished = await engine.exam.finishExam(sessionId);
      if (asJson) {
        process.stdout.write(JSON.stringify(finished, null, 2) + '\n');
        return;
      }
      printExamSession(finished);
      return;
    }
    default:
      throw new Error(
        `Unknown exam action "${action}". Expected one of: list, start, status, submit, finish.`
      );
  }
}

async function handleDebugPrepare(
  engine: DsaEngine,
  flags: Record<string, string | boolean>,
  restPositionals: string[]
): Promise<void> {
  const fileArg = getStringFlag(flags, 'file') ?? restPositionals[0];
  if (!fileArg) {
    throw new Error('Missing required option: --file <path>');
  }
  const problemId = getStringFlag(flags, 'problem');
  const lang = parseLanguage(getStringFlag(flags, 'lang'));
  const asJson = getBoolFlag(flags, 'json');

  const result = await prepareDebugTarget({
    rootDir: engine.rootDir,
    repo: engine.repo,
    filePath: fileArg,
    problemId,
    language: lang,
  });

  if (asJson) {
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
    return;
  }

  console.log('');
  console.log(
    `${ansi.green('✓')} Debug target compiled (-g -O0) for ${ansi.bold(`[${result.code}] ${result.title}`)} ${ansi.dim(`(${Math.round(result.compileTimeMs)}ms)`)}`
  );
  console.log(`  Source:  ${result.sourceFilePath}`);
  console.log(`  Binary:  ${result.binaryPath}`);
  console.log(
    `  Input:   ${result.inputFilePath} ${result.hasSampleInput ? ansi.green('(sample staged)') : ansi.yellow('(empty - no sample 01.in)')}`
  );
  if (result.compileOutput) {
    console.log(ansi.yellow('  Compiler messages:'));
    for (const line of result.compileOutput.split(/\r?\n/).slice(0, 12)) {
      console.log(ansi.dim(`    ${line}`));
    }
  }
  console.log('');
}

async function main(): Promise<void> {
  let parsed: ParsedArgs;
  try {
    parsed = parseArgs(process.argv.slice(2));
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`${ansi.red('Error:')} ${msg}`);
    console.error('Run "ds-judge --help" for usage information.');
    process.exitCode = 1;
    return;
  }

  const { flags, positionals } = parsed;

  if (getBoolFlag(flags, 'no-color')) {
    setColorEnabled(false);
  }

  const subcommand = positionals[0];
  if (!subcommand || subcommand === 'help' || getBoolFlag(flags, 'help')) {
    printUsage();
    return;
  }

  const streamJson = getBoolFlag(flags, 'stream-json');

  try {
    const rootArg = getStringFlag(flags, 'root');
    const rootDir = rootArg ? path.resolve(rootArg) : findProjectRoot(process.cwd());
    const engine = createEngine(rootDir);
    const rest = positionals.slice(1);

    switch (subcommand) {
      case 'list':
        await handleList(engine, flags);
        break;
      case 'run':
        await handleRun(engine, flags, rest);
        break;
      case 'sync':
        await handleSync(engine, flags);
        break;
      case 'reset':
        await handleReset(engine, flags, rest);
        break;
      case 'report':
        await handleReport(engine, flags);
        break;
      case 'info':
        await handleInfo(engine, flags, rest);
        break;
      case 'exam':
        await handleExam(engine, flags, rest);
        break;
      case 'debug-prepare':
        await handleDebugPrepare(engine, flags, rest);
        break;
      default:
        throw new Error(
          `Unknown subcommand "${subcommand}". Run "ds-judge --help" to see available commands.`
        );
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    if (subcommand === 'run' && streamJson) {
      const errorEvent: JudgeEvent = {
        type: 'error',
        code: 'CLI_ERROR',
        message,
      };
      process.stdout.write(JSON.stringify(errorEvent) + '\n');
    } else {
      console.error(`${ansi.bold(ansi.red('Error:'))} ${message}`);
    }
    process.exitCode = 1;
  }
}

void main();
