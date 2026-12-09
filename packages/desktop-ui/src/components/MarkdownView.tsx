import React, { useCallback, useMemo, useRef } from 'react';
import { Marked } from 'marked';
import katex from 'katex';

interface MarkdownViewProps {
  content: string;
  className?: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sanitizeHtml(html: string): string {
  // Strip dangerous tags and inline event handlers
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/<(object|embed|form)\b[^>]*>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi, '$1="#"');
}

const markedInstance = new Marked({
  gfm: true,
  breaks: false,
});

markedInstance.use({
  renderer: {
    code({ text, lang }: { text: string; lang?: string }) {
      const language = (lang || 'text').trim().split(/\s+/)[0] || 'text';
      const escaped = escapeHtml(text);
      const encoded = encodeURIComponent(text);
      return (
        `<div class="dsa-code-wrapper">` +
        `<div class="dsa-code-header">` +
        `<span>${escapeHtml(language)}</span>` +
        `<button type="button" class="dsa-copy-btn" data-copy-code="${encoded}">复制代码</button>` +
        `</div>` +
        `<pre><code class="language-${escapeHtml(language)}">${escaped}</code></pre>` +
        `</div>`
      );
    },
  },
});

function renderMarkdownWithMath(markdown: string): string {
  if (!markdown) return '';

  // 1. Protect fenced code blocks and inline code so '$' inside code is never parsed as math
  const codePlaceholders: string[] = [];
  let protectedMd = markdown.replace(/```[\s\S]*?```/g, (match) => {
    const idx = codePlaceholders.length;
    codePlaceholders.push(match);
    return `@@DSA_CODE_BLOCK_${idx}@@`;
  });

  protectedMd = protectedMd.replace(/`[^`\n]+`/g, (match) => {
    const idx = codePlaceholders.length;
    codePlaceholders.push(match);
    return `@@DSA_CODE_INLINE_${idx}@@`;
  });

  // 2. Render block math $$...$$ and inline math $...$ via local KaTeX
  const mathPlaceholders: string[] = [];

  protectedMd = protectedMd.replace(/\$\$([\s\S]+?)\$\$/g, (_m, expr: string) => {
    const idx = mathPlaceholders.length;
    const rendered = katex.renderToString(expr.trim(), {
      displayMode: true,
      throwOnError: false,
      strict: false,
    });
    mathPlaceholders.push(rendered);
    return `@@DSA_MATH_${idx}@@`;
  });

  protectedMd = protectedMd.replace(/(?<!\\)\$(?!\s)([^\n$]+?)(?<!\s)\$/g, (_m, expr: string) => {
    const idx = mathPlaceholders.length;
    const rendered = katex.renderToString(expr.trim(), {
      displayMode: false,
      throwOnError: false,
      strict: false,
    });
    mathPlaceholders.push(rendered);
    return `@@DSA_MATH_${idx}@@`;
  });

  // 3. Restore code blocks before running marked
  protectedMd = protectedMd.replace(/@@DSA_CODE_(?:BLOCK|INLINE)_(\d+)@@/g, (_m, i: string) => {
    return codePlaceholders[Number(i)] ?? '';
  });

  // 4. Parse Markdown & sanitize
  const rawHtml = markedInstance.parse(protectedMd) as string;
  const safeHtml = sanitizeHtml(rawHtml);

  // 5. Restore rendered KaTeX HTML
  return safeHtml.replace(/@@DSA_MATH_(\d+)@@/g, (_m, i: string) => {
    return mathPlaceholders[Number(i)] ?? '';
  });
}

export const MarkdownView: React.FC<MarkdownViewProps> = React.memo(({ content, className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const html = useMemo(() => renderMarkdownWithMath(content), [content]);

  const handleClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    const btn = target.closest<HTMLButtonElement>('button[data-copy-code]');
    if (!btn) return;
    const encoded = btn.getAttribute('data-copy-code');
    if (encoded === null) return;

    const code = decodeURIComponent(encoded);
    void navigator.clipboard?.writeText(code).then(() => {
      const prev = btn.textContent;
      btn.textContent = '已复制 ✓';
      btn.setAttribute('data-copied', 'true');
      window.setTimeout(() => {
        btn.textContent = prev || '复制代码';
        btn.removeAttribute('data-copied');
      }, 1500);
    });
  }, []);

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      className={`dsa-markdown ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});

MarkdownView.displayName = 'MarkdownView';
