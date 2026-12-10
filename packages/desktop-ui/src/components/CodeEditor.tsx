import React, { useEffect, useRef, useState } from 'react';
import * as monaco from 'monaco-editor';
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import type { LanguageId } from '@dsa/core';
import {
  type EditorPaletteId,
  PALETTE_CHANGE_EVENT,
  getSavedEditorPalette,
  mapEnhancedMonacoLanguage,
  registerEnhancedSyntaxAndThemes,
  resolveMonacoTheme,
} from './monacoSyntax';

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

  registerEnhancedSyntaxAndThemes();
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
  const [palette, setPalette] = useState<EditorPaletteId>(() => getSavedEditorPalette());

  const onChangeRef = useRef(onChange);
  const onQuickRunRef = useRef(onQuickRun);
  const onSubmitRef = useRef(onSubmit);

  onChangeRef.current = onChange;
  onQuickRunRef.current = onQuickRun;
  onSubmitRef.current = onSubmit;

  useEffect(() => {
    const onPaletteChanged = (ev: Event) => {
      const detail = (ev as CustomEvent<EditorPaletteId>).detail;
      setPalette(detail || getSavedEditorPalette());
    };
    window.addEventListener(PALETTE_CHANGE_EVENT, onPaletteChanged);
    return () => window.removeEventListener(PALETTE_CHANGE_EVENT, onPaletteChanged);
  }, []);

  useEffect(() => {
    ensureMonacoSetup();
    if (!containerRef.current) return;

    const editor = monaco.editor.create(containerRef.current, {
      value,
      language: mapEnhancedMonacoLanguage(language),
      theme: resolveMonacoTheme(theme, palette),
      fontSize,
      fontFamily: "'JetBrains Mono', 'Cascadia Code', 'Fira Code', Consolas, monospace",
      fontLigatures: true,
      lineHeight: Math.round(fontSize * 1.55),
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
      renderWhitespace: 'selection',
      matchBrackets: 'always',
      mouseWheelZoom: true,
      bracketPairColorization: { enabled: true },
      guides: {
        bracketPairs: 'active',
        indentation: true,
      },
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
      monaco.editor.setModelLanguage(model, mapEnhancedMonacoLanguage(language));
    }
  }, [language]);

  // Sync theme & syntax palette
  useEffect(() => {
    monaco.editor.setTheme(resolveMonacoTheme(theme, palette));
  }, [theme, palette]);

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
