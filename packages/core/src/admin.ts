import * as fs from 'fs';
import * as path from 'path';
import {
  BankManifest,
  ChapterMeta,
  CoverageItem,
  CoverageReport,
  Difficulty,
  IAdminService,
  IJudgeService,
  IProblemRepository,
  JudgeMode,
  LanguageId,
  ProblemDetail,
  ProblemEntryFile,
  ProblemMeta,
  TestCaseMeta,
  VerificationIssue,
  VerificationReport,
} from './types';
import { loadConfig } from './config';
import { defaultDriverPathForLanguage, defaultFilenameForLanguage, prepareAndCompile } from './judge';
import { naturalCompare } from './scanner';
import { runProcess } from './sandbox';
import { computeManifest } from './sync';

async function pathExists(p: string): Promise<boolean> {
  try {
    await fs.promises.access(p);
    return true;
  } catch {
    return false;
  }
}

async function isDirectory(p: string): Promise<boolean> {
  try {
    const stat = await fs.promises.stat(p);
    return stat.isDirectory();
  } catch {
    return false;
  }
}

async function copyDirExcluding(
  srcDir: string,
  destDir: string,
  excludedNames: Set<string>,
  relPrefix = ''
): Promise<void> {
  await fs.promises.mkdir(destDir, { recursive: true });
  const entries = await fs.promises.readdir(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    if (excludedNames.has(entry.name)) continue;
    const relPath = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
    // Strictly exclude private exam pool chapters (chapters/99_*) and private exam blueprints (exams/*.json)
    if (entry.isDirectory() && relPrefix === 'chapters' && entry.name.startsWith('99_')) {
      continue;
    }
    if (entry.isFile() && relPrefix === 'exams' && entry.name.toLowerCase().endsWith('.json')) {
      continue;
    }
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      await copyDirExcluding(srcPath, destPath, excludedNames, relPath);
    } else if (entry.isFile()) {
      await fs.promises.copyFile(srcPath, destPath);
    }
  }
}

export class AdminService implements IAdminService {
  private readonly bankDir: string;

  constructor(
    private readonly rootDir: string,
    private readonly repo: IProblemRepository,
    private readonly judgeService: IJudgeService
  ) {
    this.bankDir = path.join(rootDir, 'bank');
  }

  async createChapter(opts: {
    id: string;
    order: number;
    title: string;
    description?: string;
  }): Promise<string> {
    const chapterDir = path.join(this.bankDir, 'chapters', opts.id);
    if (await pathExists(chapterDir)) {
      throw new Error(`章节目录已存在: ${chapterDir}`);
    }

    await fs.promises.mkdir(path.join(chapterDir, 'problems'), { recursive: true });

    const meta: ChapterMeta = {
      id: opts.id,
      order: opts.order,
      title: opts.title,
      description: opts.description ?? '',
      knowledge_points: [],
    };

    await fs.promises.writeFile(
      path.join(chapterDir, 'chapter.json'),
      JSON.stringify(meta, null, 2) + '\n',
      'utf8'
    );

    const notesContent = `# ${opts.title}\n\n${opts.description ? `${opts.description}\n\n` : ''}## 核心考点梳理\n\n- 待补充\n\n## 常见易错点\n\n- 待补充\n`;
    await fs.promises.writeFile(path.join(chapterDir, 'notes.md'), notesContent, 'utf8');

    return chapterDir;
  }

  async createProblem(opts: {
    chapterId: string;
    folderName: string;
    code: string;
    title: string;
    difficulty?: Difficulty;
    judgeMode?: JudgeMode;
    languages?: LanguageId[];
    knowledgePoints?: string[];
  }): Promise<string> {
    const chapterDir = path.join(this.bankDir, 'chapters', opts.chapterId);
    if (!(await isDirectory(chapterDir))) {
      throw new Error(`目标章节不存在，请先创建章节: ${opts.chapterId}`);
    }

    const problemDir = path.join(chapterDir, 'problems', opts.folderName);
    if (await pathExists(problemDir)) {
      throw new Error(`题目目录已存在: ${problemDir}`);
    }

    const difficulty: Difficulty = opts.difficulty ?? 'easy';
    const judgeMode: JudgeMode = opts.judgeMode ?? 'stdio';
    const languages: LanguageId[] =
      opts.languages && opts.languages.length > 0 ? opts.languages : ['cpp', 'c', 'py'];
    const knowledgePoints = opts.knowledgePoints ?? [];
    const problemId = `${opts.chapterId}/${opts.folderName}`;

    await Promise.all([
      fs.promises.mkdir(path.join(problemDir, 'templates'), { recursive: true }),
      fs.promises.mkdir(path.join(problemDir, 'tests', 'samples'), { recursive: true }),
      fs.promises.mkdir(path.join(problemDir, 'tests', 'cases'), { recursive: true }),
      fs.promises.mkdir(path.join(problemDir, 'editorial'), { recursive: true }),
    ]);

    if (judgeMode === 'function') {
      await fs.promises.mkdir(path.join(problemDir, 'harness'), { recursive: true });
    }

    const entryFiles: Partial<Record<LanguageId, ProblemEntryFile>> = {};
    for (const lang of languages) {
      const targetFilename = defaultFilenameForLanguage(lang);
      entryFiles[lang] = {
        template: `templates/${targetFilename}`,
        driver: judgeMode === 'function' ? defaultDriverPathForLanguage(lang) : null,
        target_filename: targetFilename,
      };
    }

    const meta: ProblemMeta = {
      schema_version: 1,
      id: problemId,
      code: opts.code,
      title: opts.title,
      difficulty,
      exam_frequency: 'medium',
      knowledge_points: knowledgePoints,
      judge_mode: judgeMode,
      languages,
      limits: {
        time_ms: 1000,
        memory_mb: 256,
        max_output_kb: 1024,
      },
      compare: {
        type: 'ignore_trailing_whitespace',
        float_eps: null,
        spj_script: null,
      },
      entry_files: entryFiles,
    };

    await fs.promises.writeFile(
      path.join(problemDir, 'problem.json'),
      JSON.stringify(meta, null, 2) + '\n',
      'utf8'
    );

    const readme = `# ${opts.code} ${opts.title}

- 难度：${difficulty}
- 评测模式：${judgeMode === 'function' ? '函数模式 (Harness)' : '标准输入输出 (stdio)'}
- 考点：${knowledgePoints.length > 0 ? knowledgePoints.join(', ') : '待补充'}

## 题目描述

给定两个整数 $a$ 和 $b$，请计算并输出 $a + b$。（此为脚手架默认题面，请替换为正式题目描述）

## 输入格式

一行两个整数 $a, b$。

## 输出格式

一行一个整数，表示结果。

## 样例输入 1

\`\`\`
1 2
\`\`\`

## 样例输出 1

\`\`\`
3
\`\`\`

## 数据范围与提示

- $|a|, |b| \\le 10^9$
`;
    await fs.promises.writeFile(path.join(problemDir, 'README.md'), readme, 'utf8');

    // Templates & optional harness drivers
    if (judgeMode === 'function') {
      if (languages.includes('cpp')) {
        await fs.promises.writeFile(
          path.join(problemDir, 'templates', 'solution.cpp'),
          `// @ds-problem: ${problemId}\n\nint solve(int a, int b) {\n    // TODO: 实现函数逻辑\n    return 0;\n}\n`,
          'utf8'
        );
        await fs.promises.writeFile(
          path.join(problemDir, 'harness', 'driver.cpp'),
          `#include <iostream>\n#include "solution.cpp"\n\nint main() {\n    std::ios::sync_with_stdio(false);\n    std::cin.tie(nullptr);\n    int a, b;\n    if (std::cin >> a >> b) {\n        std::cout << solve(a, b) << '\\n';\n    }\n    return 0;\n}\n`,
          'utf8'
        );
      }
      if (languages.includes('c')) {
        await fs.promises.writeFile(
          path.join(problemDir, 'templates', 'solution.c'),
          `// @ds-problem: ${problemId}\n\nint solve(int a, int b) {\n    /* TODO: 实现函数逻辑 */\n    return 0;\n}\n`,
          'utf8'
        );
        await fs.promises.writeFile(
          path.join(problemDir, 'harness', 'driver.c'),
          `#include <stdio.h>\n#include "solution.c"\n\nint main(void) {\n    int a, b;\n    if (scanf("%d %d", &a, &b) == 2) {\n        printf("%d\\n", solve(a, b));\n    }\n    return 0;\n}\n`,
          'utf8'
        );
      }
      if (languages.includes('py')) {
        await fs.promises.writeFile(
          path.join(problemDir, 'templates', 'solution.py'),
          `# @ds-problem: ${problemId}\n\ndef solve(a: int, b: int) -> int:\n    # TODO: 实现函数逻辑\n    return 0\n`,
          'utf8'
        );
        await fs.promises.writeFile(
          path.join(problemDir, 'harness', 'driver.py'),
          `import sys\nfrom solution import solve\n\ndef main() -> None:\n    data = sys.stdin.read().split()\n    if len(data) >= 2:\n        print(solve(int(data[0]), int(data[1])))\n\nif __name__ == "__main__":\n    main()\n`,
          'utf8'
        );
      }

      // Editorial reference solution (function mode)
      await fs.promises.writeFile(
        path.join(problemDir, 'editorial', 'std.cpp'),
        `// @ds-problem: ${problemId}\n\nint solve(int a, int b) {\n    return a + b;\n}\n`,
        'utf8'
      );
    } else {
      if (languages.includes('cpp')) {
        await fs.promises.writeFile(
          path.join(problemDir, 'templates', 'solution.cpp'),
          `// @ds-problem: ${problemId}\n#include <iostream>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // TODO: 编写你的代码\n    return 0;\n}\n`,
          'utf8'
        );
      }
      if (languages.includes('c')) {
        await fs.promises.writeFile(
          path.join(problemDir, 'templates', 'solution.c'),
          `// @ds-problem: ${problemId}\n#include <stdio.h>\n\nint main(void) {\n    /* TODO: 编写你的代码 */\n    return 0;\n}\n`,
          'utf8'
        );
      }
      if (languages.includes('py')) {
        await fs.promises.writeFile(
          path.join(problemDir, 'templates', 'solution.py'),
          `# @ds-problem: ${problemId}\nimport sys\n\ndef main() -> None:\n    # TODO: 编写你的代码\n    pass\n\nif __name__ == "__main__":\n    main()\n`,
          'utf8'
        );
      }

      // Editorial reference solution (stdio mode)
      await fs.promises.writeFile(
        path.join(problemDir, 'editorial', 'std.cpp'),
        `// @ds-problem: ${problemId}\n#include <iostream>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    long long a, b;\n    if (cin >> a >> b) {\n        cout << (a + b) << '\\n';\n    }\n    return 0;\n}\n`,
        'utf8'
      );
    }

    // Samples and Cases
    await fs.promises.writeFile(path.join(problemDir, 'tests', 'samples', '01.in'), '1 2\n', 'utf8');
    await fs.promises.writeFile(path.join(problemDir, 'tests', 'samples', '01.out'), '3\n', 'utf8');

    await fs.promises.writeFile(path.join(problemDir, 'tests', 'cases', '01.in'), '1 2\n', 'utf8');
    await fs.promises.writeFile(path.join(problemDir, 'tests', 'cases', '01.out'), '3\n', 'utf8');

    const casesMeta: TestCaseMeta[] = [
      { id: '01', score: 100, label: '基础样例测试', visibility: 'hint' },
    ];
    await fs.promises.writeFile(
      path.join(problemDir, 'tests', 'cases', 'cases.json'),
      JSON.stringify(casesMeta, null, 2) + '\n',
      'utf8'
    );

    const genPy = `import os
import sys

def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    cases = [
        ("01", "1 2\\n"),
        ("02", "100 200\\n"),
        ("03", "-50 50\\n"),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\\n") as f:
            f.write(content)

if __name__ == "__main__":
    main()
`;
    await fs.promises.writeFile(path.join(problemDir, 'editorial', 'gen.py'), genPy, 'utf8');

    const editorialMd = `# ${opts.code} ${opts.title} - 题解\n\n## 思路分析\n\n- 待补充\n\n## 复杂度分析\n\n- 时间复杂度：$O(1)$\n- 空间复杂度：$O(1)$\n`;
    await fs.promises.writeFile(path.join(problemDir, 'editorial', 'editorial.md'), editorialMd, 'utf8');

    return problemDir;
  }

  async generateTests(problemId: string): Promise<{ generated: number; outputDir: string }> {
    const config = await loadConfig(this.rootDir);
    const detail = await this.repo.getProblemDetail(problemId);
    const editorialDir = path.join(detail.bankDir, 'editorial');
    const genScript = path.join(editorialDir, 'gen.py');
    const casesDir = path.join(detail.bankDir, 'tests', 'cases');

    await fs.promises.mkdir(casesDir, { recursive: true });

    // Step 1: Run gen.py if it exists
    if (await pathExists(genScript)) {
      const pyCmd = config.compilers.py.runCommand || config.compilers.py.command;
      const genRes = await runProcess({
        command: pyCmd,
        args: [genScript, casesDir],
        cwd: detail.bankDir,
        timeLimitMs: 60000,
        maxOutputKb: 1024,
      });
      if (genRes.spawnError || genRes.exitCode !== 0 || genRes.timedOut) {
        throw new Error(
          `数据生成脚本执行失败 (gen.py): ${genRes.spawnError || genRes.stderr || genRes.stdout || 'exitCode=' + String(genRes.exitCode)}`
        );
      }
    }

    // Step 2: Locate reference solution (std.cpp / std.c / std.py)
    const stdInfo = await this.findEditorialStd(editorialDir);
    if (!stdInfo) {
      throw new Error(`未在 ${editorialDir} 中找到标准答案 (std.cpp / std.c / std.py)`);
    }

    // Step 3: Compile reference solution
    const prepared = await prepareAndCompile({
      rootDir: this.rootDir,
      problem: detail,
      sourceFilePath: stdInfo.filePath,
      language: stdInfo.language,
      config,
      buildSubDir: `_admin_gen_${detail.code.replace(/[^a-zA-Z0-9_-]/g, '_')}_${Date.now()}`,
    });

    if (!prepared.compileSuccess) {
      throw new Error(
        `标准答案编译失败 (${stdInfo.filePath}): ${prepared.systemError || prepared.compileOutput}`
      );
    }

    // Step 4: Run reference solution on every .in file in tests/cases/
    const entries = await fs.promises.readdir(casesDir, { withFileTypes: true });
    const inFiles = entries
      .filter((e) => e.isFile() && e.name.endsWith('.in'))
      .map((e) => e.name)
      .sort(naturalCompare);

    const timeLimitMs = Math.max(5000, (detail.meta.limits?.time_ms || 1000) * 5);
    const maxOutputKb = Math.max(4096, detail.meta.limits?.max_output_kb || 1024);

    let generated = 0;
    try {
      for (const inName of inFiles) {
        const base = inName.slice(0, -3);
        const inPath = path.join(casesDir, inName);
        const outPath = path.join(casesDir, `${base}.out`);

        const res = await runProcess({
          command: prepared.runCommand,
          args: prepared.runArgs,
          cwd: prepared.runCwd,
          env: prepared.runEnv,
          stdinPath: inPath,
          stdoutPath: outPath,
          timeLimitMs,
          maxOutputKb,
        });

        if (res.spawnError || res.timedOut || res.outputLimitExceeded || res.exitCode !== 0) {
          throw new Error(
            `标程生成 ${base}.out 失败: ${res.spawnError || (res.timedOut ? '超时' : res.stderr || 'exitCode=' + String(res.exitCode))}`
          );
        }
        generated++;
      }
    } finally {
      await fs.promises.rm(prepared.buildDir, { recursive: true, force: true }).catch(() => undefined);
    }

    return { generated, outputDir: casesDir };
  }

  async verify(problemId?: string): Promise<VerificationReport> {
    const issues: VerificationIssue[] = [];
    const targetIds: string[] = [];

    if (problemId) {
      targetIds.push(problemId);
    } else {
      const all = await this.repo.listProblems();
      for (const p of all) {
        targetIds.push(p.id);
      }
    }

    let checkedProblems = 0;
    let passedProblems = 0;

    for (const id of targetIds) {
      checkedProblems++;
      const problemIssuesStart = issues.length;

      let detail: ProblemDetail;
      try {
        detail = await this.repo.getProblemDetail(id);
      } catch (err) {
        issues.push({
          level: 'error',
          problemId: id,
          message: err instanceof Error ? err.message : String(err),
        });
        continue;
      }

      const meta = detail.meta;
      // 1. Validate problem.json schema
      if (!meta.id || !meta.code || !meta.title) {
        issues.push({
          level: 'error',
          problemId: detail.id,
          message: 'problem.json 缺少必填字段 (id / code / title)',
        });
      }
      if (!meta.limits || typeof meta.limits.time_ms !== 'number' || meta.limits.time_ms <= 0) {
        issues.push({
          level: 'error',
          problemId: detail.id,
          message: 'problem.json 缺少合法的 limits.time_ms 配置',
        });
      }
      if (!meta.compare || !meta.compare.type) {
        issues.push({
          level: 'error',
          problemId: detail.id,
          message: 'problem.json 缺少 compare.type 配置',
        });
      }
      if (!Array.isArray(meta.languages) || meta.languages.length === 0) {
        issues.push({
          level: 'error',
          problemId: detail.id,
          message: 'problem.json 的 languages 不能为空',
        });
      }

      // 2. README check
      if (!detail.readmeContent || detail.readmeContent.trim().length === 0) {
        issues.push({
          level: 'warning',
          problemId: detail.id,
          message: '缺少 README.md 或题面为空',
        });
      }

      // 3. Templates and drivers
      for (const lang of meta.languages ?? []) {
        const entry = meta.entry_files?.[lang];
        if (!entry || !entry.template) {
          issues.push({
            level: 'error',
            problemId: detail.id,
            message: `语言 ${lang} 缺少 entry_files.template 配置`,
          });
        } else {
          const tmplFull = path.join(detail.bankDir, entry.template);
          if (!(await pathExists(tmplFull))) {
            issues.push({
              level: 'error',
              problemId: detail.id,
              message: `语言 ${lang} 模板文件不存在: ${entry.template}`,
            });
          }
        }

        if (meta.judge_mode === 'function') {
          const driverRel = entry?.driver || defaultDriverPathForLanguage(lang);
          const driverFull = path.join(detail.bankDir, driverRel);
          if (!(await pathExists(driverFull))) {
            issues.push({
              level: 'error',
              problemId: detail.id,
              message: `函数模式缺少语言 ${lang} 驱动文件: ${driverRel}`,
            });
          }
        }
      }

      // 4. Paired .in / .out check for samples & cases
      await this.checkPairedTestDir(path.join(detail.bankDir, 'tests', 'samples'), detail.id, 'samples', issues);
      await this.checkPairedTestDir(path.join(detail.bankDir, 'tests', 'cases'), detail.id, 'cases', issues);

      if (detail.cases.length === 0) {
        issues.push({
          level: 'error',
          problemId: detail.id,
          message: 'tests/cases 下没有任何有效的成对测试点 (.in/.out)',
        });
      } else {
        const scoreSum = detail.cases.reduce((acc, c) => acc + c.score, 0);
        if (scoreSum !== 100) {
          issues.push({
            level: 'warning',
            problemId: detail.id,
            message: `测试点总分为 ${scoreSum}（建议合计为 100 分）`,
          });
        }
      }

      // 5. Compile & judge editorial standard solution
      const stdInfo = await this.findEditorialStd(path.join(detail.bankDir, 'editorial'));
      if (!stdInfo) {
        issues.push({
          level: 'warning',
          problemId: detail.id,
          message: '未找到参考标程 (editorial/std.cpp | std.c | std.py)，跳过标程评测',
        });
      } else {
        if (detail.samples.length > 0) {
          const sampleRes = await this.judgeService.judge({
            problemId: detail.id,
            sourceFilePath: stdInfo.filePath,
            language: stdInfo.language,
            mode: 'samples',
            recordProgress: false,
          });
          if (sampleRes.verdict !== 'AC' || sampleRes.passed !== sampleRes.total) {
            issues.push({
              level: 'error',
              problemId: detail.id,
              message: `标程未通过公开样例: ${sampleRes.verdict} (${sampleRes.passed}/${sampleRes.total})${sampleRes.compileOutput ? ' - ' + sampleRes.compileOutput.slice(0, 160) : ''}`,
            });
          }
        }

        if (detail.cases.length > 0) {
          const allRes = await this.judgeService.judge({
            problemId: detail.id,
            sourceFilePath: stdInfo.filePath,
            language: stdInfo.language,
            mode: 'all',
            recordProgress: false,
          });
          if (allRes.verdict !== 'AC' || allRes.passed !== allRes.total) {
            const firstBad = allRes.cases.find((c) => c.status !== 'AC');
            const detailMsg = firstBad
              ? `首个失败点 #${firstBad.caseId} [${firstBad.status}] ${firstBad.diagnostic ?? ''}`
              : allRes.compileOutput?.slice(0, 160) ?? '';
            issues.push({
              level: 'error',
              problemId: detail.id,
              message: `标程未通过全部测试点: ${allRes.verdict} (${allRes.passed}/${allRes.total}) ${detailMsg}`.trim(),
            });
          }
        }
      }

      const problemErrors = issues
        .slice(problemIssuesStart)
        .filter((item) => item.level === 'error');
      if (problemErrors.length === 0) {
        passedProblems++;
      }
    }

    const hasAnyError = issues.some((i) => i.level === 'error');
    return {
      ok: !hasAnyError,
      checkedProblems,
      passedProblems,
      issues,
    };
  }

  async getCoverage(): Promise<CoverageReport> {
    const [syllabus, problems] = await Promise.all([
      this.repo.getSyllabus(),
      this.repo.listProblems(),
    ]);

    const map = new Map<string, string[]>();
    for (const p of problems) {
      for (const kpId of p.knowledgePoints) {
        const arr = map.get(kpId) ?? [];
        arr.push(p.id);
        map.set(kpId, arr);
      }
    }

    const items: CoverageItem[] = syllabus.knowledge_points.map((kp) => {
      const problemIds = map.get(kp.id) ?? [];
      return {
        knowledgePoint: kp,
        problemIds,
        covered: problemIds.length > 0,
      };
    });

    const totalKnowledgePoints = items.length;
    const coveredCount = items.filter((i) => i.covered).length;
    const coverageRate = totalKnowledgePoints > 0 ? coveredCount / totalKnowledgePoints : 0;

    return {
      totalKnowledgePoints,
      coveredCount,
      coverageRate,
      items,
    };
  }

  async buildManifest(opts?: { version?: string; changelog?: string }): Promise<BankManifest> {
    const manifest = await computeManifest(this.bankDir, opts);
    const manifestPath = path.join(this.bankDir, 'manifest.json');
    await fs.promises.mkdir(this.bankDir, { recursive: true });
    await fs.promises.writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    return manifest;
  }

  async exportStudentBank(outputDir: string): Promise<string> {
    const resolvedOut = path.resolve(outputDir);
    if (resolvedOut === path.resolve(this.bankDir)) {
      throw new Error('导出目录不能与源 bank 目录相同');
    }
    await fs.promises.rm(resolvedOut, { recursive: true, force: true }).catch(() => undefined);
    await copyDirExcluding(this.bankDir, resolvedOut, new Set(['editorial', '.git', '99_exam_pool']));

    // Recompute manifest.json inside the exported student bank so private 99_* exam pools never leak into manifest
    let prevVersion: string | undefined;
    let prevChangelog: string | undefined;
    try {
      const raw = await fs.promises.readFile(path.join(this.bankDir, 'manifest.json'), 'utf8');
      const parsed = JSON.parse(raw) as Partial<BankManifest>;
      if (typeof parsed.bank_version === 'string') prevVersion = parsed.bank_version;
      if (typeof parsed.changelog === 'string') prevChangelog = parsed.changelog;
    } catch {
      // ignore
    }
    const cleanManifest = await computeManifest(resolvedOut, {
      version: prevVersion,
      changelog: prevChangelog,
    });
    await fs.promises.writeFile(
      path.join(resolvedOut, 'manifest.json'),
      JSON.stringify(cleanManifest, null, 2) + '\n',
      'utf8'
    );
    return resolvedOut;
  }

  private async findEditorialStd(
    editorialDir: string
  ): Promise<{ filePath: string; language: LanguageId } | null> {
    const candidates: Array<{ name: string; language: LanguageId }> = [
      { name: 'std.cpp', language: 'cpp' },
      { name: 'std.c', language: 'c' },
      { name: 'std.py', language: 'py' },
    ];
    for (const cand of candidates) {
      const fullPath = path.join(editorialDir, cand.name);
      if (await pathExists(fullPath)) {
        return { filePath: fullPath, language: cand.language };
      }
    }
    return null;
  }

  private async checkPairedTestDir(
    dirPath: string,
    problemId: string,
    label: string,
    issues: VerificationIssue[]
  ): Promise<void> {
    if (!(await isDirectory(dirPath))) {
      return;
    }
    const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });
    const ins = new Set<string>();
    const outs = new Set<string>();

    for (const entry of entries) {
      if (!entry.isFile()) continue;
      if (entry.name.endsWith('.in')) ins.add(entry.name.slice(0, -3));
      if (entry.name.endsWith('.out')) outs.add(entry.name.slice(0, -4));
    }

    for (const id of ins) {
      if (!outs.has(id)) {
        issues.push({
          level: 'error',
          problemId,
          message: `tests/${label}/${id}.in 缺少对应的 ${id}.out 文件`,
        });
      }
    }
    for (const id of outs) {
      if (!ins.has(id)) {
        issues.push({
          level: 'error',
          problemId,
          message: `tests/${label}/${id}.out 缺少对应的 ${id}.in 文件`,
        });
      }
    }
  }
}
