import * as crypto from 'crypto';
import * as fs from 'fs';
import * as vscode from 'vscode';
import type {
  ChapterSummary,
  JudgeEvent,
  KnowledgeMastery,
  ProblemDetail,
  ProblemProgressEntry,
  ProblemSummary,
  UserProgress,
} from '@dsa/core';

export interface ProblemWebviewOptions {
  viewColumn?: vscode.ViewColumn;
  preserveFocus?: boolean;
  onAction?: (action: 'judgeSamples' | 'judgeCurrent' | 'resetTemplate', problemId: string) => void;
}

export interface DashboardWebviewOptions {
  viewColumn?: vscode.ViewColumn;
  onOpenProblem?: (problemId: string) => void;
  onSyncBank?: () => void;
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getNonce(): string {
  return crypto.randomBytes(16).toString('hex');
}

function sanitizeUrl(url: string): string {
  const trimmed = url.trim();
  if (/^(https?:|mailto:|#)/i.test(trimmed)) {
    return escapeHtml(trimmed);
  }
  return '#';
}

function formatMathExpression(rawMath: string): string {
  let s = escapeHtml(rawMath.trim());

  // Unwrap \text{...}, \mathrm{...}, \operatorname{...}
  s = s.replace(/\\(?:text|mathrm|operatorname|mathbf|mathit)\{([^{}]*)\}/g, '$1');

  // Replace common LaTeX symbols & operators with clean Unicode / readable notation
  const symbolMap: Array<[RegExp, string]> = [
    [/\\leq\b|\\le\b/g, '≤'],
    [/\\geq\b|\\ge\b/g, '≥'],
    [/\\neq\b|\\ne\b/g, '≠'],
    [/\\approx\b/g, '≈'],
    [/\\equiv\b/g, '≡'],
    [/\\times\b/g, '×'],
    [/\\cdot\b/g, '·'],
    [/\\pm\b/g, '±'],
    [/\\infty\b/g, '∞'],
    [/\\rightarrow\b|\\to\b/g, '→'],
    [/\\leftarrow\b/g, '←'],
    [/\\leftrightarrow\b/g, '↔'],
    [/\\Rightarrow\b/g, '⇒'],
    [/\\Leftarrow\b/g, '⇐'],
    [/\\in\b/g, '∈'],
    [/\\notin\b/g, '∉'],
    [/\\subseteq\b/g, '⊆'],
    [/\\subset\b/g, '⊂'],
    [/\\cup\b/g, '∪'],
    [/\\cap\b/g, '∩'],
    [/\\sum\b/g, '∑'],
    [/\\prod\b/g, '∏'],
    [/\\sqrt\b/g, '√'],
    [/\\lfloor\b/g, '⌊'],
    [/\\rfloor\b/g, '⌋'],
    [/\\lceil\b/g, '⌈'],
    [/\\rceil\b/g, '⌉'],
    [/\\alpha\b/g, 'α'],
    [/\\beta\b/g, 'β'],
    [/\\gamma\b/g, 'γ'],
    [/\\delta\b/g, 'δ'],
    [/\\epsilon\b|\\varepsilon\b/g, 'ε'],
    [/\\theta\b/g, 'θ'],
    [/\\Theta\b/g, 'Θ'],
    [/\\Omega\b/g, 'Ω'],
    [/\\omega\b/g, 'ω'],
    [/\\pi\b/g, 'π'],
    [/\\ldots\b|\\cdots\b|\\dots\b/g, '…'],
    [/\\(log|ln|lg|min|max|gcd|lcm|sin|cos|tan|mod)\b/g, '$1'],
    [/\\(?:bmod|pmod)\b/g, ' mod '],
    [/\\(?:left|right)\b/g, ''],
    [/\\[,;:! ]/g, ' '],
    [/\\\{/g, '{'],
    [/\\\}/g, '}'],
  ];

  for (const [pattern, replacement] of symbolMap) {
    s = s.replace(pattern, replacement);
  }

  // Fractions: \frac{a}{b} -> (a)/(b)
  s = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)');

  // Superscripts & subscripts
  s = s.replace(/\^\{([^{}]+)\}/g, '<sup>$1</sup>');
  s = s.replace(/\^([0-9a-zA-Z+\-])/g, '<sup>$1</sup>');
  s = s.replace(/_\{([^{}]+)\}/g, '<sub>$1</sub>');
  s = s.replace(/_([0-9a-zA-Z])/g, '<sub>$1</sub>');

  // Strip stray grouping braces that are not literal escaped braces
  s = s.replace(/[{}]/g, '');
  s = s.replace(/\s{2,}/g, ' ').trim();

  return s;
}

function renderInlineMarkdown(raw: string): string {
  const codeTokens: string[] = [];
  let text = raw.replace(/`([^`]+)`/g, (_match, code: string) => {
    const idx = codeTokens.length;
    codeTokens.push(`<code>${escapeHtml(code)}</code>`);
    return `\u0000CODE${idx}\u0000`;
  });

  // Extract display/inline math ($...$ and $$...$$) before escaping or bold/italic parsing
  const mathTokens: string[] = [];
  text = text.replace(/\$\$([^$\n]+?)\$\$/g, (_match, expr: string) => {
    const idx = mathTokens.length;
    mathTokens.push(`<span class="math-inline math-display">${formatMathExpression(expr)}</span>`);
    return `\u0000MATH${idx}\u0000`;
  });
  text = text.replace(/(^|[^\\$])\$(?!\s)([^$\n]+?)(?<!\s)\$/g, (_match, prefix: string, expr: string) => {
    const idx = mathTokens.length;
    mathTokens.push(`<span class="math-inline">${formatMathExpression(expr)}</span>`);
    return `${prefix}\u0000MATH${idx}\u0000`;
  });

  text = escapeHtml(text);

  // Links: [text](url)
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label: string, url: string) => {
    const safeUrl = sanitizeUrl(url);
    return `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  });

  // Bold: **text** or __text__
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/__([^_]+)__/g, '<strong>$1</strong>');

  // Strikethrough: ~~text~~
  text = text.replace(/~~([^~]+)~~/g, '<del>$1</del>');

  // Italic: *text*
  text = text.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');

  // Restore inline math and code tokens
  text = text.replace(/\u0000MATH(\d+)\u0000/g, (_m, idxStr: string) => {
    return mathTokens[Number(idxStr)] ?? '';
  });
  text = text.replace(/\u0000CODE(\d+)\u0000/g, (_m, idxStr: string) => {
    return codeTokens[Number(idxStr)] ?? '';
  });

  return text;
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) {
    return false;
  }
  const stripped = trimmed.replace(/^\|/, '').replace(/\|$/, '');
  const cells = stripped.split('|').map((c) => c.trim());
  return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((c) => c.trim());
}

/**
 * Lightweight, safe Markdown-to-HTML renderer supporting headings, tables,
 * fenced code blocks, inline code, lists, blockquotes, horizontal rules, and bold/italic.
 */
export function renderMarkdown(markdown: string): string {
  if (!markdown) {
    return '<p class="muted">暂无题面内容</p>';
  }

  const normalized = markdown.replace(/\r\n/g, '\n');

  // Extract fenced code blocks into placeholders first
  const codeBlocks: string[] = [];
  const withPlaceholders = normalized.replace(
    /```([a-zA-Z0-9_+-]*)[ \t]*\n([\s\S]*?)```/g,
    (_m, lang: string, code: string) => {
      const idx = codeBlocks.length;
      const langAttr = lang ? ` class="language-${escapeHtml(lang)}"` : '';
      const langBadge = lang ? `<div class="code-lang">${escapeHtml(lang)}</div>` : '';
      codeBlocks.push(
        `<div class="code-block">${langBadge}<pre><code${langAttr}>${escapeHtml(
          code.replace(/\n$/, '')
        )}</code></pre></div>`
      );
      return `\n\u0000BLOCK${idx}\u0000\n`;
    }
  );

  const lines = withPlaceholders.split('\n');
  const htmlParts: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Placeholder for fenced code block
    const blockMatch = /^\u0000BLOCK(\d+)\u0000$/.exec(trimmed);
    if (blockMatch) {
      htmlParts.push(codeBlocks[Number(blockMatch[1])] ?? '');
      i++;
      continue;
    }

    // Heading
    const headingMatch = /^(#{1,6})\s+(.*)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      htmlParts.push(`<h${level}>${renderInlineMarkdown(headingMatch[2])}</h${level}>`);
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      htmlParts.push('<hr />');
      i++;
      continue;
    }

    // Table
    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = splitTableRow(lines[i]);
      i += 2;
      const bodyRows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        bodyRows.push(splitTableRow(lines[i]));
        i++;
      }
      const thead = `<thead><tr>${headers
        .map((h) => `<th>${renderInlineMarkdown(h)}</th>`)
        .join('')}</tr></thead>`;
      const tbody = `<tbody>${bodyRows
        .map(
          (row) =>
            `<tr>${headers
              .map((_h, colIdx) => `<td>${renderInlineMarkdown(row[colIdx] ?? '')}</td>`)
              .join('')}</tr>`
        )
        .join('')}</tbody>`;
      htmlParts.push(`<div class="table-wrap"><table>${thead}${tbody}</table></div>`);
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      htmlParts.push(
        `<blockquote>${quoteLines.map((l) => renderInlineMarkdown(l)).join('<br />')}</blockquote>`
      );
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*+]\s+/, ''));
        i++;
      }
      htmlParts.push(
        `<ul>${items.map((item) => `<li>${renderInlineMarkdown(item)}</li>`).join('')}</ul>`
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        i++;
      }
      htmlParts.push(
        `<ol>${items.map((item) => `<li>${renderInlineMarkdown(item)}</li>`).join('')}</ol>`
      );
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^\u0000BLOCK\d+\u0000$/.test(lines[i].trim()) &&
      !/^#{1,6}\s+/.test(lines[i].trim()) &&
      !/^[-*+]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('>') &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim()) &&
      !(lines[i].trim().includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length > 0) {
      htmlParts.push(`<p>${paraLines.map((l) => renderInlineMarkdown(l)).join('<br />')}</p>`);
    }
  }

  return htmlParts.join('\n');
}

const BASE_STYLES = `
  :root {
    --dsa-border: var(--vscode-panel-border, rgba(128, 128, 128, 0.28));
    --dsa-surface: var(--vscode-editorWidget-background, rgba(128, 128, 128, 0.08));
    --dsa-code-bg: var(--vscode-textCodeBlock-background, rgba(128, 128, 128, 0.14));
    --dsa-muted: var(--vscode-descriptionForeground, rgba(150, 150, 150, 0.85));
    --dsa-ac: #2da44e;
    --dsa-wa: #cf222e;
    --dsa-tle: #d29922;
    --dsa-re: #a371f7;
    --dsa-ce: #e16f24;
    --dsa-se: #8b949e;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 18px 22px 32px;
    color: var(--vscode-foreground);
    background-color: var(--vscode-editor-background);
    font-family: var(--vscode-font-family, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif);
    font-size: 13.5px;
    line-height: 1.65;
  }
  h1, h2, h3, h4 {
    margin: 1.1em 0 0.5em;
    font-weight: 600;
    line-height: 1.3;
  }
  h1 { font-size: 1.45em; margin-top: 0; }
  h2 { font-size: 1.2em; padding-bottom: 5px; border-bottom: 1px solid var(--dsa-border); }
  h3 { font-size: 1.05em; }
  p { margin: 0.55em 0; }
  ul, ol { padding-left: 1.6em; margin: 0.5em 0; }
  li { margin: 0.25em 0; }
  blockquote {
    margin: 0.8em 0;
    padding: 8px 14px;
    border-left: 3px solid var(--vscode-textLink-foreground, #3794ff);
    background: var(--dsa-surface);
    border-radius: 0 4px 4px 0;
  }
  hr { border: none; border-top: 1px solid var(--dsa-border); margin: 16px 0; }
  a { color: var(--vscode-textLink-foreground, #3794ff); text-decoration: none; }
  a:hover { text-decoration: underline; }
  code {
    font-family: var(--vscode-editor-font-family, 'Consolas', 'Courier New', monospace);
    font-size: 0.92em;
    background: var(--dsa-code-bg);
    padding: 1px 5px;
    border-radius: 4px;
  }
  .math-inline {
    font-family: 'Cambria Math', 'STIX Two Math', 'Times New Roman', var(--vscode-editor-font-family, monospace);
    font-style: italic;
    font-size: 0.98em;
    background: var(--dsa-surface);
    padding: 0 4px;
    border-radius: 3px;
    white-space: nowrap;
  }
  .math-inline sup,
  .math-inline sub {
    font-style: normal;
    font-size: 0.76em;
    line-height: 0;
  }
  .math-display {
    display: inline-block;
    padding: 2px 8px;
    margin: 2px 0;
  }
  pre {
    margin: 0;
    padding: 12px 14px;
    overflow-x: auto;
    background: var(--dsa-code-bg);
    border: 1px solid var(--dsa-border);
    border-radius: 6px;
    font-family: var(--vscode-editor-font-family, 'Consolas', 'Courier New', monospace);
    font-size: 12.5px;
    line-height: 1.5;
  }
  pre code {
    background: none;
    padding: 0;
    border-radius: 0;
    font-size: inherit;
  }
  .code-block { position: relative; margin: 10px 0; }
  .code-lang {
    position: absolute;
    top: 6px;
    right: 10px;
    font-size: 11px;
    color: var(--dsa-muted);
    text-transform: uppercase;
    pointer-events: none;
  }
  .muted { color: var(--dsa-muted); }
  .badge {
    display: inline-flex;
    align-items: center;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 11.5px;
    font-weight: 600;
    line-height: 1.4;
    border: 1px solid transparent;
  }
  .badge-easy { background: rgba(45, 164, 78, 0.16); color: #3fb950; border-color: rgba(45, 164, 78, 0.35); }
  .badge-medium { background: rgba(210, 153, 34, 0.16); color: #e3b341; border-color: rgba(210, 153, 34, 0.35); }
  .badge-hard { background: rgba(207, 34, 46, 0.16); color: #f85149; border-color: rgba(207, 34, 46, 0.35); }
  .badge-neutral { background: var(--dsa-surface); color: var(--vscode-foreground); border-color: var(--dsa-border); }
  .badge-freq-high { background: rgba(248, 81, 73, 0.15); color: #f85149; border-color: rgba(248, 81, 73, 0.32); }
  .badge-freq-medium { background: rgba(56, 139, 253, 0.15); color: #58a6ff; border-color: rgba(56, 139, 253, 0.32); }
  .badge-freq-low { background: var(--dsa-surface); color: var(--dsa-muted); border-color: var(--dsa-border); }
  .badge-tag {
    background: var(--vscode-badge-background, rgba(100, 100, 100, 0.25));
    color: var(--vscode-badge-foreground, var(--vscode-foreground));
    font-weight: 500;
  }
  .badge-ac { background: rgba(45, 164, 78, 0.2); color: #3fb950; border-color: rgba(45, 164, 78, 0.45); }
  .badge-wa { background: rgba(207, 34, 46, 0.2); color: #f85149; border-color: rgba(207, 34, 46, 0.45); }
  .badge-tle, .badge-ole { background: rgba(210, 153, 34, 0.2); color: #e3b341; border-color: rgba(210, 153, 34, 0.45); }
  .badge-re, .badge-mle { background: rgba(163, 113, 247, 0.2); color: #bc8cff; border-color: rgba(163, 113, 247, 0.45); }
  .badge-ce { background: rgba(225, 111, 36, 0.2); color: #f0883e; border-color: rgba(225, 111, 36, 0.45); }
  .badge-se, .badge-running { background: rgba(139, 148, 158, 0.2); color: var(--dsa-muted); border-color: var(--dsa-border); }

  .btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 12px;
    border-radius: 4px;
    border: 1px solid transparent;
    background: var(--vscode-button-background, #0e639c);
    color: var(--vscode-button-foreground, #ffffff);
    font-size: 12.5px;
    font-weight: 500;
    cursor: pointer;
    font-family: inherit;
  }
  .btn:hover { background: var(--vscode-button-hoverBackground, #1177bb); }
  .btn-secondary {
    background: var(--vscode-button-secondaryBackground, var(--dsa-surface));
    color: var(--vscode-button-secondaryForeground, var(--vscode-foreground));
    border-color: var(--dsa-border);
  }
  .btn-secondary:hover { background: var(--vscode-button-secondaryHoverBackground, rgba(128,128,128,0.22)); }
  .btn-xs { padding: 2px 8px; font-size: 11.5px; }

  .table-wrap { overflow-x: auto; margin: 10px 0; }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  th, td {
    padding: 8px 10px;
    border: 1px solid var(--dsa-border);
    text-align: left;
    vertical-align: top;
  }
  th {
    background: var(--dsa-surface);
    font-weight: 600;
  }
  .card {
    background: var(--dsa-surface);
    border: 1px solid var(--dsa-border);
    border-radius: 8px;
    padding: 14px 16px;
  }
`;

// ---------------------------------------------------------------------------
// 1. Problem Detail Webview
// ---------------------------------------------------------------------------

let problemPanel: vscode.WebviewPanel | undefined;
let problemListenerAttached = false;
let problemMessageHandler:
  | ((msg: { type?: string; action?: string; problemId?: string }) => void)
  | undefined;

function readFileSafe(filePath: string): string {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return '(无法读取样例文件)';
  }
}

function buildProblemHtml(
  detail: ProblemDetail,
  progress: ProblemProgressEntry | undefined,
  nonce: string,
  hasActionHandler: boolean
): string {
  const diffLabel =
    detail.difficulty === 'easy'
      ? '简单 Easy'
      : detail.difficulty === 'medium'
        ? '中等 Medium'
        : '困难 Hard';

  const freqLabel =
    detail.examFrequency === 'high'
      ? '🔥 高频考点'
      : detail.examFrequency === 'medium'
        ? '⭐ 中频考点'
        : '常规考点';

  const judgeModeLabel = detail.judgeMode === 'function' ? '函数题' : '标准IO';

  let progressBadge = '<span class="badge badge-neutral">⚪ 未开始</span>';
  if (progress?.status === 'accepted') {
    progressBadge = `<span class="badge badge-ac">✔ 已通过 (${progress.bestScore}/${progress.maxScore})</span>`;
  } else if (progress?.status === 'attempted') {
    progressBadge = `<span class="badge badge-wa">✘ 已尝试 · ${escapeHtml(
      progress.lastVerdict ?? 'WA'
    )} (${progress.bestScore}/${progress.maxScore})</span>`;
  }

  const rejudgeAlert = progress?.needsRejudge
    ? `<div class="alert-warn">⚠️ 本题测试数据在题库同步后已有更新，建议重新提交评测。</div>`
    : '';

  const tagsHtml = detail.knowledgePoints
    .map((kp) => `<span class="badge badge-tag">${escapeHtml(kp)}</span>`)
    .join('');

  const limits = detail.meta.limits;
  const readmeHtml = renderMarkdown(detail.readmeContent);

  const samplesHtml =
    detail.samples.length === 0
      ? '<p class="muted">本题暂无独立公开样例文件。</p>'
      : detail.samples
          .map((sample, idx) => {
            const inputText = readFileSafe(sample.inPath);
            const outputText = readFileSafe(sample.outPath);
            const label = sample.label ? ` — ${escapeHtml(sample.label)}` : '';
            return `
              <div class="sample-card">
                <div class="sample-title">样例 #${idx + 1} (${escapeHtml(sample.id)})${label}</div>
                <div class="sample-grid">
                  <div class="sample-col">
                    <div class="sample-col-header">
                      <span>输入 (Input)</span>
                      <button class="btn btn-secondary btn-xs copy-btn" data-copy-target="sample-in-${idx}">复制</button>
                    </div>
                    <pre id="sample-in-${idx}">${escapeHtml(inputText)}</pre>
                  </div>
                  <div class="sample-col">
                    <div class="sample-col-header">
                      <span>期望输出 (Output)</span>
                      <button class="btn btn-secondary btn-xs copy-btn" data-copy-target="sample-out-${idx}">复制</button>
                    </div>
                    <pre id="sample-out-${idx}">${escapeHtml(outputText)}</pre>
                  </div>
                </div>
              </div>
            `;
          })
          .join('');

  const actionBar = hasActionHandler
    ? `
      <div class="action-bar">
        <button class="btn" data-action="judgeSamples">▶ 运行样例</button>
        <button class="btn" data-action="judgeCurrent">✔ 提交评测</button>
        <button class="btn btn-secondary" data-action="resetTemplate">↺ 重置模板</button>
      </div>
    `
    : '';

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';" />
  <title>[${escapeHtml(detail.code)}] ${escapeHtml(detail.title)}</title>
  <style>
    ${BASE_STYLES}
    .header-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
      margin: 8px 0 12px;
    }
    .limits-bar {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
      gap: 8px;
      margin: 12px 0 16px;
    }
    .limit-item {
      background: var(--dsa-surface);
      border: 1px solid var(--dsa-border);
      border-radius: 6px;
      padding: 8px 10px;
    }
    .limit-label { font-size: 11px; color: var(--dsa-muted); }
    .limit-value { font-size: 13px; font-weight: 600; margin-top: 2px; }
    .action-bar { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0 16px; }
    .alert-warn {
      margin: 10px 0;
      padding: 8px 12px;
      border-radius: 6px;
      border: 1px solid rgba(210, 153, 34, 0.45);
      background: rgba(210, 153, 34, 0.14);
      color: #e3b341;
      font-size: 12.5px;
    }
    .readme-body { margin-top: 12px; }
    .sample-card {
      margin: 12px 0;
      border: 1px solid var(--dsa-border);
      border-radius: 8px;
      background: var(--dsa-surface);
      padding: 12px;
    }
    .sample-title { font-weight: 600; margin-bottom: 10px; font-size: 13px; }
    .sample-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 12px;
    }
    .sample-col-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
      font-size: 12px;
      color: var(--dsa-muted);
    }
    .sample-col pre { min-height: 44px; max-height: 280px; }
  </style>
</head>
<body>
  <h1>[${escapeHtml(detail.code)}] ${escapeHtml(detail.title)}</h1>

  <div class="header-meta">
    <span class="badge badge-${escapeHtml(detail.difficulty)}">${diffLabel}</span>
    <span class="badge badge-freq-${escapeHtml(detail.examFrequency)}">${freqLabel}</span>
    <span class="badge badge-neutral">${judgeModeLabel}</span>
    ${progressBadge}
    ${tagsHtml}
  </div>

  ${rejudgeAlert}
  ${actionBar}

  <div class="limits-bar">
    <div class="limit-item">
      <div class="limit-label">时间限制</div>
      <div class="limit-value">${limits.time_ms} ms</div>
    </div>
    <div class="limit-item">
      <div class="limit-label">内存限制</div>
      <div class="limit-value">${limits.memory_mb} MB</div>
    </div>
    <div class="limit-item">
      <div class="limit-label">输出上限</div>
      <div class="limit-value">${limits.max_output_kb} KB</div>
    </div>
    <div class="limit-item">
      <div class="limit-label">支持语言</div>
      <div class="limit-value">${escapeHtml(detail.languages.join(', ').toUpperCase())}</div>
    </div>
    <div class="limit-item">
      <div class="limit-label">测试规模</div>
      <div class="limit-value">${detail.samples.length} 样例 / ${detail.cases.length} 总测点</div>
    </div>
  </div>

  <div class="readme-body">
    ${readmeHtml}
  </div>

  <h2>公开样例 (Sample I/O)</h2>
  ${samplesHtml}

  <script nonce="${nonce}">
    (function () {
      const vscode = typeof acquireVsCodeApi === 'function' ? acquireVsCodeApi() : null;

      function copyText(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
        }
        return fallbackCopy(text);
      }

      function fallbackCopy(text) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (_) {}
        document.body.removeChild(ta);
        return Promise.resolve();
      }

      document.querySelectorAll('.copy-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetId = btn.getAttribute('data-copy-target');
          const el = targetId ? document.getElementById(targetId) : null;
          if (!el) return;
          copyText(el.textContent || '').then(() => {
            const orig = btn.textContent;
            btn.textContent = '已复制 ✓';
            setTimeout(() => { btn.textContent = orig; }, 1400);
          });
        });
      });

      document.querySelectorAll('[data-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!vscode) return;
          vscode.postMessage({
            type: 'action',
            action: btn.getAttribute('data-action'),
            problemId: ${JSON.stringify(detail.id).replace(/</g, '\\u003c')}
          });
        });
      });
    })();
  </script>
</body>
</html>`;
}

export function showProblemWebview(
  detail: ProblemDetail,
  progress?: ProblemProgressEntry,
  options?: ProblemWebviewOptions
): vscode.WebviewPanel {
  const viewColumn = options?.viewColumn ?? vscode.ViewColumn.Two;
  const preserveFocus = options?.preserveFocus ?? true;

  if (problemPanel) {
    problemPanel.title = `[${detail.code}] ${detail.title}`;
    problemPanel.reveal(viewColumn, preserveFocus);
  } else {
    problemPanel = vscode.window.createWebviewPanel(
      'dsaProblemView',
      `[${detail.code}] ${detail.title}`,
      { viewColumn, preserveFocus },
      {
        enableScripts: true,
        retainContextWhenHidden: true,
      }
    );
    problemPanel.onDidDispose(() => {
      problemPanel = undefined;
    });
  }

  const nonce = getNonce();
  problemPanel.webview.html = buildProblemHtml(
    detail,
    progress,
    nonce,
    Boolean(options?.onAction)
  );

  problemMessageHandler = options?.onAction
    ? (msg: { type?: string; action?: string; problemId?: string }) => {
        if (
          msg?.type === 'action' &&
          msg.problemId === detail.id &&
          (msg.action === 'judgeSamples' ||
            msg.action === 'judgeCurrent' ||
            msg.action === 'resetTemplate')
        ) {
          options.onAction?.(msg.action, detail.id);
        }
      }
    : undefined;

  if (!problemListenerAttached) {
    problemListenerAttached = true;
    const panelRef = problemPanel;
    const sub = panelRef.webview.onDidReceiveMessage(
      (msg: { type?: string; action?: string; problemId?: string }) => {
        problemMessageHandler?.(msg);
      }
    );
    panelRef.onDidDispose(() => {
      sub.dispose();
      problemListenerAttached = false;
      problemMessageHandler = undefined;
    });
  }

  return problemPanel;
}

// ---------------------------------------------------------------------------
// 2. Streaming Judge Report Panel
// ---------------------------------------------------------------------------

function buildJudgeReportHtml(nonce: string): string {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';" />
  <title>DSA 评测报告</title>
  <style>
    ${BASE_STYLES}
    .report-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 14px;
    }
    .report-title { font-size: 1.3em; font-weight: 700; margin: 0; }
    .compile-banner {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 14px;
      border-radius: 6px;
      border: 1px solid var(--dsa-border);
      background: var(--dsa-surface);
      margin-bottom: 14px;
      font-size: 13px;
    }
    .spinner {
      width: 14px;
      height: 14px;
      border: 2px solid var(--dsa-border);
      border-top-color: var(--vscode-textLink-foreground, #3794ff);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      flex-shrink: 0;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: 10px;
      margin-bottom: 16px;
    }
    .metric-card {
      background: var(--dsa-surface);
      border: 1px solid var(--dsa-border);
      border-radius: 6px;
      padding: 10px 12px;
    }
    .metric-label { font-size: 11px; color: var(--dsa-muted); }
    .metric-value { font-size: 15px; font-weight: 700; margin-top: 3px; }
    .diag-panel {
      margin: 12px 0 16px;
      border: 1px solid rgba(225, 111, 36, 0.45);
      background: rgba(225, 111, 36, 0.08);
      border-radius: 8px;
      padding: 12px 14px;
    }
    .diag-panel.error-panel {
      border-color: rgba(207, 34, 46, 0.5);
      background: rgba(207, 34, 46, 0.1);
    }
    .diag-title { font-weight: 600; margin-bottom: 8px; color: #f0883e; }
    .diag-panel.error-panel .diag-title { color: #f85149; }
    .case-detail-card {
      margin: 10px 0;
      border: 1px solid var(--dsa-border);
      border-radius: 8px;
      padding: 12px 14px;
      background: var(--dsa-surface);
    }
    .case-detail-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      font-weight: 600;
    }
    .diff-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: 8px;
    }
    @media (max-width: 620px) {
      .diff-grid { grid-template-columns: 1fr; }
    }
    .diff-box-title {
      font-size: 11.5px;
      font-weight: 600;
      margin-bottom: 4px;
      color: var(--dsa-muted);
    }
    .diff-expected pre { border-color: rgba(45, 164, 78, 0.45); }
    .diff-actual pre { border-color: rgba(207, 34, 46, 0.45); }
    .sub-block { margin-top: 8px; }
    .hidden { display: none !important; }
  </style>
</head>
<body>
  <div class="report-header">
    <div>
      <h1 id="reportTitle" class="report-title">等待评测...</h1>
      <div id="reportSubtitle" class="muted">准备启动本地评测引擎</div>
    </div>
    <div id="verdictBadgeWrap"></div>
  </div>

  <div id="compileBanner" class="compile-banner hidden">
    <div id="compileSpinner" class="spinner"></div>
    <div id="compileText">正在编译...</div>
  </div>

  <div id="errorPanel" class="diag-panel error-panel hidden">
    <div id="errorTitle" class="diag-title">评测异常</div>
    <pre id="errorBody"></pre>
  </div>

  <div id="cePanel" class="diag-panel hidden">
    <div class="diag-title">编译诊断输出 (Compile Output)</div>
    <pre id="ceBody"></pre>
  </div>

  <div id="metricsGrid" class="metrics-grid hidden">
    <div class="metric-card">
      <div class="metric-label">通过测试点</div>
      <div id="metricPassed" class="metric-value">-</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">得分</div>
      <div id="metricScore" class="metric-value">-</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">最大耗时</div>
      <div id="metricTime" class="metric-value">-</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">峰值内存</div>
      <div id="metricMem" class="metric-value">-</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">编译耗时</div>
      <div id="metricCompile" class="metric-value">-</div>
    </div>
  </div>

  <h2>测试点实时状态</h2>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>测试点</th>
          <th>类型 / 说明</th>
          <th>状态</th>
          <th>耗时</th>
          <th>内存</th>
          <th>得分</th>
        </tr>
      </thead>
      <tbody id="casesBody">
        <tr id="emptyRow"><td colspan="6" class="muted">暂无测试点数据</td></tr>
      </tbody>
    </table>
  </div>

  <div id="detailsSection" class="hidden">
    <h2>错误详情与差异对比</h2>
    <div id="detailsList"></div>
  </div>

  <script nonce="${nonce}">
    (function () {
      const vscode = acquireVsCodeApi();

      const elTitle = document.getElementById('reportTitle');
      const elSubtitle = document.getElementById('reportSubtitle');
      const elVerdictWrap = document.getElementById('verdictBadgeWrap');
      const elCompileBanner = document.getElementById('compileBanner');
      const elCompileSpinner = document.getElementById('compileSpinner');
      const elCompileText = document.getElementById('compileText');
      const elErrorPanel = document.getElementById('errorPanel');
      const elErrorTitle = document.getElementById('errorTitle');
      const elErrorBody = document.getElementById('errorBody');
      const elCePanel = document.getElementById('cePanel');
      const elCeBody = document.getElementById('ceBody');
      const elMetricsGrid = document.getElementById('metricsGrid');
      const elMetricPassed = document.getElementById('metricPassed');
      const elMetricScore = document.getElementById('metricScore');
      const elMetricTime = document.getElementById('metricTime');
      const elMetricMem = document.getElementById('metricMem');
      const elMetricCompile = document.getElementById('metricCompile');
      const elCasesBody = document.getElementById('casesBody');
      const elDetailsSection = document.getElementById('detailsSection');
      const elDetailsList = document.getElementById('detailsList');

      const caseRows = new Map();

      function esc(str) {
        return String(str == null ? '' : str)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function verdictClass(v) {
        const key = String(v || '').toLowerCase();
        if (['ac', 'wa', 'tle', 'mle', 're', 'ole', 'ce', 'se'].includes(key)) {
          return 'badge-' + key;
        }
        return 'badge-running';
      }

      function verdictBadge(v) {
        return '<span class="badge ' + verdictClass(v) + '">' + esc(v) + '</span>';
      }

      function formatMode(mode) {
        if (mode === 'samples') return '公开样例测试';
        if (mode === 'all') return '全部测试点评测';
        if (mode === 'single') return '单点测试';
        return String(mode || '');
      }

      function formatMem(kb) {
        if (kb == null || kb < 0) return '-';
        if (kb >= 1024) return (kb / 1024).toFixed(1) + ' MB';
        return kb + ' KB';
      }

      function resetUI(title, mode) {
        caseRows.clear();
        elTitle.textContent = title || '评测中...';
        elSubtitle.textContent = mode ? formatMode(mode) : '正在初始化评测...';
        elVerdictWrap.innerHTML = '<span class="badge badge-running">评测中...</span>';
        elCompileBanner.classList.add('hidden');
        elErrorPanel.classList.add('hidden');
        elCePanel.classList.add('hidden');
        elMetricsGrid.classList.add('hidden');
        elDetailsSection.classList.add('hidden');
        elDetailsList.innerHTML = '';
        elCasesBody.innerHTML = '<tr id="emptyRow"><td colspan="6" class="muted">等待测试点执行...</td></tr>';
      }

      function ensureRow(caseId) {
        const emptyRow = document.getElementById('emptyRow');
        if (emptyRow) emptyRow.remove();

        let tr = caseRows.get(caseId);
        if (!tr) {
          tr = document.createElement('tr');
          elCasesBody.appendChild(tr);
          caseRows.set(caseId, tr);
        }
        return tr;
      }

      function appendDetailCard(result) {
        if (result.status === 'AC') return;

        elDetailsSection.classList.remove('hidden');
        const card = document.createElement('div');
        card.className = 'case-detail-card';

        const labelPart = result.label ? ' · ' + esc(result.label) : '';
        let inner =
          '<div class="case-detail-header">' +
            '<span>测试点 ' + esc(result.caseId) + labelPart + '</span>' +
            verdictBadge(result.status) +
          '</div>';

        if (result.visibility === 'status_only') {
          inner += '<div class="muted">此隐藏测试点仅显示状态，不公开输入与输出差异。</div>';
          card.innerHTML = inner;
          elDetailsList.appendChild(card);
          return;
        }

        if (result.diagnostic) {
          inner +=
            '<div class="sub-block">' +
              '<div class="diff-box-title">诊断信息 (Diagnostic)</div>' +
              '<pre>' + esc(result.diagnostic) + '</pre>' +
            '</div>';
        }

        if (result.diff) {
          const d = result.diff;
          inner +=
            '<div class="muted" style="margin-bottom:6px;">' +
              '第 ' + esc(d.lineNumber) + ' 行出现差异：' + esc(d.message) +
            '</div>' +
            '<div class="diff-grid">' +
              '<div class="diff-expected">' +
                '<div class="diff-box-title">期望输出 (Expected)</div>' +
                '<pre>' + esc(d.expectedSnippet) + '</pre>' +
              '</div>' +
              '<div class="diff-actual">' +
                '<div class="diff-box-title">实际输出 (Actual)</div>' +
                '<pre>' + esc(d.actualSnippet) + '</pre>' +
              '</div>' +
            '</div>';
        }

        if (result.stderr) {
          inner +=
            '<div class="sub-block">' +
              '<div class="diff-box-title">标准错误输出 (stderr)</div>' +
              '<pre>' + esc(result.stderr) + '</pre>' +
            '</div>';
        }

        if (result.inputPreview) {
          inner +=
            '<div class="sub-block">' +
              '<div class="diff-box-title">输入预览 (Input Preview)</div>' +
              '<pre>' + esc(result.inputPreview) + '</pre>' +
            '</div>';
        }

        card.innerHTML = inner;
        elDetailsList.appendChild(card);
      }

      function handleEvent(ev) {
        if (!ev || !ev.type) return;

        switch (ev.type) {
          case 'reset':
            resetUI(ev.title, ev.mode);
            break;

          case 'start':
            elTitle.textContent = ev.title || ev.problemId;
            elSubtitle.textContent = formatMode(ev.mode) + ' · 共 ' + ev.totalCases + ' 个测试点';
            elVerdictWrap.innerHTML = '<span class="badge badge-running">评测中...</span>';
            break;

          case 'compiling':
            elCompileBanner.classList.remove('hidden');
            elCompileSpinner.classList.remove('hidden');
            elCompileText.textContent = '正在编译 (' + String(ev.language || '').toUpperCase() + ')...';
            break;

          case 'compiled':
            elCompileBanner.classList.remove('hidden');
            elCompileSpinner.classList.add('hidden');
            if (ev.success) {
              elCompileText.textContent = '✔ 编译通过 (' + ev.timeMs + ' ms)';
            } else {
              elCompileText.textContent = '✘ 编译失败 (' + ev.timeMs + ' ms)';
              elVerdictWrap.innerHTML = verdictBadge('CE');
            }
            if (ev.output && ev.output.trim()) {
              elCePanel.classList.remove('hidden');
              elCeBody.textContent = ev.output;
            }
            break;

          case 'case_start': {
            const tr = ensureRow(ev.caseId);
            tr.innerHTML =
              '<td><code>' + esc(ev.caseId) + '</code></td>' +
              '<td class="muted">第 ' + esc(ev.index) + '/' + esc(ev.total) + ' 个</td>' +
              '<td><span class="badge badge-running">运行中...</span></td>' +
              '<td class="muted">-</td>' +
              '<td class="muted">-</td>' +
              '<td class="muted">-</td>';
            break;
          }

          case 'case_result': {
            const r = ev.result;
            const tr = ensureRow(r.caseId);
            const tag = r.isSample
              ? '<span class="badge badge-tag">样例</span>'
              : '<span class="badge badge-neutral">测试</span>';
            const labelHtml = r.label ? ' ' + esc(r.label) : '';
            tr.innerHTML =
              '<td><code>' + esc(r.caseId) + '</code></td>' +
              '<td>' + tag + labelHtml + '</td>' +
              '<td>' + verdictBadge(r.status) + '</td>' +
              '<td>' + esc(r.timeMs) + ' ms</td>' +
              '<td>' + formatMem(r.memoryKb) + '</td>' +
              '<td>' + esc(r.score) + ' / ' + esc(r.maxScore) + '</td>';
            appendDetailCard(r);
            break;
          }

          case 'finished': {
            const s = ev.summary;
            elTitle.textContent = '[' + s.code + '] ' + s.title;
            elSubtitle.textContent =
              formatMode(s.mode) + ' · ' + String(s.language || '').toUpperCase() +
              ' · ' + new Date(s.timestamp).toLocaleTimeString();
            elVerdictWrap.innerHTML = verdictBadge(s.verdict);
            elMetricsGrid.classList.remove('hidden');
            elMetricPassed.textContent = s.passed + ' / ' + s.total;
            elMetricScore.textContent = s.score + ' / ' + s.maxScore;
            elMetricTime.textContent = s.maxTimeMs + ' ms';
            elMetricMem.textContent = formatMem(s.maxMemoryKb);
            elMetricCompile.textContent = s.compileTimeMs + ' ms';
            if (s.compileOutput && s.compileOutput.trim()) {
              elCePanel.classList.remove('hidden');
              elCeBody.textContent = s.compileOutput;
            }
            break;
          }

          case 'error':
            elCompileSpinner.classList.add('hidden');
            elVerdictWrap.innerHTML = verdictBadge('SE');
            elErrorPanel.classList.remove('hidden');
            elErrorTitle.textContent = '评测异常 (' + (ev.code || 'ERROR') + ')';
            elErrorBody.textContent = ev.message || '未知错误';
            break;
        }
      }

      window.addEventListener('message', (event) => {
        handleEvent(event.data);
      });

      vscode.postMessage({ type: 'ready' });
    })();
  </script>
</body>
</html>`;
}

type JudgePanelMessage =
  | JudgeEvent
  | { type: 'reset'; title: string; mode: string };

export class JudgeReportPanel implements vscode.Disposable {
  private static instance: JudgeReportPanel | undefined;

  private readonly panel: vscode.WebviewPanel;
  private isReady = false;
  private bufferedMessages: JudgePanelMessage[] = [];

  private constructor(viewColumn: vscode.ViewColumn) {
    this.panel = vscode.window.createWebviewPanel(
      'dsaJudgeReport',
      'DSA 评测报告',
      { viewColumn, preserveFocus: true },
      {
        enableScripts: true,
        retainContextWhenHidden: true,
      }
    );

    const nonce = getNonce();
    this.panel.webview.html = buildJudgeReportHtml(nonce);

    this.panel.webview.onDidReceiveMessage((msg: { type?: string }) => {
      if (msg?.type === 'ready') {
        this.isReady = true;
        for (const item of this.bufferedMessages) {
          void this.panel.webview.postMessage(item);
        }
      }
    });

    this.panel.onDidDispose(() => {
      if (JudgeReportPanel.instance === this) {
        JudgeReportPanel.instance = undefined;
      }
    });
  }

  public static createOrShow(
    viewColumn: vscode.ViewColumn = vscode.ViewColumn.Beside
  ): JudgeReportPanel {
    if (JudgeReportPanel.instance) {
      JudgeReportPanel.instance.panel.reveal(viewColumn, true);
      return JudgeReportPanel.instance;
    }
    JudgeReportPanel.instance = new JudgeReportPanel(viewColumn);
    return JudgeReportPanel.instance;
  }

  public startRun(title: string, mode: string): void {
    this.panel.title = `评测报告 · ${title}`;
    const resetMsg: JudgePanelMessage = { type: 'reset', title, mode };
    this.bufferedMessages = [resetMsg];
    if (this.isReady) {
      void this.panel.webview.postMessage(resetMsg);
    }
  }

  public postEvent(event: JudgeEvent): void {
    if (event.type === 'start') {
      this.panel.title = `评测报告 · ${event.title}`;
    } else if (event.type === 'finished') {
      this.panel.title = `[${event.summary.verdict}] ${event.summary.code} ${event.summary.title}`;
    }

    this.bufferedMessages.push(event);
    if (this.isReady) {
      void this.panel.webview.postMessage(event);
    }
  }

  public dispose(): void {
    this.panel.dispose();
  }
}

// ---------------------------------------------------------------------------
// 3. Exam Preparation Dashboard Webview
// ---------------------------------------------------------------------------

let dashboardPanel: vscode.WebviewPanel | undefined;
let dashboardListenerAttached = false;
let dashboardMessageHandler:
  | ((msg: { type?: string; problemId?: string }) => void)
  | undefined;

function renderStars(weight: number): string {
  const clamped = Math.max(1, Math.min(5, Math.round(weight)));
  return '★'.repeat(clamped) + '☆'.repeat(5 - clamped);
}

function buildDashboardHtml(
  chapters: ChapterSummary[],
  progress: UserProgress,
  weakPoints: KnowledgeMastery[],
  nonce: string
): string {
  const allProblems: ProblemSummary[] = chapters.flatMap((c) => c.problems);
  const problemMap = new Map<string, ProblemSummary>(
    allProblems.map((p) => [p.id, p])
  );

  const totalProblems = allProblems.length;
  const acceptedCount = allProblems.filter(
    (p) => progress.problems[p.id]?.status === 'accepted'
  ).length;
  const attemptedCount = allProblems.filter(
    (p) => progress.problems[p.id]?.status === 'attempted'
  ).length;
  const unattemptedCount = totalProblems - acceptedCount - attemptedCount;
  const rejudgeCount = allProblems.filter(
    (p) => progress.problems[p.id]?.needsRejudge
  ).length;
  const overallPct =
    totalProblems > 0 ? Math.round((acceptedCount / totalProblems) * 100) : 0;

  const sortedChapters = [...chapters].sort((a, b) => a.order - b.order);

  const chapterCardsHtml = sortedChapters
    .map((ch) => {
      const chTotal = ch.problems.length;
      const chAc = ch.problems.filter(
        (p) => progress.problems[p.id]?.status === 'accepted'
      ).length;
      const chPct = chTotal > 0 ? Math.round((chAc / chTotal) * 100) : 0;
      const prefix = String(ch.order).padStart(2, '0');
      const titleText = ch.title.startsWith(prefix)
        ? ch.title
        : `${prefix} ${ch.title}`;

      const chipsHtml = ch.problems
        .map((p) => {
          const st = progress.problems[p.id]?.status ?? 'unattempted';
          const cls =
            st === 'accepted'
              ? 'chip-ac'
              : st === 'attempted'
                ? 'chip-wa'
                : 'chip-todo';
          return `<button class="prob-chip ${cls}" data-problem-id="${escapeHtml(
            p.id
          )}" title="${escapeHtml(p.title)}">${escapeHtml(p.code)}</button>`;
        })
        .join('');

      return `
        <div class="card chapter-card">
          <div class="chapter-header">
            <div class="chapter-title">${escapeHtml(titleText)}</div>
            <span class="badge ${chAc === chTotal && chTotal > 0 ? 'badge-ac' : 'badge-neutral'}">
              ${chAc}/${chTotal} AC (${chPct}%)
            </span>
          </div>
          ${ch.description ? `<div class="muted chapter-desc">${escapeHtml(ch.description)}</div>` : ''}
          <div class="progress-track">
            <div class="progress-fill" style="width: ${chPct}%;"></div>
          </div>
          <div class="chips-wrap">${chipsHtml || '<span class="muted">暂无题目</span>'}</div>
        </div>
      `;
    })
    .join('');

  // Sort weak knowledge points by lowest masteryRate first, then highest examWeight
  const sortedWeak = [...weakPoints].sort((a, b) => {
    if (a.masteryRate !== b.masteryRate) {
      return a.masteryRate - b.masteryRate;
    }
    if (b.examWeight !== a.examWeight) {
      return b.examWeight - a.examWeight;
    }
    return b.totalProblems - a.totalProblems;
  });

  const weakRowsHtml =
    sortedWeak.length === 0
      ? '<tr><td colspan="5" class="muted">暂无知识点掌握数据</td></tr>'
      : sortedWeak
          .map((kp) => {
            const pct = Math.round(kp.masteryRate * 100);
            const barClass =
              pct >= 80 ? 'fill-good' : pct >= 40 ? 'fill-mid' : 'fill-low';

            // Prioritize unaccepted problems in recommendation column
            const orderedIds = [...kp.problemIds].sort((idA, idB) => {
              const aAc = progress.problems[idA]?.status === 'accepted' ? 1 : 0;
              const bAc = progress.problems[idB]?.status === 'accepted' ? 1 : 0;
              return aAc - bAc;
            });

            const probButtons = orderedIds
              .map((pid) => {
                const p = problemMap.get(pid);
                const st = progress.problems[pid]?.status ?? 'unattempted';
                const cls =
                  st === 'accepted'
                    ? 'chip-ac'
                    : st === 'attempted'
                      ? 'chip-wa'
                      : 'chip-todo';
                const label = p ? `[${p.code}] ${p.title}` : pid;
                return `<button class="prob-chip ${cls}" data-problem-id="${escapeHtml(
                  pid
                )}">${escapeHtml(label)}</button>`;
              })
              .join('');

            return `
              <tr>
                <td><strong>${escapeHtml(kp.name)}</strong><div class="muted" style="font-size:11px;">${escapeHtml(kp.id)}</div></td>
                <td>${escapeHtml(kp.chapter)}</td>
                <td><span class="stars" title="权重 ${kp.examWeight}/5">${renderStars(kp.examWeight)}</span></td>
                <td>
                  <div class="mastery-cell">
                    <span>${pct}% (${kp.acceptedProblems}/${kp.totalProblems})</span>
                    <div class="progress-track mini-track">
                      <div class="progress-fill ${barClass}" style="width: ${pct}%;"></div>
                    </div>
                  </div>
                </td>
                <td><div class="chips-wrap">${probButtons || '<span class="muted">暂无关联题目</span>'}</div></td>
              </tr>
            `;
          })
          .join('');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';" />
  <title>DSA 期末备考看板</title>
  <style>
    ${BASE_STYLES}
    .hero {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 20px;
    }
    .hero-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }
    .hero-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: 10px;
    }
    .stat-box {
      background: var(--vscode-editor-background);
      border: 1px solid var(--dsa-border);
      border-radius: 6px;
      padding: 10px 12px;
    }
    .stat-label { font-size: 11.5px; color: var(--dsa-muted); }
    .stat-val { font-size: 18px; font-weight: 700; margin-top: 2px; }
    .val-ac { color: #3fb950; }
    .val-wa { color: #f85149; }
    .val-warn { color: #e3b341; }
    .progress-track {
      width: 100%;
      height: 8px;
      border-radius: 999px;
      background: var(--dsa-code-bg);
      overflow: hidden;
    }
    .mini-track { height: 6px; margin-top: 4px; min-width: 90px; }
    .progress-fill {
      height: 100%;
      border-radius: 999px;
      background: #2da44e;
      transition: width 0.25s ease;
    }
    .fill-good { background: #2da44e; }
    .fill-mid { background: #d29922; }
    .fill-low { background: #cf222e; }
    .chapter-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
      gap: 12px;
      margin: 12px 0 22px;
    }
    .chapter-card { display: flex; flex-direction: column; gap: 8px; }
    .chapter-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }
    .chapter-title { font-weight: 600; font-size: 14px; }
    .chapter-desc { font-size: 12px; }
    .chips-wrap { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 2px; }
    .prob-chip {
      border: 1px solid var(--dsa-border);
      background: var(--vscode-editor-background);
      color: var(--vscode-foreground);
      border-radius: 4px;
      padding: 2px 8px;
      font-size: 11.5px;
      cursor: pointer;
      font-family: inherit;
    }
    .prob-chip:hover { filter: brightness(1.15); }
    .chip-ac { border-color: rgba(45, 164, 78, 0.55); background: rgba(45, 164, 78, 0.16); color: #3fb950; }
    .chip-wa { border-color: rgba(207, 34, 46, 0.55); background: rgba(207, 34, 46, 0.16); color: #f85149; }
    .chip-todo { border-color: var(--dsa-border); color: var(--vscode-foreground); }
    .stars { color: #e3b341; letter-spacing: 1px; white-space: nowrap; }
    .mastery-cell { min-width: 110px; }
  </style>
</head>
<body>
  <div class="card hero">
    <div class="hero-top">
      <div>
        <h1 style="margin:0;">DSA 期末上机备考看板</h1>
        <div class="muted">按掌握率与考试权重自动排布复习优先级</div>
      </div>
      <button id="syncBtn" class="btn">☁ 更新最新题库</button>
    </div>

    <div class="hero-stats">
      <div class="stat-box">
        <div class="stat-label">总体完成率</div>
        <div class="stat-val val-ac">${overallPct}%</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">已通过 (AC)</div>
        <div class="stat-val val-ac">${acceptedCount} / ${totalProblems}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">已尝试未通过</div>
        <div class="stat-val val-wa">${attemptedCount}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">尚未开始</div>
        <div class="stat-val">${unattemptedCount}</div>
      </div>
      ${
        rejudgeCount > 0
          ? `<div class="stat-box"><div class="stat-label">待重新评测</div><div class="stat-val val-warn">${rejudgeCount}</div></div>`
          : ''
      }
    </div>

    <div class="progress-track">
      <div class="progress-fill" style="width: ${overallPct}%;"></div>
    </div>
  </div>

  <h2>各章节刷题进度</h2>
  <div class="chapter-grid">
    ${chapterCardsHtml || '<p class="muted">暂无章节数据</p>'}
  </div>

  <h2>薄弱考点优先刷题</h2>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>考点名称</th>
          <th>所属章节</th>
          <th>考试权重</th>
          <th>当前掌握率</th>
          <th>推荐优先刷题</th>
        </tr>
      </thead>
      <tbody>
        ${weakRowsHtml}
      </tbody>
    </table>
  </div>

  <script nonce="${nonce}">
    (function () {
      const vscode = acquireVsCodeApi();

      document.querySelectorAll('[data-problem-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const problemId = btn.getAttribute('data-problem-id');
          if (problemId) {
            vscode.postMessage({ type: 'openProblem', problemId });
          }
        });
      });

      const syncBtn = document.getElementById('syncBtn');
      if (syncBtn) {
        syncBtn.addEventListener('click', () => {
          vscode.postMessage({ type: 'syncBank' });
        });
      }
    })();
  </script>
</body>
</html>`;
}

export function showDashboardWebview(
  chapters: ChapterSummary[],
  progress: UserProgress,
  weakPoints: KnowledgeMastery[],
  options?: DashboardWebviewOptions
): vscode.WebviewPanel {
  const viewColumn = options?.viewColumn ?? vscode.ViewColumn.One;

  if (dashboardPanel) {
    dashboardPanel.reveal(viewColumn, false);
  } else {
    dashboardPanel = vscode.window.createWebviewPanel(
      'dsaDashboard',
      'DSA 期末备考看板',
      viewColumn,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
      }
    );
    dashboardPanel.onDidDispose(() => {
      dashboardPanel = undefined;
    });
  }

  const nonce = getNonce();
  dashboardPanel.webview.html = buildDashboardHtml(
    chapters,
    progress,
    weakPoints,
    nonce
  );

  // Use a single active handler reference so re-rendering doesn't stack duplicate listeners
  dashboardMessageHandler = (msg: { type?: string; problemId?: string }) => {
    if (msg?.type === 'openProblem' && msg.problemId && options?.onOpenProblem) {
      options.onOpenProblem(msg.problemId);
    } else if (msg?.type === 'syncBank' && options?.onSyncBank) {
      options.onSyncBank();
    }
  };

  if (!dashboardListenerAttached) {
    dashboardListenerAttached = true;
    const panelRef = dashboardPanel;
    const sub = panelRef.webview.onDidReceiveMessage(
      (msg: { type?: string; problemId?: string }) => {
        dashboardMessageHandler?.(msg);
      }
    );
    panelRef.onDidDispose(() => {
      sub.dispose();
      dashboardListenerAttached = false;
      dashboardMessageHandler = undefined;
    });
  }

  return dashboardPanel;
}
