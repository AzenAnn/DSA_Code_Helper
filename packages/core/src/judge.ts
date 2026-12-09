import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { CustomRunOptions, CustomRunResult } from './campus-types';
import {
  CaseJudgeResult,
  DebugPrepareResult,
  IJudgeService,
  IProblemRepository,
  IProgressStore,
  JudgeEvent,
  JudgeOptions,
  JudgeSummary,
  LanguageId,
  ProblemDetail,
  ProjectConfig,
  TestCaseFile,
  Verdict,
} from './types';
import { loadConfig } from './config';
import { compareOutputs, truncateText } from './comparator';
import { diagnoseRuntimeError, runProcess } from './sandbox';

export function detectLanguageFromPath(
  filePath: string,
  fallback: LanguageId = 'cpp'
): LanguageId {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.cpp' || ext === '.cc' || ext === '.cxx' || ext === '.hpp') return 'cpp';
  if (ext === '.c' || ext === '.h') return 'c';
  if (ext === '.py') return 'py';
  return fallback;
}

export function defaultFilenameForLanguage(lang: LanguageId): string {
  switch (lang) {
    case 'cpp':
      return 'solution.cpp';
    case 'c':
      return 'solution.c';
    case 'py':
      return 'solution.py';
  }
}

export function defaultDriverPathForLanguage(lang: LanguageId): string {
  switch (lang) {
    case 'cpp':
      return 'harness/driver.cpp';
    case 'c':
      return 'harness/driver.c';
    case 'py':
      return 'harness/driver.py';
  }
}

function makeSafeBuildFolder(problemId: string, language: LanguageId): string {
  const safe = problemId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60);
  const hash = crypto.createHash('sha1').update(`${problemId}:${language}`).digest('hex').slice(0, 8);
  return `${safe}_${language}_${hash}`;
}

async function copyDirectoryFiles(srcDir: string, destDir: string): Promise<void> {
  await fs.promises.mkdir(destDir, { recursive: true });
  const entries = await fs.promises.readdir(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      await copyDirectoryFiles(srcPath, destPath);
    } else if (entry.isFile()) {
      await fs.promises.copyFile(srcPath, destPath);
    }
  }
}

async function readPreview(filePath: string, maxChars = 300, maxLines = 12): Promise<string> {
  try {
    const fd = await fs.promises.open(filePath, 'r');
    try {
      const buf = Buffer.alloc(2048);
      const { bytesRead } = await fd.read(buf, 0, buf.length, 0);
      return truncateText(buf.toString('utf8', 0, bytesRead), maxChars, maxLines);
    } finally {
      await fd.close();
    }
  } catch {
    return '';
  }
}

export interface PreparedExecution {
  compileSuccess: boolean;
  compileTimeMs: number;
  compileOutput: string;
  systemError?: string;
  runCommand: string;
  runArgs: string[];
  runCwd: string;
  runEnv?: NodeJS.ProcessEnv;
  buildDir: string;
}

export async function prepareAndCompile(opts: {
  rootDir: string;
  problem: ProblemDetail;
  sourceFilePath: string;
  language: LanguageId;
  config: ProjectConfig;
  buildSubDir?: string;
  signal?: AbortSignal;
}): Promise<PreparedExecution> {
  const { rootDir, problem, sourceFilePath, language, config, signal } = opts;
  const compiler = config.compilers[language];
  const buildDir = path.join(
    rootDir,
    '.ds-judge',
    'build_cache',
    opts.buildSubDir ?? makeSafeBuildFolder(problem.id, language)
  );

  // Clean build directory to prevent stale artifacts
  await fs.promises.rm(buildDir, { recursive: true, force: true }).catch(() => undefined);
  await fs.promises.mkdir(buildDir, { recursive: true });

  const binName = process.platform === 'win32' ? 'main.exe' : 'main';
  const binPath = path.join(buildDir, binName);
  const entryCfg = problem.meta.entry_files[language];

  let targetSrcPath = path.resolve(sourceFilePath);
  let runCwd = buildDir;
  let runEnv: NodeJS.ProcessEnv | undefined = undefined;
  const extraCompileArgs: string[] = [];

  if (problem.meta.judge_mode === 'function') {
    const driverRel = entryCfg?.driver || defaultDriverPathForLanguage(language);
    const driverFullPath = path.isAbsolute(driverRel)
      ? driverRel
      : path.join(problem.bankDir, driverRel);

    try {
      await fs.promises.access(driverFullPath);
    } catch {
      return {
        compileSuccess: false,
        compileTimeMs: 0,
        compileOutput: '',
        systemError: `函数评测模式缺少驱动文件: ${driverFullPath}`,
        runCommand: '',
        runArgs: [],
        runCwd,
        buildDir,
      };
    }

    // Copy all files from harness directory (driver + shared headers like ListNode/TreeNode)
    const harnessDir = path.dirname(driverFullPath);
    await copyDirectoryFiles(harnessDir, buildDir);

    // Copy student source under exact expected filename (e.g. solution.cpp / solution.c / solution.py)
    const expectedFilename = entryCfg?.target_filename || defaultFilenameForLanguage(language);
    const copiedStudentPath = path.join(buildDir, expectedFilename);
    await fs.promises.copyFile(sourceFilePath, copiedStudentPath);

    const copiedDriverPath = path.join(buildDir, path.basename(driverFullPath));

    if (compiler.isCompiled) {
      targetSrcPath = copiedDriverPath;
      extraCompileArgs.push('-I', buildDir);
    } else {
      // Python: first syntax-check student file, then driver runs student module from buildDir
      const studentCheckArgs = compiler.args.map((a) => a.replace('{src}', copiedStudentPath));
      const studentCheck = await runProcess({
        command: compiler.command,
        args: studentCheckArgs,
        cwd: buildDir,
        timeLimitMs: 15000,
        maxOutputKb: 512,
        signal,
      });

      if (studentCheck.spawnError) {
        return {
          compileSuccess: false,
          compileTimeMs: studentCheck.timeMs,
          compileOutput: studentCheck.spawnError,
          systemError: studentCheck.spawnError,
          runCommand: '',
          runArgs: [],
          runCwd,
          buildDir,
        };
      }

      if (studentCheck.exitCode !== 0 || studentCheck.timedOut) {
        const out = [studentCheck.stderr, studentCheck.stdout].filter(Boolean).join('\n').trim();
        return {
          compileSuccess: false,
          compileTimeMs: studentCheck.timeMs,
          compileOutput: out || 'Python 语法检查失败',
          runCommand: '',
          runArgs: [],
          runCwd,
          buildDir,
        };
      }

      targetSrcPath = copiedDriverPath;
      runEnv = {
        ...process.env,
        PYTHONPATH: process.env.PYTHONPATH
          ? `${buildDir}${path.delimiter}${process.env.PYTHONPATH}`
          : buildDir,
      };
    }
  }

  // Build compile command args
  const compileArgs = [
    ...extraCompileArgs,
    ...compiler.args.map((arg) =>
      arg.replace(/\{src\}/g, targetSrcPath).replace(/\{bin\}/g, binPath)
    ),
  ];

  const compileRes = await runProcess({
    command: compiler.command,
    args: compileArgs,
    cwd: buildDir,
    timeLimitMs: 30000,
    maxOutputKb: 1024,
    signal,
  });

  const compileOutput = [compileRes.stderr, compileRes.stdout].filter(Boolean).join('\n').trim();

  if (compileRes.spawnError) {
    return {
      compileSuccess: false,
      compileTimeMs: compileRes.timeMs,
      compileOutput: compileRes.spawnError,
      systemError: compileRes.spawnError,
      runCommand: '',
      runArgs: [],
      runCwd,
      buildDir,
    };
  }

  if (compileRes.aborted) {
    return {
      compileSuccess: false,
      compileTimeMs: compileRes.timeMs,
      compileOutput: '评测已取消',
      systemError: '评测已取消',
      runCommand: '',
      runArgs: [],
      runCwd,
      buildDir,
    };
  }

  if (compileRes.timedOut || compileRes.exitCode !== 0) {
    return {
      compileSuccess: false,
      compileTimeMs: compileRes.timeMs,
      compileOutput: compileRes.timedOut
        ? `编译超时 (30s)\n${compileOutput}`.trim()
        : compileOutput || `编译失败 (exitCode=${compileRes.exitCode ?? 'null'})`,
      runCommand: '',
      runArgs: [],
      runCwd,
      buildDir,
    };
  }

  if (compiler.isCompiled) {
    return {
      compileSuccess: true,
      compileTimeMs: compileRes.timeMs,
      compileOutput,
      runCommand: binPath,
      runArgs: [],
      runCwd,
      runEnv,
      buildDir,
    };
  }

  const runCommand = compiler.runCommand || compiler.command;
  const runArgs = (compiler.runArgs ?? ['{src}']).map((arg) =>
    arg.replace(/\{src\}/g, targetSrcPath).replace(/\{bin\}/g, binPath)
  );

  return {
    compileSuccess: true,
    compileTimeMs: compileRes.timeMs,
    compileOutput,
    runCommand,
    runArgs,
    runCwd,
    runEnv,
    buildDir,
  };
}

function buildDebugCompilerArgs(baseArgs: string[]): string[] {
  const filtered = baseArgs.filter((a) => !/^-O([0-3sz]|fast|g)?$/.test(a) && a !== '-g');
  return ['-g', '-O0', ...filtered];
}

export async function prepareDebugTarget(opts: {
  rootDir: string;
  repo: IProblemRepository;
  filePath: string;
  problemId?: string;
  language?: LanguageId;
  signal?: AbortSignal;
}): Promise<DebugPrepareResult> {
  const sourceFilePath = path.resolve(opts.filePath);
  try {
    await fs.promises.access(sourceFilePath);
  } catch {
    throw new Error(`源文件不存在: ${sourceFilePath}`);
  }

  const config = await loadConfig(opts.rootDir);
  const language = opts.language ?? detectLanguageFromPath(sourceFilePath, config.defaultLanguage);
  if (language !== 'cpp' && language !== 'c') {
    throw new Error(
      `debug-prepare 仅支持 C/C++ 编译调试（当前语言: ${language}）；Python 文件请直接使用 VS Code Python 调试器。`
    );
  }

  const resolvedProblemId =
    opts.problemId ?? (await opts.repo.resolveProblemByFilePath(sourceFilePath));
  if (!resolvedProblemId) {
    throw new Error(
      `无法从路径 "${sourceFilePath}" 推断所属题目，请指定 --problem <id> 或在文件头部添加 // @ds-problem: <id>`
    );
  }

  const problem = await opts.repo.getProblemDetail(resolvedProblemId);
  const compiler = config.compilers[language];
  const buildCacheDir = path.join(opts.rootDir, '.ds-judge', 'build_cache');
  const debugBuildDir = path.join(buildCacheDir, '_debug_build');
  const binName = process.platform === 'win32' ? 'debug_target.exe' : 'debug_target';
  const binaryPath = path.join(buildCacheDir, binName);
  const inputFilePath = path.join(buildCacheDir, 'debug_input.txt');

  await fs.promises.rm(debugBuildDir, { recursive: true, force: true }).catch(() => undefined);
  await fs.promises.mkdir(debugBuildDir, { recursive: true });

  const entryCfg = problem.meta.entry_files[language];
  let targetSrcPath = sourceFilePath;
  const extraCompileArgs: string[] = [];

  if (problem.meta.judge_mode === 'function') {
    const driverRel = entryCfg?.driver || defaultDriverPathForLanguage(language);
    const driverFullPath = path.isAbsolute(driverRel)
      ? driverRel
      : path.join(problem.bankDir, driverRel);

    try {
      await fs.promises.access(driverFullPath);
    } catch {
      throw new Error(`函数评测模式缺少驱动文件: ${driverFullPath}`);
    }

    const harnessDir = path.dirname(driverFullPath);
    await copyDirectoryFiles(harnessDir, debugBuildDir);

    // Copy student source with #line directive so debugger breakpoints hit the original workspace file
    const expectedFilename = entryCfg?.target_filename || defaultFilenameForLanguage(language);
    const copiedStudentPath = path.join(debugBuildDir, expectedFilename);
    const studentContent = await fs.promises.readFile(sourceFilePath, 'utf8');
    const escapedSrc = sourceFilePath.replace(/\\/g, '/').replace(/"/g, '\\"');
    await fs.promises.writeFile(
      copiedStudentPath,
      `#line 1 "${escapedSrc}"\n${studentContent}`,
      'utf8'
    );

    targetSrcPath = path.join(debugBuildDir, path.basename(driverFullPath));
    extraCompileArgs.push('-I', debugBuildDir);
  }

  const debugArgs = buildDebugCompilerArgs(compiler.args);
  const compileArgs = [
    ...extraCompileArgs,
    ...debugArgs.map((arg) =>
      arg.replace(/\{src\}/g, targetSrcPath).replace(/\{bin\}/g, binaryPath)
    ),
  ];

  const compileRes = await runProcess({
    command: compiler.command,
    args: compileArgs,
    cwd: debugBuildDir,
    timeLimitMs: 30000,
    maxOutputKb: 1024,
    signal: opts.signal,
  });

  const compileOutput = [compileRes.stderr, compileRes.stdout].filter(Boolean).join('\n').trim();

  if (compileRes.spawnError) {
    throw new Error(compileRes.spawnError);
  }
  if (compileRes.timedOut || compileRes.exitCode !== 0) {
    throw new Error(
      compileRes.timedOut
        ? `调试目标编译超时 (30s)\n${compileOutput}`.trim()
        : `调试目标编译失败:\n${compileOutput || `exitCode=${compileRes.exitCode ?? 'null'}`}`
    );
  }

  // Copy tests/samples/01.in (or first available sample) to .ds-judge/build_cache/debug_input.txt
  const sample01Path = path.join(problem.bankDir, 'tests', 'samples', '01.in');
  let sampleSourcePath: string | null = null;
  try {
    await fs.promises.access(sample01Path);
    sampleSourcePath = sample01Path;
  } catch {
    if (problem.samples.length > 0) {
      sampleSourcePath = problem.samples[0].inPath;
    }
  }

  let hasSampleInput = false;
  if (sampleSourcePath) {
    await fs.promises.copyFile(sampleSourcePath, inputFilePath);
    hasSampleInput = true;
  } else {
    await fs.promises.writeFile(inputFilePath, '', 'utf8');
  }

  return {
    problemId: problem.id,
    code: problem.code,
    title: problem.title,
    language,
    sourceFilePath,
    binaryPath,
    inputFilePath,
    hasSampleInput,
    compileTimeMs: compileRes.timeMs,
    compileOutput,
    buildDir: debugBuildDir,
  };
}

async function readSourceForHistory(filePath: string): Promise<string | undefined> {
  try {
    const stat = await fs.promises.stat(filePath);
    if (stat.isFile() && stat.size <= 64 * 1024) {
      return await fs.promises.readFile(filePath, 'utf8');
    }
  } catch {
    // ignore
  }
  return undefined;
}

function createStandaloneProblemDetail(language: LanguageId): ProblemDetail {
  const targetFilename = defaultFilenameForLanguage(language);
  return {
    id: '_custom/standalone',
    chapterId: '_custom',
    folderName: 'standalone',
    code: 'CUSTOM',
    title: 'Custom Run',
    difficulty: 'easy',
    examFrequency: 'low',
    judgeMode: 'stdio',
    languages: [language],
    knowledgePoints: [],
    bankDir: '',
    workspaceDir: '',
    readmePath: '',
    meta: {
      schema_version: 1,
      id: '_custom/standalone',
      code: 'CUSTOM',
      title: 'Custom Run',
      difficulty: 'easy',
      exam_frequency: 'low',
      knowledge_points: [],
      judge_mode: 'stdio',
      languages: [language],
      limits: {
        time_ms: 2000,
        memory_mb: 256,
        max_output_kb: 1024,
      },
      compare: {
        type: 'exact',
      },
      entry_files: {
        [language]: {
          template: '',
          driver: null,
          target_filename: targetFilename,
        },
      },
    },
    readmeContent: '',
    samples: [],
    cases: [],
    hasEditorial: false,
  };
}

export class JudgeEngine implements IJudgeService {
  constructor(
    private readonly rootDir: string,
    private readonly repo: IProblemRepository,
    private readonly progressStore: IProgressStore
  ) {}

  async judge(
    options: JudgeOptions,
    onEvent?: (event: JudgeEvent) => void
  ): Promise<JudgeSummary> {
    const emit = (event: JudgeEvent) => {
      if (onEvent) {
        try {
          onEvent(event);
        } catch {
          // Never let event handler errors crash judging
        }
      }
    };

    const config = await loadConfig(this.rootDir);
    const problem = await this.repo.getProblemDetail(options.problemId);
    const language = options.language ?? detectLanguageFromPath(options.sourceFilePath, config.defaultLanguage);
    const sourceFilePath = path.resolve(options.sourceFilePath);

    let selectedCases: TestCaseFile[] = [];

    const makeErrorSummary = (verdict: Verdict, message: string, compileTimeMs = 0): JudgeSummary => {
      const summary: JudgeSummary = {
        problemId: problem.id,
        code: problem.code,
        title: problem.title,
        language,
        sourceFilePath,
        mode: options.mode,
        verdict,
        passed: 0,
        total: selectedCases.length,
        score: 0,
        maxScore: selectedCases.reduce((sum, c) => sum + c.score, 0),
        totalTimeMs: 0,
        maxTimeMs: 0,
        maxMemoryKb: 0,
        compileTimeMs,
        compileOutput: message,
        cases: [],
        timestamp: new Date().toISOString(),
      };
      return summary;
    };

    if (options.mode === 'samples') {
      selectedCases = problem.samples;
    } else if (options.mode === 'single') {
      const targetId = options.caseId;
      const found =
        problem.cases.find((c) => c.id === targetId) ||
        problem.samples.find((c) => c.id === targetId);
      if (!found) {
        const msg = `未找到指定测试点: ${targetId ?? '(未指定)'}`;
        emit({ type: 'error', code: 'CASE_NOT_FOUND', message: msg });
        const summary = makeErrorSummary('SE', msg);
        emit({ type: 'finished', summary });
        return summary;
      }
      selectedCases = [found];
    } else {
      selectedCases = problem.cases.length > 0 ? problem.cases : problem.samples;
    }

    try {
      await fs.promises.access(sourceFilePath);
    } catch {
      const msg = `源文件不存在: ${sourceFilePath}`;
      emit({ type: 'error', code: 'SOURCE_NOT_FOUND', message: msg });
      const summary = makeErrorSummary('SE', msg);
      emit({ type: 'finished', summary });
      return summary;
    }

    if (selectedCases.length === 0) {
      const msg =
        options.mode === 'samples'
          ? '该题目没有配置公开样例 (tests/samples)'
          : '该题目没有配置任何测试点 (tests/cases)';
      emit({ type: 'error', code: 'NO_TEST_CASES', message: msg });
      const summary = makeErrorSummary('SE', msg);
      emit({ type: 'finished', summary });
      return summary;
    }

    emit({
      type: 'start',
      problemId: problem.id,
      title: problem.title,
      mode: options.mode,
      totalCases: selectedCases.length,
    });

    emit({
      type: 'compiling',
      problemId: problem.id,
      language,
    });

    const uniqueBuildSubDir = `${makeSafeBuildFolder(problem.id, language)}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const prepared = await prepareAndCompile({
      rootDir: this.rootDir,
      problem,
      sourceFilePath,
      language,
      config,
      buildSubDir: uniqueBuildSubDir,
      signal: options.signal,
    });

    try {
      emit({
        type: 'compiled',
        success: prepared.compileSuccess,
        timeMs: prepared.compileTimeMs,
        output: prepared.compileOutput || undefined,
      });

      if (!prepared.compileSuccess) {
        const verdict: Verdict = prepared.systemError ? 'SE' : 'CE';
        if (prepared.systemError) {
          emit({ type: 'error', code: 'COMPILE_SYSTEM_ERROR', message: prepared.systemError });
        }
        const summary = makeErrorSummary(
          verdict,
          prepared.systemError || prepared.compileOutput,
          prepared.compileTimeMs
        );
        if (options.recordProgress !== false && options.mode === 'all') {
          const sourceText = await readSourceForHistory(sourceFilePath);
          await this.progressStore.recordSubmission(summary, sourceText);
        }
        emit({ type: 'finished', summary });
        return summary;
      }

      const timeLimitMs = problem.meta.limits?.time_ms || 1000;
      const memoryLimitMb = problem.meta.limits?.memory_mb || 256;
      const maxOutputKb = problem.meta.limits?.max_output_kb || 1024;
      const pythonCmd = config.compilers.py.runCommand || config.compilers.py.command;

      const caseResults: CaseJudgeResult[] = [];
      let totalTimeMs = 0;
      let maxTimeMs = 0;
      let maxMemoryKb = 0;

      for (let i = 0; i < selectedCases.length; i++) {
        const tc = selectedCases[i];
        if (options.signal?.aborted) {
          emit({ type: 'error', code: 'ABORTED', message: '评测已被用户取消' });
          break;
        }

        emit({
          type: 'case_start',
          caseId: tc.id,
          index: i,
          total: selectedCases.length,
        });

        const actualPath = path.join(prepared.buildDir, `actual_${i}_${tc.id.replace(/[^a-zA-Z0-9_-]/g, '_')}.out`);

        const buildCacheDir = path.join(this.rootDir, '.ds-judge', 'build_cache');
        const runRes = await runProcess({
          command: prepared.runCommand,
          args: prepared.runArgs,
          cwd: prepared.runCwd,
          env: prepared.runEnv,
          stdinPath: tc.inPath,
          stdoutPath: actualPath,
          timeLimitMs,
          memoryLimitMb,
          maxOutputKb,
          signal: options.signal,
          buildCacheDir,
          compilerCommand: config.compilers.cpp.command,
        });

        totalTimeMs += runRes.timeMs;
        if (runRes.timeMs > maxTimeMs) maxTimeMs = runRes.timeMs;
        if (runRes.memoryKb > maxMemoryKb) maxMemoryKb = runRes.memoryKb;

        let status: Verdict = 'AC';
        let score = 0;
        let diagnostic: string | undefined;
        let diff: CaseJudgeResult['diff'];

        if (runRes.aborted) {
          status = 'SE';
          diagnostic = '评测已被取消';
        } else if (runRes.spawnError) {
          status = 'SE';
          diagnostic = runRes.spawnError;
        } else if (runRes.timedOut) {
          status = 'TLE';
          diagnostic = `运行超时（超过 ${timeLimitMs}ms），请检查算法时间复杂度或是否存在死循环`;
        } else if (runRes.memoryLimitExceeded) {
          status = 'MLE';
          const peakMb = (runRes.memoryKb / 1024).toFixed(1);
          diagnostic = `内存超限（超过 ${memoryLimitMb}MB，峰值 ${peakMb}MB），请检查数组大小或是否存在内存泄漏`;
        } else if (runRes.outputLimitExceeded) {
          status = 'OLE';
          diagnostic = `输出超限（超过 ${maxOutputKb}KB），疑似死循环持续输出`;
        } else if (runRes.exitCode !== 0 || runRes.signal !== null) {
          status = 'RE';
          diagnostic = diagnoseRuntimeError(runRes.exitCode, runRes.signal, runRes.stderr);
        } else {
          const cmp = await compareOutputs({
            compare: problem.meta.compare,
            inputPath: tc.inPath,
            expectedPath: tc.outPath,
            actualPath,
            problemDir: problem.bankDir,
            pythonCommand: pythonCmd,
          });
          if (cmp.error) {
            status = 'SE';
            diagnostic = cmp.error;
          } else if (cmp.passed) {
            status = 'AC';
            score = tc.score;
          } else {
            status = 'WA';
            diff = cmp.diff;
            diagnostic = cmp.diff?.message || '答案错误';
          }
        }

        const caseResult: CaseJudgeResult = {
          caseId: tc.id,
          isSample: tc.isSample,
          status,
          score,
          maxScore: tc.score,
          timeMs: runRes.timeMs,
          memoryKb: runRes.memoryKb,
          label: tc.label,
          visibility: tc.visibility,
        };

        if (tc.visibility !== 'status_only') {
          if (diagnostic) {
            caseResult.diagnostic = diagnostic;
          }
          if (diff) {
            caseResult.diff = diff;
          }
          if (runRes.stderr && runRes.stderr.trim().length > 0 && status !== 'AC') {
            caseResult.stderr = truncateText(runRes.stderr.trim(), 500, 12);
          }
          if (tc.visibility === 'full' && status !== 'AC') {
            caseResult.inputPreview = await readPreview(tc.inPath);
          }
        }

        caseResults.push(caseResult);
        emit({ type: 'case_result', result: caseResult });

        // Remove temporary output file to save disk space
        await fs.promises.rm(actualPath, { force: true }).catch(() => undefined);
      }

      const passed = caseResults.filter((c) => c.status === 'AC').length;
      const total = selectedCases.length;
      const score = caseResults.reduce((sum, c) => sum + c.score, 0);
      const maxScore = selectedCases.reduce((sum, c) => sum + c.score, 0);

      let overallVerdict: Verdict = 'AC';
      if (caseResults.length < total) {
        overallVerdict = 'SE';
      } else {
        const firstFail = caseResults.find((c) => c.status !== 'AC');
        if (firstFail) {
          overallVerdict = firstFail.status;
        }
      }

      const summary: JudgeSummary = {
        problemId: problem.id,
        code: problem.code,
        title: problem.title,
        language,
        sourceFilePath,
        mode: options.mode,
        verdict: overallVerdict,
        passed,
        total,
        score,
        maxScore,
        totalTimeMs,
        maxTimeMs,
        maxMemoryKb,
        compileTimeMs: prepared.compileTimeMs,
        compileOutput: prepared.compileOutput || undefined,
        cases: caseResults,
        timestamp: new Date().toISOString(),
      };

      if (options.recordProgress !== false && options.mode === 'all' && !options.signal?.aborted) {
        const sourceText = await readSourceForHistory(sourceFilePath);
        await this.progressStore.recordSubmission(summary, sourceText);
      }

      emit({ type: 'finished', summary });
      return summary;
    } finally {
      await fs.promises.rm(prepared.buildDir, { recursive: true, force: true }).catch(() => undefined);
    }
  }

  async customRun(options: CustomRunOptions): Promise<CustomRunResult> {
    const config = await loadConfig(this.rootDir);
    const language = options.language;
    const timeLimitMs = options.timeLimitMs ?? 2000;
    const memoryLimitMb = options.memoryLimitMb ?? 256;
    const maxOutputKb = options.maxOutputKb ?? 1024;

    if (typeof options.sourceCode !== 'string' && !options.sourceFilePath) {
      return {
        status: 'SE',
        stdout: '',
        stderr: '',
        exitCode: null,
        timeMs: 0,
        memoryKb: 0,
        compileTimeMs: 0,
        diagnostic: '未提供源代码或源文件路径',
      };
    }

    let problem: ProblemDetail;
    if (options.problemId) {
      try {
        problem = await this.repo.getProblemDetail(options.problemId);
      } catch (err) {
        return {
          status: 'SE',
          stdout: '',
          stderr: '',
          exitCode: null,
          timeMs: 0,
          memoryKb: 0,
          compileTimeMs: 0,
          diagnostic: err instanceof Error ? err.message : String(err),
        };
      }
    } else {
      problem = createStandaloneProblemDetail(language);
    }

    const hashSeed = `${options.problemId ?? 'standalone'}:${language}:${Date.now()}:${crypto.randomBytes(4).toString('hex')}`;
    const hash = crypto.createHash('sha1').update(hashSeed).digest('hex').slice(0, 12);
    const customSubFolder = `custom_${hash}`;
    const buildCacheDir = path.join(this.rootDir, '.ds-judge', 'build_cache');
    const customDir = path.join(buildCacheDir, customSubFolder);

    await fs.promises.mkdir(customDir, { recursive: true });

    try {
      let resolvedSourcePath: string;
      if (typeof options.sourceCode === 'string') {
        const entryCfg = problem.meta.entry_files[language];
        const filename = entryCfg?.target_filename || defaultFilenameForLanguage(language);
        resolvedSourcePath = path.join(customDir, filename);
        await fs.promises.writeFile(resolvedSourcePath, options.sourceCode, 'utf8');
      } else {
        resolvedSourcePath = path.resolve(options.sourceFilePath!);
        try {
          await fs.promises.access(resolvedSourcePath);
        } catch {
          return {
            status: 'SE',
            stdout: '',
            stderr: '',
            exitCode: null,
            timeMs: 0,
            memoryKb: 0,
            compileTimeMs: 0,
            diagnostic: `源文件不存在: ${resolvedSourcePath}`,
          };
        }
      }

      const prepared = await prepareAndCompile({
        rootDir: this.rootDir,
        problem,
        sourceFilePath: resolvedSourcePath,
        language,
        config,
        buildSubDir: path.join(customSubFolder, 'build'),
        signal: options.signal,
      });

      if (!prepared.compileSuccess) {
        return {
          status: prepared.systemError ? 'SE' : 'CE',
          stdout: '',
          stderr: '',
          exitCode: null,
          timeMs: 0,
          memoryKb: 0,
          compileTimeMs: prepared.compileTimeMs,
          compileOutput: prepared.compileOutput || undefined,
          diagnostic: prepared.systemError || '编译失败',
        };
      }

      const stdinPath = path.join(customDir, 'custom_stdin.txt');
      await fs.promises.writeFile(stdinPath, options.stdin ?? '', 'utf8');

      const runRes = await runProcess({
        command: prepared.runCommand,
        args: prepared.runArgs,
        cwd: prepared.runCwd,
        env: prepared.runEnv,
        stdinPath,
        timeLimitMs,
        memoryLimitMb,
        maxOutputKb,
        signal: options.signal,
        buildCacheDir,
        compilerCommand: config.compilers.cpp.command,
      });

      let status: CustomRunResult['status'] = 'OK';
      let diagnostic: string | undefined;

      if (runRes.aborted) {
        status = 'SE';
        diagnostic = '运行已取消';
      } else if (runRes.spawnError) {
        status = 'SE';
        diagnostic = runRes.spawnError;
      } else if (runRes.timedOut) {
        status = 'TLE';
        diagnostic = `运行超时（超过 ${timeLimitMs}ms）`;
      } else if (runRes.memoryLimitExceeded) {
        status = 'MLE';
        const peakMb = (runRes.memoryKb / 1024).toFixed(1);
        diagnostic = `内存超限（超过 ${memoryLimitMb}MB，峰值 ${peakMb}MB）`;
      } else if (runRes.outputLimitExceeded) {
        status = 'OLE';
        diagnostic = `输出超限（超过 ${maxOutputKb}KB）`;
      } else if (runRes.exitCode !== 0 || runRes.signal !== null) {
        status = 'RE';
        diagnostic = diagnoseRuntimeError(runRes.exitCode, runRes.signal, runRes.stderr);
      }

      return {
        status,
        stdout: runRes.stdout,
        stderr: runRes.stderr,
        exitCode: runRes.exitCode,
        timeMs: runRes.timeMs,
        memoryKb: runRes.memoryKb,
        compileTimeMs: prepared.compileTimeMs,
        compileOutput: prepared.compileOutput || undefined,
        diagnostic,
      };
    } finally {
      await fs.promises.rm(customDir, { recursive: true, force: true }).catch(() => undefined);
    }
  }
}
