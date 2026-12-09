import * as fs from 'fs';
import * as path from 'path';
import { spawn } from 'child_process';
import { DiffDetail, ProblemCompareConfig } from './types';
import { detectPythonCommand } from './config';

export interface CompareResult {
  passed: boolean;
  diff?: DiffDetail;
  error?: string;
}

export interface CompareOutputsOptions {
  compare: ProblemCompareConfig;
  inputPath: string;
  expectedPath: string;
  actualPath: string;
  problemDir?: string;
  pythonCommand?: string;
}

const MAX_SNIPPET_CHARS = 300;
const MAX_SNIPPET_LINES = 12;

export function truncateText(
  text: string,
  maxChars: number = MAX_SNIPPET_CHARS,
  maxLines: number = MAX_SNIPPET_LINES
): string {
  const normalized = text.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  let truncated = false;
  let result = lines.slice(0, maxLines).join('\n');
  if (lines.length > maxLines) {
    truncated = true;
  }
  if (result.length > maxChars) {
    result = result.slice(0, maxChars);
    truncated = true;
  }
  return truncated ? `${result}...(已截断)` : result;
}

function normalizeLineEndings(text: string): string {
  return text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

function stripTrailingWhitespaceLines(text: string): string[] {
  const lines = normalizeLineEndings(text).split('\n').map((l) => l.replace(/[ \t]+$/, ''));
  while (lines.length > 0 && lines[lines.length - 1] === '') {
    lines.pop();
  }
  return lines;
}

interface IndexedToken {
  value: string;
  line: number;
}

function tokenizeWithLineNumbers(text: string): IndexedToken[] {
  const lines = normalizeLineEndings(text).split('\n');
  const tokens: IndexedToken[] = [];
  for (let i = 0; i < lines.length; i++) {
    const parts = lines[i].trim().split(/\s+/).filter((s) => s.length > 0);
    for (const part of parts) {
      tokens.push({ value: part, line: i + 1 });
    }
  }
  return tokens;
}

export function compareStrings(
  expectedRaw: string,
  actualRaw: string,
  compare: ProblemCompareConfig
): CompareResult {
  const type = compare.type || 'ignore_trailing_whitespace';

  if (type === 'exact') {
    if (expectedRaw === actualRaw) {
      return { passed: true };
    }
    const expLines = expectedRaw.split('\n');
    const actLines = actualRaw.split('\n');
    const maxLen = Math.max(expLines.length, actLines.length);
    for (let i = 0; i < maxLen; i++) {
      const e = expLines[i];
      const a = actLines[i];
      if (e !== a) {
        return {
          passed: false,
          diff: {
            lineNumber: i + 1,
            expectedSnippet: truncateText(e === undefined ? '<EOF>' : JSON.stringify(e)),
            actualSnippet: truncateText(a === undefined ? '<EOF>' : JSON.stringify(a)),
            message: truncateText(`第 ${i + 1} 行严格比对不一致（含空白字符或换行符差异）`),
          },
        };
      }
    }
    return {
      passed: false,
      diff: {
        lineNumber: 1,
        expectedSnippet: truncateText(expectedRaw),
        actualSnippet: truncateText(actualRaw),
        message: '严格比对不一致',
      },
    };
  }

  if (type === 'ignore_trailing_whitespace') {
    const expLines = stripTrailingWhitespaceLines(expectedRaw);
    const actLines = stripTrailingWhitespaceLines(actualRaw);
    const maxLen = Math.max(expLines.length, actLines.length);

    for (let i = 0; i < maxLen; i++) {
      const e = expLines[i];
      const a = actLines[i];
      if (e !== a) {
        const msg =
          e === undefined
            ? `第 ${i + 1} 行多出了额外输出（期望共 ${expLines.length} 行，实际 ${actLines.length} 行）`
            : a === undefined
              ? `第 ${i + 1} 行缺少输出（期望共 ${expLines.length} 行，实际 ${actLines.length} 行）`
              : `第 ${i + 1} 行输出不一致`;
        return {
          passed: false,
          diff: {
            lineNumber: i + 1,
            expectedSnippet: truncateText(e === undefined ? '<EOF>' : e),
            actualSnippet: truncateText(a === undefined ? '<EOF>' : a),
            message: truncateText(msg),
          },
        };
      }
    }
    return { passed: true };
  }

  if (type === 'token' || type === 'float_eps') {
    const eps = typeof compare.float_eps === 'number' && compare.float_eps > 0 ? compare.float_eps : 1e-6;
    const expTokens = tokenizeWithLineNumbers(expectedRaw);
    const actTokens = tokenizeWithLineNumbers(actualRaw);
    const maxLen = Math.max(expTokens.length, actTokens.length);

    for (let i = 0; i < maxLen; i++) {
      const e = expTokens[i];
      const a = actTokens[i];
      if (!e || !a) {
        const lineNum = e?.line ?? a?.line ?? 1;
        return {
          passed: false,
          diff: {
            lineNumber: lineNum,
            expectedSnippet: truncateText(e ? e.value : '<EOF>'),
            actualSnippet: truncateText(a ? a.value : '<EOF>'),
            message: truncateText(
              `输出 Token 数量不一致（期望 ${expTokens.length} 个，实际 ${actTokens.length} 个），差异在第 ${i + 1} 个 Token`
            ),
          },
        };
      }

      if (e.value === a.value) continue;

      if (type === 'float_eps') {
        const eNum = Number(e.value);
        const aNum = Number(a.value);
        if (Number.isFinite(eNum) && Number.isFinite(aNum)) {
          const absDiff = Math.abs(eNum - aNum);
          if (absDiff <= eps || absDiff <= eps * Math.abs(eNum)) {
            continue;
          }
          return {
            passed: false,
            diff: {
              lineNumber: e.line,
              expectedSnippet: truncateText(e.value),
              actualSnippet: truncateText(a.value),
              message: truncateText(
                `第 ${e.line} 行第 ${i + 1} 个数值误差超出允许范围 (eps=${eps}，误差=${absDiff.toExponential(3)})`
              ),
            },
          };
        }
      }

      return {
        passed: false,
        diff: {
          lineNumber: e.line,
          expectedSnippet: truncateText(e.value),
          actualSnippet: truncateText(a.value),
          message: truncateText(`第 ${e.line} 行第 ${i + 1} 个 Token 不一致`),
        },
      };
    }

    return { passed: true };
  }

  return {
    passed: false,
    error: `不支持的比对模式: ${String(type)}`,
  };
}

async function runSpj(
  spjScriptPath: string,
  inputPath: string,
  expectedPath: string,
  actualPath: string,
  pythonCommand: string
): Promise<CompareResult> {
  try {
    await fs.promises.access(spjScriptPath);
  } catch {
    return {
      passed: false,
      error: `SPJ 脚本不存在: ${spjScriptPath}`,
    };
  }

  return new Promise<CompareResult>((resolve) => {
    const child = spawn(pythonCommand, [spjScriptPath, inputPath, expectedPath, actualPath], {
      shell: false,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        try {
          child.kill('SIGKILL');
        } catch {
          // ignore
        }
        resolve({
          passed: false,
          error: 'SPJ 校验脚本执行超时 (10s)',
        });
      }
    }, 10000);

    child.stdout?.on('data', (chunk: Buffer) => {
      if (stdout.length < 4096) {
        stdout += chunk.toString('utf8');
      }
    });

    child.stderr?.on('data', (chunk: Buffer) => {
      if (stderr.length < 4096) {
        stderr += chunk.toString('utf8');
      }
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      if (!settled) {
        settled = true;
        resolve({
          passed: false,
          error: `无法启动 SPJ 脚本 (${pythonCommand}): ${err.message}`,
        });
      }
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      if (settled) return;
      settled = true;
      if (code === 0) {
        resolve({ passed: true });
      } else {
        const msg = (stderr || stdout || `SPJ 返回非零退出码 (${code ?? 'null'})`).trim();
        resolve({
          passed: false,
          diff: {
            lineNumber: 0,
            expectedSnippet: '',
            actualSnippet: '',
            message: truncateText(msg),
          },
        });
      }
    });
  });
}

export async function compareOutputs(options: CompareOutputsOptions): Promise<CompareResult> {
  if (options.compare.type === 'spj') {
    const spjRel = options.compare.spj_script;
    if (!spjRel) {
      return { passed: false, error: '题目配置了 spj 模式，但未指定 spj_script' };
    }
    const spjPath =
      path.isAbsolute(spjRel) || !options.problemDir
        ? spjRel
        : path.join(options.problemDir, spjRel);
    const pyCmd = options.pythonCommand || detectPythonCommand();
    return runSpj(spjPath, options.inputPath, options.expectedPath, options.actualPath, pyCmd);
  }

  try {
    const [expectedContent, actualContent] = await Promise.all([
      fs.promises.readFile(options.expectedPath, 'utf8'),
      fs.promises.readFile(options.actualPath, 'utf8'),
    ]);
    return compareStrings(expectedContent, actualContent, options.compare);
  } catch (err) {
    return {
      passed: false,
      error: `读取比对文件失败: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}
