#!/usr/bin/env node

import * as path from 'path';
import {
  createEngine,
  Difficulty,
  DsaEngine,
  findProjectRoot,
  JudgeMode,
  LanguageId,
} from '@dsa/core';
import {
  ansi,
  printCoverageReport,
  printVerificationReport,
  setColorEnabled,
} from './formatters';

interface ParsedArgs {
  flags: Record<string, string | boolean>;
  positionals: string[];
}

const BOOLEAN_FLAGS = new Set<string>(['help', 'no-color', 'json']);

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

function requireFlag(
  flags: Record<string, string | boolean>,
  name: string
): string {
  const val = getStringFlag(flags, name);
  if (!val) {
    throw new Error(`Missing required option: --${name}`);
  }
  return val;
}

function parseDifficulty(raw: string | undefined): Difficulty | undefined {
  if (!raw) {
    return undefined;
  }
  if (raw === 'easy' || raw === 'medium' || raw === 'hard') {
    return raw;
  }
  throw new Error(
    `Invalid --difficulty "${raw}". Expected one of: easy, medium, hard.`
  );
}

function parseJudgeMode(raw: string | undefined): JudgeMode | undefined {
  if (!raw) {
    return undefined;
  }
  if (raw === 'stdio' || raw === 'function') {
    return raw;
  }
  throw new Error(
    `Invalid --mode "${raw}". Expected one of: stdio, function.`
  );
}

function parseLanguages(raw: string | undefined): LanguageId[] | undefined {
  if (!raw) {
    return undefined;
  }
  const items = raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  if (items.length === 0) {
    return undefined;
  }
  const result: LanguageId[] = [];
  for (const item of items) {
    if (item !== 'cpp' && item !== 'c' && item !== 'py') {
      throw new Error(
        `Invalid language "${item}" in --lang. Expected: cpp, c, py.`
      );
    }
    result.push(item);
  }
  return result;
}

function parseCsvList(raw: string | undefined): string[] | undefined {
  if (!raw) {
    return undefined;
  }
  const items = raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  return items.length > 0 ? items : undefined;
}

function printUsage(): void {
  console.log(`
${ansi.bold(ansi.cyan('ds-admin'))} — DSA Code Helper Problem Bank Authoring CLI / 题库维护与发布工具

${ansi.bold('Usage / 用法:')}
  ds-admin <command> [options]

${ansi.bold('Global Options / 全局选项:')}
  --root <dir>        Project root directory (default: auto-detected) / 项目根目录
  --no-color          Disable ANSI colored output / 禁用彩色输出
  -h, --help          Show this help message / 显示帮助信息

${ansi.bold('Commands / 子命令:')}
  ${ansi.cyan('new-chapter')} --id <id> --order <num> --title <title> [--desc <desc>] [--json]
      Create a new chapter scaffold in the problem bank.
      创建新章节目录与元数据脚手架。

  ${ansi.cyan('new')} --chapter <chapterId> --name <folderName> --code <code> --title <title>
      [--difficulty easy|medium|hard] [--mode stdio|function]
      [--lang cpp,c,py] [--kp K01-01,K01-02] [--json]
      Create a new problem scaffold (README, meta, templates, editorial).
      创建新题目脚手架（题面、元数据、模板与标程目录）。

  ${ansi.cyan('gen-tests')} --problem <problemId> [--json]
      Run editorial/gen.py + editorial/std.cpp to generate test cases.
      运行数据生成器与标程自动生成测试点。

  ${ansi.cyan('verify')} [--problem <problemId>] [--json]
      Validate schemas and judge all standard solutions against all test cases.
      校验题库规范并全量验证标程通过率（失败时返回非零退出码）。

  ${ansi.cyan('coverage')} [--json]
      Check syllabus knowledge point coverage across all problems.
      检查考纲知识点在当前题库中的覆盖情况。

  ${ansi.cyan('build-manifest')} [--version <ver>] [--changelog <msg>] [--json]
      Compute hashes and rebuild the problem bank manifest.json.
      计算题库哈希并生成 manifest.json 发布清单。

  ${ansi.cyan('export-student')} --out <dir> [--json]
      Export a clean student problem bank without editorial/ directories.
      导出不含 editorial/ 标程目录的纯学生版题库。

  ${ansi.cyan('help')}
      Show this usage guide. / 显示使用帮助。

${ansi.bold('Examples / 示例:')}
  ds-admin new-chapter --id 02_stack_queue --order 2 --title "栈与队列"
  ds-admin new --chapter 01_linear_list --name P02_merge_lists --code P0102 --title "合并有序链表" --difficulty easy --mode stdio --kp K01-01,K01-02
  ds-admin gen-tests --problem 01_linear_list/P01_reverse_linked_list
  ds-admin verify
  ds-admin coverage
  ds-admin build-manifest --version 1.1.0 --changelog "Add chapter 02"
  ds-admin export-student --out ./dist-student-bank
`);
}

async function handleNewChapter(
  engine: DsaEngine,
  flags: Record<string, string | boolean>
): Promise<void> {
  const id = requireFlag(flags, 'id');
  const orderRaw = requireFlag(flags, 'order');
  const title = requireFlag(flags, 'title');
  const desc = getStringFlag(flags, 'desc');
  const asJson = getBoolFlag(flags, 'json');

  const order = Number(orderRaw);
  if (!Number.isFinite(order) || !Number.isInteger(order)) {
    throw new Error(`Invalid --order "${orderRaw}". Expected an integer.`);
  }

  const opts: { id: string; order: number; title: string; description?: string } = {
    id,
    order,
    title,
  };
  if (desc !== undefined) {
    opts.description = desc;
  }

  const chapterDir = await engine.admin.createChapter(opts);

  if (asJson) {
    process.stdout.write(
      JSON.stringify({ ok: true, id, order, title, chapterDir }, null, 2) + '\n'
    );
    return;
  }

  console.log('');
  console.log(`${ansi.green('✓')} Created chapter ${ansi.bold(id)} (${title})`);
  console.log(`  Path: ${chapterDir}`);
  console.log('');
}

async function handleNewProblem(
  engine: DsaEngine,
  flags: Record<string, string | boolean>
): Promise<void> {
  const chapterId = requireFlag(flags, 'chapter');
  const folderName = requireFlag(flags, 'name');
  const code = requireFlag(flags, 'code');
  const title = requireFlag(flags, 'title');
  const difficulty = parseDifficulty(getStringFlag(flags, 'difficulty'));
  const judgeMode = parseJudgeMode(getStringFlag(flags, 'mode'));
  const languages = parseLanguages(
    getStringFlag(flags, 'lang') ?? getStringFlag(flags, 'languages')
  );
  const knowledgePoints = parseCsvList(getStringFlag(flags, 'kp'));
  const asJson = getBoolFlag(flags, 'json');

  const opts: {
    chapterId: string;
    folderName: string;
    code: string;
    title: string;
    difficulty?: Difficulty;
    judgeMode?: JudgeMode;
    languages?: LanguageId[];
    knowledgePoints?: string[];
  } = {
    chapterId,
    folderName,
    code,
    title,
  };
  if (difficulty !== undefined) {
    opts.difficulty = difficulty;
  }
  if (judgeMode !== undefined) {
    opts.judgeMode = judgeMode;
  }
  if (languages !== undefined) {
    opts.languages = languages;
  }
  if (knowledgePoints !== undefined) {
    opts.knowledgePoints = knowledgePoints;
  }

  const problemDir = await engine.admin.createProblem(opts);
  const problemId = `${chapterId}/${folderName}`;

  if (asJson) {
    process.stdout.write(
      JSON.stringify(
        { ok: true, problemId, code, title, problemDir },
        null,
        2
      ) + '\n'
    );
    return;
  }

  console.log('');
  console.log(
    `${ansi.green('✓')} Created problem ${ansi.bold(`[${code}] ${title}`)} (${problemId})`
  );
  console.log(`  Path: ${problemDir}`);
  console.log(
    ansi.dim(
      `  Next: edit README.md, templates, editorial/std.cpp & editorial/gen.py, then run:`
    )
  );
  console.log(ansi.dim(`    ds-admin gen-tests --problem ${problemId}`));
  console.log(ansi.dim(`    ds-admin verify --problem ${problemId}`));
  console.log('');
}

async function handleGenTests(
  engine: DsaEngine,
  flags: Record<string, string | boolean>,
  restPositionals: string[]
): Promise<void> {
  const problemId = getStringFlag(flags, 'problem') ?? restPositionals[0];
  const asJson = getBoolFlag(flags, 'json');

  if (!problemId) {
    throw new Error('Missing required option: --problem <problemId>');
  }

  const result = await engine.admin.generateTests(problemId);

  if (asJson) {
    process.stdout.write(
      JSON.stringify({ ok: true, problemId, ...result }, null, 2) + '\n'
    );
    return;
  }

  console.log('');
  console.log(
    `${ansi.green('✓')} Generated ${ansi.bold(String(result.generated))} test case(s) for ${ansi.bold(problemId)}`
  );
  console.log(`  Output Dir: ${result.outputDir}`);
  console.log('');
}

async function handleVerify(
  engine: DsaEngine,
  flags: Record<string, string | boolean>,
  restPositionals: string[]
): Promise<void> {
  const problemId = getStringFlag(flags, 'problem') ?? restPositionals[0];
  const asJson = getBoolFlag(flags, 'json');

  const report = await engine.admin.verify(problemId);

  if (asJson) {
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  } else {
    printVerificationReport(report);
  }

  process.exitCode = report.ok ? 0 : 1;
}

async function handleCoverage(
  engine: DsaEngine,
  flags: Record<string, string | boolean>
): Promise<void> {
  const asJson = getBoolFlag(flags, 'json');
  const report = await engine.admin.getCoverage();

  if (asJson) {
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
    return;
  }

  printCoverageReport(report);
}

async function handleBuildManifest(
  engine: DsaEngine,
  flags: Record<string, string | boolean>
): Promise<void> {
  const version = getStringFlag(flags, 'version');
  const changelog = getStringFlag(flags, 'changelog');
  const asJson = getBoolFlag(flags, 'json');

  const opts: { version?: string; changelog?: string } = {};
  if (version !== undefined) {
    opts.version = version;
  }
  if (changelog !== undefined) {
    opts.changelog = changelog;
  }

  const manifest = await engine.admin.buildManifest(opts);

  if (asJson) {
    process.stdout.write(JSON.stringify(manifest, null, 2) + '\n');
    return;
  }

  const problemCount = Object.keys(manifest.problems).length;
  console.log('');
  console.log(`${ansi.green('✓')} Built problem bank manifest`);
  console.log(ansi.dim('─'.repeat(56)));
  console.log(`  Version:      ${ansi.bold(manifest.bank_version)}`);
  console.log(`  Generated At: ${manifest.generated_at}`);
  console.log(`  Chapters:     ${manifest.chapters.length}`);
  console.log(`  Problems:     ${problemCount}`);
  if (manifest.changelog) {
    console.log(`  Changelog:    ${manifest.changelog}`);
  }
  console.log('');
}

async function handleExportStudent(
  engine: DsaEngine,
  flags: Record<string, string | boolean>,
  restPositionals: string[]
): Promise<void> {
  const outArg = getStringFlag(flags, 'out') ?? restPositionals[0];
  const asJson = getBoolFlag(flags, 'json');

  if (!outArg) {
    throw new Error('Missing required option: --out <dir>');
  }

  const resolvedOut = path.resolve(outArg);
  const exportedDir = await engine.admin.exportStudentBank(resolvedOut);

  if (asJson) {
    process.stdout.write(
      JSON.stringify({ ok: true, outputDir: exportedDir }, null, 2) + '\n'
    );
    return;
  }

  console.log('');
  console.log(
    `${ansi.green('✓')} Exported clean student problem bank (without editorial/)`
  );
  console.log(`  Output Dir: ${exportedDir}`);
  console.log('');
}

async function main(): Promise<void> {
  let parsed: ParsedArgs;
  try {
    parsed = parseArgs(process.argv.slice(2));
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`${ansi.red('Error:')} ${msg}`);
    console.error('Run "ds-admin --help" for usage information.');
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

  try {
    const rootArg = getStringFlag(flags, 'root');
    const rootDir = rootArg ? path.resolve(rootArg) : findProjectRoot(process.cwd());
    const engine = createEngine(rootDir);
    const rest = positionals.slice(1);

    switch (subcommand) {
      case 'new-chapter':
        await handleNewChapter(engine, flags);
        break;
      case 'new':
        await handleNewProblem(engine, flags);
        break;
      case 'gen-tests':
        await handleGenTests(engine, flags, rest);
        break;
      case 'verify':
        await handleVerify(engine, flags, rest);
        break;
      case 'coverage':
        await handleCoverage(engine, flags);
        break;
      case 'build-manifest':
        await handleBuildManifest(engine, flags);
        break;
      case 'export-student':
        await handleExportStudent(engine, flags, rest);
        break;
      default:
        throw new Error(
          `Unknown subcommand "${subcommand}". Run "ds-admin --help" to see available commands.`
        );
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`${ansi.bold(ansi.red('Error:'))} ${message}`);
    process.exitCode = 1;
  }
}

void main();
