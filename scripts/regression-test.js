#!/usr/bin/env node
'use strict';

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const coreDistPath = path.resolve(__dirname, '..', 'packages', 'core', 'dist', 'index.js');
if (!fs.existsSync(coreDistPath)) {
  console.error('Error: @dsa/core is not built yet. Run "npm run build" first.');
  process.exit(1);
}

const { createEngine, prepareDebugTarget } = require(coreDistPath);

function writeFileSyncEnsure(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
}

function createProblemFixture(rootDir, opts) {
  const chapterId = opts.chapterId || '01_regression';
  const folderName = opts.folderName;
  const problemId = `${chapterId}/${folderName}`;
  const bankDir = path.join(rootDir, 'bank', 'chapters', chapterId, 'problems', folderName);

  const chapterJsonPath = path.join(rootDir, 'bank', 'chapters', chapterId, 'chapter.json');
  if (!fs.existsSync(chapterJsonPath)) {
    writeFileSyncEnsure(
      chapterJsonPath,
      JSON.stringify(
        {
          id: chapterId,
          order: 1,
          title: 'Regression Chapter',
          description: 'Automated test fixtures',
          knowledge_points: ['KP01'],
        },
        null,
        2
      )
    );
  }

  const meta = {
    schema_version: 1,
    id: problemId,
    code: opts.code,
    title: opts.title,
    difficulty: 'easy',
    exam_frequency: 'high',
    knowledge_points: ['KP01'],
    judge_mode: opts.judgeMode || 'stdio',
    languages: ['cpp'],
    limits: {
      time_ms: opts.timeMs ?? 2000,
      memory_mb: opts.memoryMb ?? 256,
      max_output_kb: opts.maxOutputKb ?? 1024,
    },
    compare: opts.compare || { type: 'ignore_trailing_whitespace' },
    entry_files: {
      cpp: {
        template: 'templates/solution.cpp',
        driver: opts.judgeMode === 'function' ? 'harness/driver.cpp' : null,
        target_filename: 'solution.cpp',
      },
    },
  };

  writeFileSyncEnsure(path.join(bankDir, 'problem.json'), JSON.stringify(meta, null, 2));
  writeFileSyncEnsure(path.join(bankDir, 'README.md'), `# ${opts.title}\n`);
  writeFileSyncEnsure(
    path.join(bankDir, 'templates', 'solution.cpp'),
    opts.template || '// initial template\nint main() { return 0; }\n'
  );

  if (opts.driver) {
    writeFileSyncEnsure(path.join(bankDir, 'harness', 'driver.cpp'), opts.driver);
  }
  if (opts.spjScript) {
    writeFileSyncEnsure(path.join(bankDir, 'tests', 'spj.py'), opts.spjScript);
  }

  const samples = opts.samples || [];
  for (const s of samples) {
    writeFileSyncEnsure(path.join(bankDir, 'tests', 'samples', `${s.id}.in`), s.in);
    writeFileSyncEnsure(path.join(bankDir, 'tests', 'samples', `${s.id}.out`), s.out);
  }

  const cases = opts.cases || [];
  for (const c of cases) {
    writeFileSyncEnsure(path.join(bankDir, 'tests', 'cases', `${c.id}.in`), c.in);
    writeFileSyncEnsure(path.join(bankDir, 'tests', 'cases', `${c.id}.out`), c.out);
  }

  return { problemId, bankDir };
}

async function main() {
  const sandboxRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'dsa_regression_'));
  let passed = 0;
  let failed = 0;
  let warned = 0;

  async function runTest(name, fn) {
    const start = Date.now();
    try {
      const outcome = await fn();
      const ms = Date.now() - start;
      if (outcome && outcome.skipped) {
        warned++;
        console.log(`  [WARN/SKIP] ${name} (${ms}ms) - ${outcome.reason}`);
      } else {
        passed++;
        console.log(`  [PASS]      ${name} (${ms}ms)`);
      }
    } catch (err) {
      failed++;
      const ms = Date.now() - start;
      console.error(`  [FAIL]      ${name} (${ms}ms)`);
      console.error(`              ${err instanceof Error ? err.stack || err.message : String(err)}`);
    }
  }

  try {
    console.log(`\nDSA_Code_Helper Core Regression Test Suite`);
    console.log(`Sandbox: ${sandboxRoot}\n`);

    // Base syllabus
    writeFileSyncEnsure(
      path.join(sandboxRoot, 'bank', 'syllabus.json'),
      JSON.stringify(
        {
          course: 'DSA Regression',
          version: '1.0.0',
          knowledge_points: [
            {
              id: 'KP01',
              chapter: '01_regression',
              name: 'Core Verification',
              exam_weight: 5,
              tags: ['test'],
              pitfalls: [],
            },
          ],
        },
        null,
        2
      )
    );

    // Fixtures
    const pStdio = createProblemFixture(sandboxRoot, {
      folderName: 'P01_stdio',
      code: 'R01',
      title: 'A+B Stdio',
      template: '// template v1\n#include <iostream>\nint main() { return 0; }\n',
      samples: [{ id: '01', in: '3 5\n', out: '8\n' }],
      cases: [
        { id: '01', in: '3 5\n', out: '8\n' },
        { id: '02', in: '-10 25\n', out: '15\n' },
      ],
    });

    const pFunc = createProblemFixture(sandboxRoot, {
      folderName: 'P02_func',
      code: 'R02',
      title: 'Function Harness Add',
      judgeMode: 'function',
      driver: [
        '#include <iostream>',
        '#include "solution.cpp"',
        'int main() {',
        '  int a, b;',
        '  if (std::cin >> a >> b) {',
        '    std::cout << solve_add(a, b) << "\\n";',
        '  }',
        '  return 0;',
        '}',
        '',
      ].join('\n'),
      template: 'int solve_add(int a, int b) {\n  return 0;\n}\n',
      samples: [{ id: '01', in: '4 7\n', out: '11\n' }],
      cases: [{ id: '01', in: '4 7\n', out: '11\n' }],
    });

    const pSpj = createProblemFixture(sandboxRoot, {
      folderName: 'P03_spj',
      code: 'R03',
      title: 'SPJ Pair Sum',
      compare: { type: 'spj', spj_script: 'tests/spj.py' },
      spjScript: [
        'import sys',
        'with open(sys.argv[1], "r", encoding="utf-8") as f:',
        '    n = int(f.read().strip())',
        'with open(sys.argv[3], "r", encoding="utf-8") as f:',
        '    parts = f.read().strip().split()',
        'if len(parts) != 2:',
        '    sys.stderr.write("Expected two integers\\n")',
        '    sys.exit(1)',
        'a, b = int(parts[0]), int(parts[1])',
        'if a > 0 and b > 0 and a + b == n:',
        '    sys.exit(0)',
        'sys.stderr.write(f"Invalid pair: {a}, {b} for n={n}\\n")',
        'sys.exit(1)',
        '',
      ].join('\n'),
      cases: [{ id: '01', in: '10\n', out: '1 9\n' }],
    });

    const pWa = createProblemFixture(sandboxRoot, {
      folderName: 'P04_wa',
      code: 'R04',
      title: 'Multi-line WA Diff',
      cases: [{ id: '01', in: '1\n', out: 'first_line\nexpected_42\nthird_line\n' }],
    });

    const pTle = createProblemFixture(sandboxRoot, {
      folderName: 'P05_tle',
      code: 'R05',
      title: 'TLE Guard',
      timeMs: 300,
      cases: [{ id: '01', in: '1\n', out: '1\n' }],
    });

    const pMle = createProblemFixture(sandboxRoot, {
      folderName: 'P06_mle',
      code: 'R06',
      title: 'MLE Guard',
      timeMs: 3000,
      memoryMb: 32,
      cases: [{ id: '01', in: '1\n', out: '1\n' }],
    });

    const pOle = createProblemFixture(sandboxRoot, {
      folderName: 'P07_ole',
      code: 'R07',
      title: 'OLE Guard',
      timeMs: 3000,
      maxOutputKb: 64,
      cases: [{ id: '01', in: '1\n', out: 'ok\n' }],
    });

    const pFloat = createProblemFixture(sandboxRoot, {
      folderName: 'P08_float',
      code: 'R08',
      title: 'Float Eps Compare',
      compare: { type: 'float_eps', float_eps: 1e-5 },
      cases: [{ id: '01', in: '1\n', out: '3.1415926\n' }],
    });

    const engine = createEngine(sandboxRoot);
    const scratchSrcDir = path.join(sandboxRoot, '_src');
    fs.mkdirSync(scratchSrcDir, { recursive: true });

    // Test 1: AC (stdio + function harness + SPJ)
    await runTest('Test 1: AC (stdio + function harness + SPJ)', async () => {
      const stdioSrc = path.join(scratchSrcDir, 'ac_stdio.cpp');
      writeFileSyncEnsure(
        stdioSrc,
        '#include <iostream>\nint main(){ long long a, b; std::cin >> a >> b; std::cout << (a + b) << "\\n"; return 0; }\n'
      );
      const r1 = await engine.judge.judge({
        problemId: pStdio.problemId,
        sourceFilePath: stdioSrc,
        mode: 'all',
      });
      assert.strictEqual(r1.verdict, 'AC', `Expected stdio AC, got ${r1.verdict}`);
      assert.strictEqual(r1.score, r1.maxScore);

      const funcSrc = path.join(scratchSrcDir, 'ac_func.cpp');
      writeFileSyncEnsure(funcSrc, 'int solve_add(int a, int b) { return a + b; }\n');
      const r2 = await engine.judge.judge({
        problemId: pFunc.problemId,
        sourceFilePath: funcSrc,
        mode: 'all',
      });
      assert.strictEqual(r2.verdict, 'AC', `Expected function harness AC, got ${r2.verdict}`);

      const spjSrc = path.join(scratchSrcDir, 'ac_spj.cpp');
      writeFileSyncEnsure(
        spjSrc,
        '#include <iostream>\nint main(){ int n; std::cin >> n; std::cout << 3 << " " << (n - 3) << "\\n"; return 0; }\n'
      );
      const r3 = await engine.judge.judge({
        problemId: pSpj.problemId,
        sourceFilePath: spjSrc,
        mode: 'all',
      });
      assert.strictEqual(r3.verdict, 'AC', `Expected SPJ AC, got ${r3.verdict}`);
    });

    // Test 2: WA with diff details
    await runTest('Test 2: WA (diff lineNumber / expectedSnippet / actualSnippet)', async () => {
      const waSrc = path.join(scratchSrcDir, 'wa.cpp');
      writeFileSyncEnsure(
        waSrc,
        '#include <iostream>\nint main(){ std::cout << "first_line\\nactual_99\\nthird_line\\n"; return 0; }\n'
      );
      const r = await engine.judge.judge({
        problemId: pWa.problemId,
        sourceFilePath: waSrc,
        mode: 'all',
      });
      assert.strictEqual(r.verdict, 'WA');
      assert.ok(r.cases.length === 1 && r.cases[0].diff, 'Expected diff object on WA case');
      assert.strictEqual(r.cases[0].diff.lineNumber, 2);
      assert.ok(r.cases[0].diff.expectedSnippet.includes('expected_42'));
      assert.ok(r.cases[0].diff.actualSnippet.includes('actual_99'));
    });

    // Test 3: CE
    await runTest('Test 3: CE (syntax error -> CE & non-empty compileOutput)', async () => {
      const ceSrc = path.join(scratchSrcDir, 'ce.cpp');
      writeFileSyncEnsure(ceSrc, 'int main() { this_is_not_valid_cpp ??? }\n');
      const r = await engine.judge.judge({
        problemId: pStdio.problemId,
        sourceFilePath: ceSrc,
        mode: 'all',
      });
      assert.strictEqual(r.verdict, 'CE');
      assert.ok(r.compileOutput && r.compileOutput.trim().length > 0, 'Expected non-empty compileOutput');
    });

    // Test 4: TLE
    await runTest('Test 4: TLE (infinite loop under 300ms limit)', async () => {
      const tleSrc = path.join(scratchSrcDir, 'tle.cpp');
      writeFileSyncEnsure(
        tleSrc,
        'int main() { volatile int x = 0; while (true) { x = x + 1; } return x; }\n'
      );
      const t0 = Date.now();
      const r = await engine.judge.judge({
        problemId: pTle.problemId,
        sourceFilePath: tleSrc,
        mode: 'all',
      });
      const wallMs = Date.now() - t0;
      assert.strictEqual(r.verdict, 'TLE', `Expected TLE, got ${r.verdict}`);
      assert.ok(wallMs < 15000, `TLE took too long to terminate (${wallMs}ms)`);
    });

    // Test 5: MLE
    await runTest('Test 5: MLE (>64MB allocation under 32MB limit)', async () => {
      const mleSrc = path.join(scratchSrcDir, 'mle.cpp');
      writeFileSyncEnsure(
        mleSrc,
        [
          '#include <iostream>',
          '#include <vector>',
          'int main() {',
          '  const std::size_t sz = 80ULL * 1024ULL * 1024ULL;',
          '  std::vector<unsigned char> buf(sz, 1);',
          '  volatile unsigned long long sum = 0;',
          '  for (std::size_t i = 0; i < sz; i += 4096) {',
          '    buf[i] = static_cast<unsigned char>(i & 0xFF);',
          '    sum += buf[i];',
          '  }',
          '  std::cout << (sum > 0 ? 1 : 0) << "\\n";',
          '  return 0;',
          '}',
          '',
        ].join('\n')
      );
      const r = await engine.judge.judge({
        problemId: pMle.problemId,
        sourceFilePath: mleSrc,
        mode: 'all',
      });
      if (r.maxMemoryKb === 0 && r.verdict !== 'MLE') {
        return {
          skipped: true,
          reason: `Memory monitor unavailable on platform ${process.platform} (maxMemoryKb=0)`,
        };
      }
      assert.strictEqual(
        r.verdict,
        'MLE',
        `Expected MLE, got ${r.verdict} (maxMemoryKb=${r.maxMemoryKb})`
      );
      assert.ok(r.maxMemoryKb > 0, `Expected maxMemoryKb > 0, got ${r.maxMemoryKb}`);
    });

    // Test 6: OLE
    await runTest('Test 6: OLE (2MB stdout under 64KB limit)', async () => {
      const oleSrc = path.join(scratchSrcDir, 'ole.cpp');
      writeFileSyncEnsure(
        oleSrc,
        [
          '#include <iostream>',
          '#include <string>',
          'int main() {',
          '  std::string block(4096, \'A\');',
          '  for (int i = 0; i < 600; ++i) {',
          '    std::cout << block << "\\n";',
          '  }',
          '  return 0;',
          '}',
          '',
        ].join('\n')
      );
      const r = await engine.judge.judge({
        problemId: pOle.problemId,
        sourceFilePath: oleSrc,
        mode: 'all',
      });
      assert.strictEqual(r.verdict, 'OLE', `Expected OLE, got ${r.verdict}`);
    });

    // Test 7: RE with Chinese diagnostic
    await runTest('Test 7: RE (null pointer dereference -> RE + Chinese diagnostic)', async () => {
      const reSrc = path.join(scratchSrcDir, 're.cpp');
      writeFileSyncEnsure(
        reSrc,
        'int main() { volatile int* p = nullptr; *p = 42; return *p; }\n'
      );
      const r = await engine.judge.judge({
        problemId: pStdio.problemId,
        sourceFilePath: reSrc,
        mode: 'all',
      });
      assert.strictEqual(r.verdict, 'RE', `Expected RE, got ${r.verdict}`);
      const diag = r.cases[0]?.diagnostic || '';
      assert.ok(/[\u4e00-\u9fa5]/.test(diag), `Expected Chinese diagnostic, got "${diag}"`);
    });

    // Test 8: float_eps comparator
    await runTest('Test 8: float_eps comparator (within 1e-5 passes, outside fails)', async () => {
      const okSrc = path.join(scratchSrcDir, 'float_ok.cpp');
      writeFileSyncEnsure(
        okSrc,
        '#include <iostream>\nint main(){ std::cout << "3.141598\\n"; return 0; }\n'
      );
      const rOk = await engine.judge.judge({
        problemId: pFloat.problemId,
        sourceFilePath: okSrc,
        mode: 'all',
      });
      assert.strictEqual(rOk.verdict, 'AC', `Expected float_eps AC, got ${rOk.verdict}`);

      const badSrc = path.join(scratchSrcDir, 'float_bad.cpp');
      writeFileSyncEnsure(
        badSrc,
        '#include <iostream>\nint main(){ std::cout << "3.141700\\n"; return 0; }\n'
      );
      const rBad = await engine.judge.judge({
        problemId: pFloat.problemId,
        sourceFilePath: badSrc,
        mode: 'all',
      });
      assert.strictEqual(rBad.verdict, 'WA', `Expected float_eps WA, got ${rBad.verdict}`);
    });

    // Test 9: Sync template conflict
    await runTest('Test 9: Sync template conflict (.new generated, student code preserved)', async () => {
      const firstSync = await engine.sync.syncNow();
      assert.ok(firstSync.workspaceInitializedCount >= 1);

      const studentFile = path.join(sandboxRoot, 'workspace', '01_regression', 'P01_stdio', 'solution.cpp');
      assert.ok(fs.existsSync(studentFile), 'Expected student workspace file to be initialized');

      const studentCode = '// MY_CUSTOM_STUDENT_SOLUTION\n#include <iostream>\nint main(){ int a,b; std::cin>>a>>b; std::cout<<a+b<<"\\n"; }\n';
      fs.writeFileSync(studentFile, studentCode, 'utf8');

      // Update bank template
      const bankTemplate = path.join(pStdio.bankDir, 'templates', 'solution.cpp');
      const newTemplateCode = '// UPDATED_TEMPLATE_V2\n#include <iostream>\nint main(){ return 0; }\n';
      fs.writeFileSync(bankTemplate, newTemplateCode, 'utf8');

      const secondSync = await engine.sync.syncNow();
      const conflict = secondSync.templateConflicts.find((c) => c.problemId === pStdio.problemId);
      assert.ok(conflict, 'Expected template conflict to be reported for P01_stdio');
      assert.ok(
        conflict.newTemplatePath.endsWith('solution.cpp.new'),
        `Expected .new path, got ${conflict.newTemplatePath}`
      );
      assert.ok(fs.existsSync(conflict.newTemplatePath), 'Expected solution.cpp.new to exist');
      assert.strictEqual(fs.readFileSync(conflict.newTemplatePath, 'utf8'), newTemplateCode);
      assert.strictEqual(
        fs.readFileSync(studentFile, 'utf8'),
        studentCode,
        'Student code must be preserved untouched'
      );

      // Bonus check: debug-prepare on function-mode problem works cleanly
      const funcWsFile = path.join(sandboxRoot, 'workspace', '01_regression', 'P02_func', 'solution.cpp');
      fs.writeFileSync(funcWsFile, 'int solve_add(int a, int b) { return a + b; }\n', 'utf8');
      const dbg = await prepareDebugTarget({
        rootDir: sandboxRoot,
        repo: engine.repo,
        filePath: funcWsFile,
      });
      assert.ok(fs.existsSync(dbg.binaryPath), 'Expected debug_target binary to exist');
      assert.ok(fs.existsSync(dbg.inputFilePath), 'Expected debug_input.txt to exist');
      assert.strictEqual(dbg.hasSampleInput, true);
    });

    // Test 10: ExamService reservation lifecycle
    await runTest('Test 10: ExamService lifecycle (list -> start -> submit -> finish)', async () => {
      const blueprintPath = path.join(sandboxRoot, 'bank', 'exams', 'mock_regression.json');
      writeFileSyncEnsure(
        blueprintPath,
        JSON.stringify(
          {
            id: 'mock_regression',
            title: 'Regression Timed Mock Exam',
            description: 'Temporary exam blueprint for regression testing',
            durationMinutes: 60,
            allowedLanguages: ['cpp'],
            questions: [
              { order: 1, problemId: pStdio.problemId, weight: 40, alias: 'Q1_Add' },
              { order: 2, problemId: pFunc.problemId, weight: 60, alias: 'Q2_Func' },
            ],
          },
          null,
          2
        )
      );

      const exams = await engine.exam.listExams();
      assert.strictEqual(exams.length, 1);
      assert.strictEqual(exams[0].id, 'mock_regression');

      const session = await engine.exam.startExam('mock_regression');
      assert.strictEqual(session.status, 'running');
      assert.ok(session.workspaceDir.includes(path.join('workspace', '_exams')));
      assert.ok(fs.existsSync(session.workspaceDir));

      const active = await engine.exam.getActiveSession();
      assert.ok(active && active.sessionId === session.sessionId);

      // Verify regular workspace file was NOT overwritten
      const regularWsFile = path.join(sandboxRoot, 'workspace', '01_regression', 'P01_stdio', 'solution.cpp');
      assert.ok(
        fs.readFileSync(regularWsFile, 'utf8').includes('MY_CUSTOM_STUDENT_SOLUTION'),
        'Starting exam must not overwrite regular chapter solution'
      );

      // Submit Q1 in isolated exam workspace
      const examQ1File = path.join(session.workspaceDir, 'Q01_Q1_Add', 'solution.cpp');
      assert.ok(fs.existsSync(examQ1File), `Expected exam file ${examQ1File}`);
      const resolvedFromExam = await engine.repo.resolveProblemByFilePath(examQ1File);
      assert.strictEqual(resolvedFromExam, pStdio.problemId);

      fs.writeFileSync(
        examQ1File,
        '// @ds-problem: 01_regression/P01_stdio\n#include <iostream>\nint main(){ long long a, b; std::cin >> a >> b; std::cout << (a + b) << "\\n"; return 0; }\n',
        'utf8'
      );

      const subSummary = await engine.exam.submitExamQuestion(
        session.sessionId,
        pStdio.problemId,
        examQ1File
      );
      assert.strictEqual(subSummary.verdict, 'AC');

      const finished = await engine.exam.finishExam(session.sessionId);
      assert.strictEqual(finished.status, 'submitted');
      assert.ok(finished.finishedAt);
      assert.strictEqual(finished.totalScore, 40);
      assert.strictEqual(finished.maxTotalScore, 100);
      assert.strictEqual(finished.submissions[pStdio.problemId].verdict, 'AC');
      assert.strictEqual(finished.submissions[pStdio.problemId].score, 40);

      const activeAfterFinish = await engine.exam.getActiveSession();
      assert.strictEqual(activeAfterFinish, null);
    });
  } finally {
    fs.rmSync(sandboxRoot, { recursive: true, force: true });
  }

  console.log(`\nSummary: ${passed} passed, ${warned} warned/skipped, ${failed} failed.\n`);
  if (failed > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
