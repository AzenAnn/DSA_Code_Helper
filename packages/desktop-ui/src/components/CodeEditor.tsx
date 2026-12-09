import React, { useEffect, useRef } from 'react';
import * as monaco from 'monaco-editor';
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import type { LanguageId } from '@dsa/core';

let monacoInitialized = false;

function ensureMonacoSetup(): void {
  if (monacoInitialized) return;
  monacoInitialized = true;

  const globalSelf = self as typeof self & {
    MonacoEnvironment?: { getWorker: (_moduleId: string, label: string) => Worker };
  };
  globalSelf.MonacoEnvironment = {
    getWorker: () => new editorWorker(),
  };

  monaco.editor.defineTheme('dsa-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '64748b', fontStyle: 'italic' },
      { token: 'keyword', foreground: '60a5fa', fontStyle: 'bold' },
      { token: 'string', foreground: '34d399' },
      { token: 'number', foreground: 'f59e0b' },
      { token: 'type', foreground: 'a78bfa' },
    ],
    colors: {
      'editor.background': '#0d1320',
      'editor.foreground': '#e2e8f0',
      'editor.lineHighlightBackground': '#162033',
      'editor.selectionBackground': '#2563eb44',
      'editorLineNumber.foreground': '#475569',
      'editorLineNumber.activeForeground': '#94a3b8',
      'editorCursor.foreground': '#60a5fa',
      'editorIndentGuide.background1': '#1e293b',
      'editorIndentGuide.activeBackground1': '#334155',
      'editorGutter.background': '#0b101b',
    },
  });

  monaco.editor.defineTheme('dsa-light', {
    base: 'vs',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '64748b', fontStyle: 'italic' },
      { token: 'keyword', foreground: '2563eb', fontStyle: 'bold' },
      { token: 'string', foreground: '059669' },
      { token: 'number', foreground: 'd97706' },
    ],
    colors: {
      'editor.background': '#ffffff',
      'editor.foreground': '#0f172a',
      'editor.lineHighlightBackground': '#f1f5f9',
      'editor.selectionBackground': '#3b82f630',
      'editorLineNumber.foreground': '#94a3b8',
      'editorLineNumber.activeForeground': '#334155',
      'editorGutter.background': '#f8fafc',
    },
  });
}

function mapLanguage(lang: LanguageId | string): string {
  if (lang === 'cpp') return 'cpp';
  if (lang === 'c') return 'c';
  if (lang === 'py' || lang === 'python') return 'python';
  if (lang === 'json') return 'json';
  if (lang === 'markdown') return 'markdown';
  return 'cpp';
}

export interface CodeEditorProps {
  value: string;
  onChange?: (val: string) => void;
  language: LanguageId | string;
  theme?: 'dark' | 'light';
  fontSize?: number;
  readOnly?: boolean;
  onQuickRun?: () => void;
  onSubmit?: () => void;
  className?: string;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  language,
  theme = 'dark',
  fontSize = 14,
  readOnly = false,
  onQuickRun,
  onSubmit,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const suppressChangeRef = useRef(false);

  const onChangeRef = useRef(onChange);
  const onQuickRunRef = useRef(onQuickRun);
  const onSubmitRef = useRef(onSubmit);

  onChangeRef.current = onChange;
  onQuickRunRef.current = onQuickRun;
  onSubmitRef.current = onSubmit;

  useEffect(() => {
    ensureMonacoSetup();
    if (!containerRef.current) return;

    const editor = monaco.editor.create(containerRef.current, {
      value,
      language: mapLanguage(language),
      theme: theme === 'light' ? 'dsa-light' : 'dsa-dark',
      fontSize,
      fontFamily: "'JetBrains Mono', 'Cascadia Code', 'Fira Code', Consolas, monospace",
      fontLigatures: true,
      lineHeight: 22,
      tabSize: 4,
      insertSpaces: true,
      readOnly,
      automaticLayout: true,
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      smoothScrolling: true,
      cursorBlinking: 'smooth',
      cursorSmoothCaretAnimation: 'on',
      renderLineHighlight: 'all',
      bracketPairColorization: { enabled: true },
      padding: { top: 12, bottom: 16 },
      overviewRulerBorder: false,
      hideCursorInOverviewRuler: true,
      scrollbar: {
        verticalScrollbarSize: 8,
        horizontalScrollbarSize: 8,
      },
    });

    editorRef.current = editor;

    const changeDisp = editor.onDidChangeModelContent(() => {
      if (suppressChangeRef.current) return;
      onChangeRef.current?.(editor.getValue());
    });

    // Ctrl+Enter -> Quick Run
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onQuickRunRef.current?.();
    });

    // Ctrl+Shift+Enter -> Submit Judge
    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter,
      () => {
        onSubmitRef.current?.();
      }
    );

    return () => {
      changeDisp.dispose();
      editor.dispose();
      editorRef.current = null;
    };
    // Only create once on mount; prop updates are handled below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync value from parent when changed externally
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    if (editor.getValue() !== value) {
      suppressChangeRef.current = true;
      editor.setValue(value);
      suppressChangeRef.current = false;
    }
  }, [value]);

  // Sync language
  useEffect(() => {
    const editor = editorRef.current;
    const model = editor?.getModel();
    if (model) {
      monaco.editor.setModelLanguage(model, mapLanguage(language));
    }
  }, [language]);

  // Sync theme
  useEffect(() => {
    monaco.editor.setTheme(theme === 'light' ? 'dsa-light' : 'dsa-dark');
  }, [theme]);

  // Sync fontSize & readOnly
  useEffect(() => {
    editorRef.current?.updateOptions({
      fontSize,
      lineHeight: Math.round(fontSize * 1.55),
      readOnly,
    });
  }, [fontSize, readOnly]);

  return (
    <div
      ref={containerRef}
      className={`w-full h-full min-h-0 overflow-hidden ${className}`}
    />
  );
};
