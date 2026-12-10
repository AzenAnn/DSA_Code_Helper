import * as monaco from 'monaco-editor';

export type EditorPaletteId = 'tokyo-midnight' | 'one-dark' | 'catppuccin-mocha';

export interface EditorPaletteMeta {
  id: EditorPaletteId;
  name: string;
  subtitle: string;
  swatches: [string, string, string, string, string];
  monacoTheme: string;
}

export const EDITOR_PALETTES: EditorPaletteMeta[] = [
  {
    id: 'tokyo-midnight',
    name: 'Tokyo Midnight（推荐）',
    subtitle: '霓虹夜空 · 12 类高辨识度语义配色，与深空蓝界面完美融合',
    swatches: ['#c084fc', '#38bdf8', '#2dd4bf', '#fbbf24', '#f472b6'],
    monacoTheme: 'dsa-tokyo-midnight',
  },
  {
    id: 'one-dark',
    name: 'One Dark Pro',
    subtitle: 'VS Code 经典护眼极客配色 · 温润柔和、长时间刷题零疲劳',
    swatches: ['#c678dd', '#56b6c2', '#e5c07b', '#61afef', '#98c379'],
    monacoTheme: 'dsa-one-dark',
  },
  {
    id: 'catppuccin-mocha',
    name: 'Catppuccin Mocha',
    subtitle: '暖夜马卡龙 · 低饱和粉紫/薄荷/奶油黄高颜值层次',
    swatches: ['#cba6f7', '#f38ba8', '#f9e2af', '#89b4fa', '#a6e3a1'],
    monacoTheme: 'dsa-catppuccin-mocha',
  },
];

const PALETTE_STORAGE_KEY = 'dsa_editor_palette';
export const PALETTE_CHANGE_EVENT = 'dsa:editor-palette-changed';

export function getSavedEditorPalette(): EditorPaletteId {
  try {
    const raw = localStorage.getItem(PALETTE_STORAGE_KEY);
    if (raw === 'tokyo-midnight' || raw === 'one-dark' || raw === 'catppuccin-mocha') {
      return raw;
    }
  } catch {
    // ignore storage access issues
  }
  return 'tokyo-midnight';
}

export function setSavedEditorPalette(palette: EditorPaletteId): void {
  try {
    localStorage.setItem(PALETTE_STORAGE_KEY, palette);
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<EditorPaletteId>(PALETTE_CHANGE_EVENT, { detail: palette }));
  }
}

export function resolveMonacoTheme(
  mode: 'dark' | 'light',
  palette: EditorPaletteId = getSavedEditorPalette()
): string {
  if (mode === 'light') return 'dsa-light';
  const found = EDITOR_PALETTES.find((p) => p.id === palette);
  return found ? found.monacoTheme : 'dsa-tokyo-midnight';
}

export function mapEnhancedMonacoLanguage(lang: string): string {
  if (lang === 'cpp') return 'dsa-cpp';
  if (lang === 'c') return 'dsa-c';
  if (lang === 'py' || lang === 'python') return 'dsa-python';
  if (lang === 'json') return 'json';
  if (lang === 'markdown') return 'markdown';
  return 'dsa-cpp';
}

// ============================================================================
// Enhanced 12-Category Semantic Monarch Tokenizers (dsa-cpp, dsa-c, dsa-python)
// Registered under dedicated IDs so Monaco's lazy built-in language loaders
// NEVER overwrite our custom semantic grammar.
// ============================================================================

const CPP_CONTROL_KEYWORDS = [
  'if',
  'else',
  'for',
  'while',
  'do',
  'switch',
  'case',
  'default',
  'break',
  'continue',
  'return',
  'goto',
  'try',
  'catch',
  'throw',
  'co_await',
  'co_return',
  'co_yield',
];

const CPP_TYPE_KEYWORDS = [
  'int',
  'long',
  'short',
  'char',
  'bool',
  'void',
  'double',
  'float',
  'unsigned',
  'signed',
  'auto',
  'const',
  'constexpr',
  'consteval',
  'constinit',
  'static',
  'extern',
  'inline',
  'volatile',
  'mutable',
  'register',
  'thread_local',
  'struct',
  'class',
  'union',
  'enum',
  'typedef',
  'using',
  'namespace',
  'template',
  'typename',
  'concept',
  'requires',
  'public',
  'private',
  'protected',
  'virtual',
  'override',
  'final',
  'explicit',
  'friend',
  'operator',
  'new',
  'delete',
  'sizeof',
  'alignof',
  'alignas',
  'decltype',
  'typeid',
  'noexcept',
  'static_assert',
  'static_cast',
  'dynamic_cast',
  'const_cast',
  'reinterpret_cast',
  'wchar_t',
  'char8_t',
  'char16_t',
  'char32_t',
  'size_t',
  'ssize_t',
  'ptrdiff_t',
  'int8_t',
  'int16_t',
  'int32_t',
  'int64_t',
  'uint8_t',
  'uint16_t',
  'uint32_t',
  'uint64_t',
  'll',
  'ull',
];

const CPP_STL_TYPES = [
  'vector',
  'string',
  'wstring',
  'string_view',
  'map',
  'unordered_map',
  'multimap',
  'set',
  'unordered_set',
  'multiset',
  'queue',
  'deque',
  'priority_queue',
  'stack',
  'list',
  'forward_list',
  'array',
  'bitset',
  'pair',
  'tuple',
  'optional',
  'variant',
  'span',
  'function',
  'shared_ptr',
  'unique_ptr',
  'weak_ptr',
  'iterator',
  'const_iterator',
  'reverse_iterator',
  'less',
  'greater',
  'equal_to',
  'hash',
  'complex',
  'valarray',
  'stringstream',
  'istringstream',
  'ostringstream',
  'ifstream',
  'ofstream',
  'fstream',
  'istream',
  'ostream',
  'FILE',
  'TreeNode',
  'ListNode',
  'Node',
  'Edge',
  'Graph',
  'Point',
  'Matrix',
];

const CPP_IO_SYMBOLS = [
  'std',
  'cin',
  'cout',
  'cerr',
  'clog',
  'endl',
  'flush',
  'ios',
  'ios_base',
  'fixed',
  'scientific',
  'setprecision',
  'setw',
  'setfill',
  'getline',
  'scanf',
  'printf',
  'sscanf',
  'sprintf',
  'snprintf',
  'fprintf',
  'fscanf',
  'fgets',
  'fputs',
  'puts',
  'putchar',
  'getchar',
  'freopen',
];

const CPP_CONSTANTS = [
  'true',
  'false',
  'nullptr',
  'NULL',
  'EOF',
  'stdin',
  'stdout',
  'stderr',
  'this',
  'npos',
];

const C_LIKE_LANGUAGE_CONFIG: monaco.languages.LanguageConfiguration = {
  comments: {
    lineComment: '//',
    blockComment: ['/*', '*/'],
  },
  brackets: [
    ['{', '}'],
    ['[', ']'],
    ['(', ')'],
  ],
  autoClosingPairs: [
    { open: '{', close: '}' },
    { open: '[', close: ']' },
    { open: '(', close: ')' },
    { open: '"', close: '"', notIn: ['string'] },
    { open: "'", close: "'", notIn: ['string', 'comment'] },
  ],
  surroundingPairs: [
    { open: '{', close: '}' },
    { open: '[', close: ']' },
    { open: '(', close: ')' },
    { open: '"', close: '"' },
    { open: "'", close: "'" },
  ],
  indentationRules: {
    increaseIndentPattern: /^.*\{[^}"']*$/,
    decreaseIndentPattern: /^\s*\}.*$/,
  },
};

const PYTHON_LANGUAGE_CONFIG: monaco.languages.LanguageConfiguration = {
  comments: {
    lineComment: '#',
  },
  brackets: [
    ['{', '}'],
    ['[', ']'],
    ['(', ')'],
  ],
  autoClosingPairs: [
    { open: '{', close: '}' },
    { open: '[', close: ']' },
    { open: '(', close: ')' },
    { open: '"', close: '"', notIn: ['string'] },
    { open: "'", close: "'", notIn: ['string', 'comment'] },
  ],
  surroundingPairs: [
    { open: '{', close: '}' },
    { open: '[', close: ']' },
    { open: '(', close: ')' },
    { open: '"', close: '"' },
    { open: "'", close: "'" },
  ],
  indentationRules: {
    increaseIndentPattern: /^\s*(?:def|class|if|elif|else|for|while|with|try|except|finally|match|case)\b.*:\s*$/,
    decreaseIndentPattern: /^\s*(?:elif|else|except|finally)\b.*:\s*$/,
  },
};

function createCppMonarchLanguage(): monaco.languages.IMonarchLanguage {
  return {
    defaultToken: '',
    tokenPostfix: '.cpp',

    controlKeywords: CPP_CONTROL_KEYWORDS,
    typeKeywords: CPP_TYPE_KEYWORDS,
    stlTypes: CPP_STL_TYPES,
    ioSymbols: CPP_IO_SYMBOLS,
    constants: CPP_CONSTANTS,

    brackets: [
      { token: 'delimiter.curly', open: '{', close: '}' },
      { token: 'delimiter.parenthesis', open: '(', close: ')' },
      { token: 'delimiter.square', open: '[', close: ']' },
    ],

    operators: [
      '->',
      '::',
      '<<=',
      '>>=',
      '<<',
      '>>',
      '<=',
      '>=',
      '==',
      '!=',
      '&&',
      '||',
      '++',
      '--',
      '+=',
      '-=',
      '*=',
      '/=',
      '%=',
      '&=',
      '|=',
      '^=',
      '=',
      '+',
      '-',
      '*',
      '/',
      '%',
      '<',
      '>',
      '!',
      '~',
      '&',
      '|',
      '^',
      '?',
      ':',
    ],

    symbols: /[=><!~?:&|+\-*\/\^%]+/,
    escapes: /\\(?:[abfnrtv\\"']|x[0-9A-Fa-f]{1,4}|u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8}|[0-7]{1,3})/,
    printfFmt: /%(?:[-+#0 ]*)?(?:\d+|\*)?(?:\.(?:\d+|\*))?(?:hh|h|ll|l|j|z|t|L)?[diuoxXfFeEgGaAcspn%]/,

    tokenizer: {
      root: [
        // Preprocessor #include with header highlighting
        [/^\s*#\s*include\b/, { token: 'preprocessor', next: '@includeHeader' }],
        [/^\s*#\s*[a-zA-Z_]\w*/, 'preprocessor'],

        // Whitespace & comments
        { include: '@whitespace' },

        // Raw strings R"delim(...)delim"
        [/R"([^\s()\\]{0,16})\(/, { token: 'string.raw', next: '@rawstring.$1' }],

        // Member access: .prop or ->prop (method calls in gold, fields in light sky blue)
        [/(->|\.)(\s*)([a-zA-Z_]\w*)(?=\s*\()/, ['operator', '', 'entity.name.function']],
        [/(->|\.)(\s*)([a-zA-Z_]\w*)/, ['operator', '', 'variable.member']],

        // Function calls & keywords before '('
        [
          /[a-zA-Z_]\w*(?=\s*\()/,
          {
            cases: {
              '@controlKeywords': 'keyword.control',
              '@typeKeywords': 'keyword.type',
              '@stlTypes': 'type.stl',
              '@ioSymbols': 'support.io',
              '@constants': 'constant.language',
              '@default': 'entity.name.function',
            },
          },
        ],

        // General identifiers, keywords, STL, IO, macros, PascalCase structs
        [
          /[a-zA-Z_]\w*/,
          {
            cases: {
              '@controlKeywords': 'keyword.control',
              '@typeKeywords': 'keyword.type',
              '@stlTypes': 'type.stl',
              '@ioSymbols': 'support.io',
              '@constants': 'constant.language',
              '^[A-Z][A-Z0-9_]{1,}$': 'constant.macro',
              '^[A-Z][a-z][a-zA-Z0-9_]*$': 'type.stl',
              '@default': 'identifier',
            },
          },
        ],

        // Scope resolution & shift/arrow operators
        [/::|->|<<|>>/, 'operator'],

        // Brackets & delimiters
        [/[{}()\[\]]/, '@brackets'],
        [/[;,.]/, 'delimiter'],

        // Operators (including < and > so comparisons never trigger false bracket errors)
        [
          /@symbols/,
          {
            cases: {
              '@operators': 'operator',
              '@default': '',
            },
          },
        ],

        // Numbers (hex, binary, float/scientific, integer with suffixes)
        [/0[xX][0-9a-fA-F']+[uUlL]*/, 'number.hex'],
        [/0[bB][01']+[uUlL]*/, 'number.hex'],
        [/\d[\d']*\.\d[\d']*(?:[eE][\-+]?\d+)?[fFlL]?/, 'number.float'],
        [/\d[\d']*[eE][\-+]?\d+[fFlL]?/, 'number.float'],
        [/\d[\d']*[uUlL]*/, 'number'],

        // Strings & char literals
        [/"([^"\\]|\\.)*$/, 'string.invalid'],
        [/"/, { token: 'string.quote', bracket: '@open', next: '@string' }],
        [/'[^\\']'/, 'string'],
        [/(')(@escapes)(')/, ['string', 'string.escape', 'string']],
        [/'/, 'string.invalid'],
      ],

      includeHeader: [
        [/[ \t]+/, 'white'],
        [/<[^>\r\n]+>/, { token: 'preprocessor.header', next: '@pop' }],
        [/"[^"\r\n]+"/, { token: 'preprocessor.header', next: '@pop' }],
        [/$/, '', '@pop'],
      ],

      whitespace: [
        [/[ \t\r\n]+/, 'white'],
        [/\/\*\*(?!\/)/, 'comment.doc', '@doccomment'],
        [/\/\*/, 'comment', '@comment'],
        [/\/\/\/.*$/, 'comment.doc'],
        [/\/\/.*(?:TODO|FIXME|NOTE|@ds-problem).*$/, 'comment.doc'],
        [/\/\/.*$/, 'comment'],
      ],

      comment: [
        [/[^\/*]+/, 'comment'],
        [/\*\//, 'comment', '@pop'],
        [/[\/*]/, 'comment'],
      ],

      doccomment: [
        [/[^\/*]+/, 'comment.doc'],
        [/\*\//, 'comment.doc', '@pop'],
        [/[\/*]/, 'comment.doc'],
      ],

      string: [
        [/@escapes/, 'string.escape'],
        [/@printfFmt/, 'string.escape'],
        [/\\./, 'string.escape.invalid'],
        [/[^\\"%]+/, 'string'],
        [/%/, 'string'],
        [/"/, { token: 'string.quote', bracket: '@close', next: '@pop' }],
      ],

      rawstring: [
        [
          /\)(.*)"/,
          {
            cases: {
              '$1==$S2': { token: 'string.raw', next: '@pop' },
              '@default': 'string.raw',
            },
          },
        ],
        [/./, 'string.raw'],
      ],
    },
  };
}

function createPythonMonarchLanguage(): monaco.languages.IMonarchLanguage {
  return {
    defaultToken: '',
    tokenPostfix: '.python',

    controlKeywords: [
      'if',
      'elif',
      'else',
      'for',
      'while',
      'break',
      'continue',
      'return',
      'yield',
      'try',
      'except',
      'finally',
      'raise',
      'with',
      'as',
      'pass',
      'match',
      'case',
    ],

    typeKeywords: [
      'def',
      'class',
      'lambda',
      'import',
      'from',
      'global',
      'nonlocal',
      'async',
      'await',
      'in',
      'is',
      'not',
      'and',
      'or',
      'del',
      'assert',
    ],

    stlTypes: [
      'int',
      'float',
      'str',
      'bool',
      'list',
      'dict',
      'set',
      'frozenset',
      'tuple',
      'bytes',
      'bytearray',
      'object',
      'deque',
      'Counter',
      'defaultdict',
      'OrderedDict',
      'heapq',
      'bisect',
      'math',
      'sys',
      'collections',
      'itertools',
      'functools',
      'typing',
      'List',
      'Dict',
      'Set',
      'Tuple',
      'Optional',
      'TreeNode',
      'ListNode',
    ],

    ioSymbols: ['print', 'input', 'open', 'stdin', 'stdout', 'stderr', 'readline', 'readlines'],

    constants: ['True', 'False', 'None', 'self', 'cls', 'Ellipsis', 'NotImplemented'],

    brackets: [
      { open: '{', close: '}', token: 'delimiter.curly' },
      { open: '[', close: ']', token: 'delimiter.square' },
      { open: '(', close: ')', token: 'delimiter.parenthesis' },
    ],

    escapes: /\\(?:[abfnrtv\\"']|x[0-9A-Fa-f]{2}|u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8})/,

    tokenizer: {
      root: [
        { include: '@whitespace' },
        [/^\s*@[a-zA-Z_][\w.]*/, 'preprocessor'],
        [/(\.)(\s*)([a-zA-Z_]\w*)(?=\s*\()/, ['operator', '', 'entity.name.function']],
        [/(\.)(\s*)([a-zA-Z_]\w*)/, ['operator', '', 'variable.member']],
        [
          /[a-zA-Z_]\w*(?=\s*\()/,
          {
            cases: {
              '@controlKeywords': 'keyword.control',
              '@typeKeywords': 'keyword.type',
              '@stlTypes': 'type.stl',
              '@ioSymbols': 'support.io',
              '@constants': 'constant.language',
              '@default': 'entity.name.function',
            },
          },
        ],
        [
          /[a-zA-Z_]\w*/,
          {
            cases: {
              '@controlKeywords': 'keyword.control',
              '@typeKeywords': 'keyword.type',
              '@stlTypes': 'type.stl',
              '@ioSymbols': 'support.io',
              '@constants': 'constant.language',
              '^[A-Z][A-Z0-9_]{1,}$': 'constant.macro',
              '^[A-Z][a-z][a-zA-Z0-9_]*$': 'type.stl',
              '@default': 'identifier',
            },
          },
        ],
        [/[{}()\[\]]/, '@brackets'],
        [/[;,:]/, 'delimiter'],
        [
          /->|\/\/=|\*\*=|<<=|>>=|==|!=|<=|>=|:=|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|\/\/|\*\*|<<|>>|[+\-*\/%&|^~<>!=]/,
          'operator',
        ],
        [/0[xX][0-9a-fA-F_]+/, 'number.hex'],
        [/0[bB][01_]+/, 'number.hex'],
        [/\d[\d_]*\.\d[\d_]*(?:[eE][\-+]?\d+)?/, 'number.float'],
        [/\d[\d_]*[eE][\-+]?\d+/, 'number.float'],
        [/\d[\d_]*/, 'number'],
        [/[fFbBrRuU]{0,2}"""/, 'string', '@tripleDoubleString'],
        [/[fFbBrRuU]{0,2}'''/, 'string', '@tripleSingleString'],
        [/[fFbBrRuU]{0,2}"/, 'string', '@doubleString'],
        [/[fFbBrRuU]{0,2}'/, 'string', '@singleString'],
      ],
      whitespace: [
        [/[ \t\r\n]+/, 'white'],
        [/#.*(?:TODO|FIXME|NOTE|@ds-problem).*$/, 'comment.doc'],
        [/#.*$/, 'comment'],
      ],
      tripleDoubleString: [
        [/@escapes/, 'string.escape'],
        [/"""/, 'string', '@pop'],
        [/[^\\"]+/, 'string'],
        [/./, 'string'],
      ],
      tripleSingleString: [
        [/@escapes/, 'string.escape'],
        [/'''/, 'string', '@pop'],
        [/[^\\']+/, 'string'],
        [/./, 'string'],
      ],
      doubleString: [
        [/@escapes/, 'string.escape'],
        [/[^\\"]+/, 'string'],
        [/"/, 'string', '@pop'],
        [/\\./, 'string.escape'],
      ],
      singleString: [
        [/@escapes/, 'string.escape'],
        [/[^\\']+/, 'string'],
        [/'/, 'string', '@pop'],
        [/\\./, 'string.escape'],
      ],
    },
  };
}

// ============================================================================
// High-Craft 12-Color Themes (Scheme A Default + B + C + Upgraded Light+)
// ============================================================================

function registerAllThemes(): void {
  // Scheme A (Default): Tokyo Midnight — tailored to DCH slate-950/900 deep navy UI
  const tokyoMidnightDef: monaco.editor.IStandaloneThemeData = {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: '', foreground: 'd8e2f4' },
      { token: 'identifier', foreground: 'd8e2f4' },
      { token: 'comment', foreground: '5c6e8e', fontStyle: 'italic' },
      { token: 'comment.doc', foreground: '7c93b8', fontStyle: 'italic' },
      { token: 'preprocessor', foreground: 'f472b6', fontStyle: 'bold' },
      { token: 'preprocessor.header', foreground: '4ade80' },
      { token: 'keyword', foreground: 'c084fc', fontStyle: 'bold' },
      { token: 'keyword.control', foreground: 'c084fc', fontStyle: 'bold' },
      { token: 'keyword.type', foreground: '38bdf8', fontStyle: 'bold' },
      { token: 'type', foreground: '2dd4bf' },
      { token: 'type.stl', foreground: '2dd4bf' },
      { token: 'support.io', foreground: 'fb7185' },
      { token: 'entity.name.function', foreground: 'fbbf24' },
      { token: 'constant.language', foreground: 'fb923c', fontStyle: 'bold' },
      { token: 'constant.macro', foreground: 'fb923c', fontStyle: 'bold' },
      { token: 'variable.member', foreground: '93c5fd' },
      { token: 'number', foreground: 'fdba74' },
      { token: 'number.float', foreground: 'fdba74' },
      { token: 'number.hex', foreground: 'fb923c' },
      { token: 'string', foreground: '86efac' },
      { token: 'string.quote', foreground: '86efac' },
      { token: 'string.raw', foreground: '86efac' },
      { token: 'string.escape', foreground: 'facc15', fontStyle: 'bold' },
      { token: 'string.invalid', foreground: 'f87171', fontStyle: 'underline' },
      { token: 'operator', foreground: '67e8f9' },
      { token: 'delimiter', foreground: '94a3b8' },
    ],
    colors: {
      'editor.background': '#0e1424',
      'editor.foreground': '#d8e2f4',
      'editor.lineHighlightBackground': '#18223a',
      'editor.lineHighlightBorder': '#1e2c4a',
      'editor.selectionBackground': '#3b82f644',
      'editor.inactiveSelectionBackground': '#3b82f624',
      'editor.selectionHighlightBackground': '#38bdf822',
      'editor.wordHighlightBackground': '#6366f130',
      'editor.wordHighlightStrongBackground': '#818cf844',
      'editor.findMatchBackground': '#f59e0b55',
      'editor.findMatchHighlightBackground': '#f59e0b2a',
      'editorLineNumber.foreground': '#4b5b7a',
      'editorLineNumber.activeForeground': '#cbd5e1',
      'editorCursor.foreground': '#38bdf8',
      'editorIndentGuide.background1': '#1c2740',
      'editorIndentGuide.activeBackground1': '#3b4e76',
      'editorGutter.background': '#0b101e',
      'editorBracketMatch.background': '#38bdf833',
      'editorBracketMatch.border': '#38bdf8aa',
      'editorBracketHighlight.foreground1': '#fbbf24',
      'editorBracketHighlight.foreground2': '#f472b6',
      'editorBracketHighlight.foreground3': '#38bdf8',
      'editorBracketHighlight.foreground4': '#4ade80',
      'editorBracketHighlight.foreground5': '#c084fc',
      'editorBracketHighlight.foreground6': '#fb923c',
      'editorBracketHighlight.unexpectedBracket.foreground': '#ef4444',
    },
  };

  monaco.editor.defineTheme('dsa-tokyo-midnight', tokyoMidnightDef);
  monaco.editor.defineTheme('dsa-dark', tokyoMidnightDef);

  // Scheme B: One Dark Pro
  monaco.editor.defineTheme('dsa-one-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: '', foreground: 'abb2bf' },
      { token: 'identifier', foreground: 'abb2bf' },
      { token: 'comment', foreground: '5c6370', fontStyle: 'italic' },
      { token: 'comment.doc', foreground: '7f848e', fontStyle: 'italic' },
      { token: 'preprocessor', foreground: 'c678dd', fontStyle: 'bold' },
      { token: 'preprocessor.header', foreground: '98c379' },
      { token: 'keyword', foreground: 'c678dd', fontStyle: 'bold' },
      { token: 'keyword.control', foreground: 'c678dd', fontStyle: 'bold' },
      { token: 'keyword.type', foreground: '56b6c2', fontStyle: 'bold' },
      { token: 'type', foreground: 'e5c07b' },
      { token: 'type.stl', foreground: 'e5c07b' },
      { token: 'support.io', foreground: 'e06c75' },
      { token: 'entity.name.function', foreground: '61afef' },
      { token: 'constant.language', foreground: 'd19a66', fontStyle: 'bold' },
      { token: 'constant.macro', foreground: 'd19a66', fontStyle: 'bold' },
      { token: 'variable.member', foreground: 'e06c75' },
      { token: 'number', foreground: 'd19a66' },
      { token: 'number.float', foreground: 'd19a66' },
      { token: 'number.hex', foreground: 'd19a66' },
      { token: 'string', foreground: '98c379' },
      { token: 'string.quote', foreground: '98c379' },
      { token: 'string.raw', foreground: '98c379' },
      { token: 'string.escape', foreground: '56b6c2', fontStyle: 'bold' },
      { token: 'string.invalid', foreground: 'e06c75', fontStyle: 'underline' },
      { token: 'operator', foreground: '56b6c2' },
      { token: 'delimiter', foreground: '848b98' },
    ],
    colors: {
      'editor.background': '#1e222a',
      'editor.foreground': '#abb2bf',
      'editor.lineHighlightBackground': '#282c34',
      'editor.selectionBackground': '#3e445188',
      'editorLineNumber.foreground': '#4b5263',
      'editorLineNumber.activeForeground': '#abb2bf',
      'editorCursor.foreground': '#528bff',
      'editorIndentGuide.background1': '#2c313c',
      'editorIndentGuide.activeBackground1': '#4b5263',
      'editorGutter.background': '#181b22',
      'editorBracketMatch.background': '#528bff33',
      'editorBracketMatch.border': '#528bffaa',
      'editorBracketHighlight.foreground1': '#e5c07b',
      'editorBracketHighlight.foreground2': '#c678dd',
      'editorBracketHighlight.foreground3': '#56b6c2',
      'editorBracketHighlight.foreground4': '#98c379',
      'editorBracketHighlight.foreground5': '#61afef',
      'editorBracketHighlight.foreground6': '#d19a66',
      'editorBracketHighlight.unexpectedBracket.foreground': '#e06c75',
    },
  });

  // Scheme C: Catppuccin Mocha
  monaco.editor.defineTheme('dsa-catppuccin-mocha', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: '', foreground: 'cdd6f4' },
      { token: 'identifier', foreground: 'cdd6f4' },
      { token: 'comment', foreground: '6c7086', fontStyle: 'italic' },
      { token: 'comment.doc', foreground: '9399b2', fontStyle: 'italic' },
      { token: 'preprocessor', foreground: 'f5c2e7', fontStyle: 'bold' },
      { token: 'preprocessor.header', foreground: 'a6e3a1' },
      { token: 'keyword', foreground: 'cba6f7', fontStyle: 'bold' },
      { token: 'keyword.control', foreground: 'cba6f7', fontStyle: 'bold' },
      { token: 'keyword.type', foreground: 'f38ba8', fontStyle: 'bold' },
      { token: 'type', foreground: 'f9e2af' },
      { token: 'type.stl', foreground: 'f9e2af' },
      { token: 'support.io', foreground: 'eba0ac' },
      { token: 'entity.name.function', foreground: '89b4fa' },
      { token: 'constant.language', foreground: 'fab387', fontStyle: 'bold' },
      { token: 'constant.macro', foreground: 'fab387', fontStyle: 'bold' },
      { token: 'variable.member', foreground: '94e2d5' },
      { token: 'number', foreground: 'fab387' },
      { token: 'number.float', foreground: 'fab387' },
      { token: 'number.hex', foreground: 'fab387' },
      { token: 'string', foreground: 'a6e3a1' },
      { token: 'string.quote', foreground: 'a6e3a1' },
      { token: 'string.raw', foreground: 'a6e3a1' },
      { token: 'string.escape', foreground: 'f5c2e7', fontStyle: 'bold' },
      { token: 'string.invalid', foreground: 'f38ba8', fontStyle: 'underline' },
      { token: 'operator', foreground: '89dceb' },
      { token: 'delimiter', foreground: '9399b2' },
    ],
    colors: {
      'editor.background': '#1e1e2e',
      'editor.foreground': '#cdd6f4',
      'editor.lineHighlightBackground': '#2a2b3d',
      'editor.selectionBackground': '#585b7066',
      'editorLineNumber.foreground': '#585b70',
      'editorLineNumber.activeForeground': '#cba6f7',
      'editorCursor.foreground': '#f5e0dc',
      'editorIndentGuide.background1': '#313244',
      'editorIndentGuide.activeBackground1': '#585b70',
      'editorGutter.background': '#181825',
      'editorBracketMatch.background': '#cba6f733',
      'editorBracketMatch.border': '#cba6f7aa',
      'editorBracketHighlight.foreground1': '#f9e2af',
      'editorBracketHighlight.foreground2': '#f5c2e7',
      'editorBracketHighlight.foreground3': '#89dceb',
      'editorBracketHighlight.foreground4': '#a6e3a1',
      'editorBracketHighlight.foreground5': '#cba6f7',
      'editorBracketHighlight.foreground6': '#fab387',
      'editorBracketHighlight.unexpectedBracket.foreground': '#f38ba8',
    },
  });

  // Scheme D: Upgraded 12-Color DSA Light+
  monaco.editor.defineTheme('dsa-light', {
    base: 'vs',
    inherit: true,
    rules: [
      { token: '', foreground: '1e293b' },
      { token: 'identifier', foreground: '1e293b' },
      { token: 'comment', foreground: '64748b', fontStyle: 'italic' },
      { token: 'comment.doc', foreground: '475569', fontStyle: 'italic' },
      { token: 'preprocessor', foreground: 'db2777', fontStyle: 'bold' },
      { token: 'preprocessor.header', foreground: '059669' },
      { token: 'keyword', foreground: '7c3aed', fontStyle: 'bold' },
      { token: 'keyword.control', foreground: '7c3aed', fontStyle: 'bold' },
      { token: 'keyword.type', foreground: '0284c7', fontStyle: 'bold' },
      { token: 'type', foreground: '0d9488' },
      { token: 'type.stl', foreground: '0d9488' },
      { token: 'support.io', foreground: 'e11d48' },
      { token: 'entity.name.function', foreground: 'b45309' },
      { token: 'constant.language', foreground: 'c2410c', fontStyle: 'bold' },
      { token: 'constant.macro', foreground: 'c2410c', fontStyle: 'bold' },
      { token: 'variable.member', foreground: '2563eb' },
      { token: 'number', foreground: 'd97706' },
      { token: 'number.float', foreground: 'd97706' },
      { token: 'number.hex', foreground: 'c2410c' },
      { token: 'string', foreground: '15803d' },
      { token: 'string.quote', foreground: '15803d' },
      { token: 'string.raw', foreground: '15803d' },
      { token: 'string.escape', foreground: 'a16207', fontStyle: 'bold' },
      { token: 'string.invalid', foreground: 'dc2626', fontStyle: 'underline' },
      { token: 'operator', foreground: '0891b2' },
      { token: 'delimiter', foreground: '64748b' },
    ],
    colors: {
      'editor.background': '#ffffff',
      'editor.foreground': '#1e293b',
      'editor.lineHighlightBackground': '#f1f5f9',
      'editor.selectionBackground': '#3b82f630',
      'editorLineNumber.foreground': '#94a3b8',
      'editorLineNumber.activeForeground': '#334155',
      'editorCursor.foreground': '#2563eb',
      'editorIndentGuide.background1': '#e2e8f0',
      'editorIndentGuide.activeBackground1': '#94a3b8',
      'editorGutter.background': '#f8fafc',
      'editorBracketMatch.background': '#3b82f625',
      'editorBracketMatch.border': '#3b82f6aa',
      'editorBracketHighlight.foreground1': '#b45309',
      'editorBracketHighlight.foreground2': '#be185d',
      'editorBracketHighlight.foreground3': '#0284c7',
      'editorBracketHighlight.foreground4': '#15803d',
      'editorBracketHighlight.foreground5': '#7c3aed',
      'editorBracketHighlight.foreground6': '#c2410c',
      'editorBracketHighlight.unexpectedBracket.foreground': '#dc2626',
    },
  });
}

let syntaxInitialized = false;

export function registerEnhancedSyntaxAndThemes(): void {
  if (syntaxInitialized) return;
  syntaxInitialized = true;

  const cppLang = createCppMonarchLanguage();
  const pyLang = createPythonMonarchLanguage();

  monaco.languages.register({ id: 'dsa-cpp' });
  monaco.languages.setLanguageConfiguration('dsa-cpp', C_LIKE_LANGUAGE_CONFIG);
  monaco.languages.setMonarchTokensProvider('dsa-cpp', cppLang);

  monaco.languages.register({ id: 'dsa-c' });
  monaco.languages.setLanguageConfiguration('dsa-c', C_LIKE_LANGUAGE_CONFIG);
  monaco.languages.setMonarchTokensProvider('dsa-c', cppLang);

  monaco.languages.register({ id: 'dsa-python' });
  monaco.languages.setLanguageConfiguration('dsa-python', PYTHON_LANGUAGE_CONFIG);
  monaco.languages.setMonarchTokensProvider('dsa-python', pyLang);

  registerAllThemes();
}
