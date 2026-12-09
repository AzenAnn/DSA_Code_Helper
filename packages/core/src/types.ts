import { CustomRunOptions, CustomRunResult, SubmissionHistoryEntry } from './campus-types';

export type LanguageId = 'cpp' | 'c' | 'py';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type ExamFrequency = 'low' | 'medium' | 'high';

export type JudgeMode = 'stdio' | 'function';

export type CompareType =
  | 'exact'
  | 'ignore_trailing_whitespace'
  | 'token'
  | 'float_eps'
  | 'spj';

export type Verdict =
  | 'AC'
  | 'WA'
  | 'TLE'
  | 'MLE'
  | 'RE'
  | 'OLE'
  | 'CE'
  | 'SE';

export type CaseVisibility = 'full' | 'hint' | 'status_only';

export interface KnowledgePoint {
  id: string;
  chapter: string;
  name: string;
  exam_weight: number; // 1-5
  tags: string[];
  pitfalls: string[];
}

export interface Syllabus {
  course: string;
  version: string;
  knowledge_points: KnowledgePoint[];
}

export interface ChapterMeta {
  id: string;
  order: number;
  title: string;
  description: string;
  knowledge_points: string[];
}

export interface ProblemLimits {
  time_ms: number;
  memory_mb: number;
  max_output_kb: number;
}

export interface ProblemCompareConfig {
  type: CompareType;
  float_eps?: number | null;
  spj_script?: string | null;
}

export interface ProblemEntryFile {
  template: string;
  driver?: string | null;
  target_filename: string;
}

export interface ProblemMeta {
  schema_version: number;
  id: string; // e.g. "01_linear_list/P01_reverse_linked_list"
  code: string; // e.g. "P0101"
  title: string;
  difficulty: Difficulty;
  exam_frequency: ExamFrequency;
  knowledge_points: string[];
  source?: string;
  judge_mode: JudgeMode;
  languages: LanguageId[];
  limits: ProblemLimits;
  compare: ProblemCompareConfig;
  entry_files: Partial<Record<LanguageId, ProblemEntryFile>>;
}

export interface TestCaseMeta {
  id: string;
  score: number;
  label?: string;
  visibility?: CaseVisibility;
}

export interface TestCaseFile {
  id: string;
  inPath: string;
  outPath: string;
  isSample: boolean;
  score: number;
  label?: string;
  visibility: CaseVisibility;
}

export interface ChapterSummary {
  id: string;
  order: number;
  title: string;
  description: string;
  notesPath: string | null;
  chapterDir: string;
  knowledgePoints: string[];
  problems: ProblemSummary[];
}

export interface ProblemSummary {
  id: string;
  chapterId: string;
  folderName: string;
  code: string;
  title: string;
  difficulty: Difficulty;
  examFrequency: ExamFrequency;
  judgeMode: JudgeMode;
  languages: LanguageId[];
  knowledgePoints: string[];
  bankDir: string;
  workspaceDir: string;
  readmePath: string;
}

export interface ProblemDetail extends ProblemSummary {
  meta: ProblemMeta;
  readmeContent: string;
  samples: TestCaseFile[];
  cases: TestCaseFile[];
  hasEditorial: boolean;
}

export interface CompilerPreset {
  command: string;
  args: string[];
  runCommand?: string;
  runArgs?: string[];
  isCompiled: boolean;
}

export interface SyncSourceConfig {
  type: 'local' | 'git' | 'http_zip';
  url?: string;
  branch?: string;
  localPath?: string;
}

export interface ProjectConfig {
  defaultLanguage: LanguageId;
  compilers: Record<LanguageId, CompilerPreset>;
  sync: SyncSourceConfig;
}

export interface JudgeOptions {
  problemId: string;
  sourceFilePath: string;
  language?: LanguageId;
  mode: 'samples' | 'all' | 'single';
  caseId?: string;
  recordProgress?: boolean;
  signal?: AbortSignal;
}

export interface DiffDetail {
  lineNumber: number;
  expectedSnippet: string;
  actualSnippet: string;
  message: string;
}

export interface CaseJudgeResult {
  caseId: string;
  isSample: boolean;
  status: Verdict;
  score: number;
  maxScore: number;
  timeMs: number;
  memoryKb: number;
  label?: string;
  visibility: CaseVisibility;
  diagnostic?: string;
  stderr?: string;
  inputPreview?: string;
  diff?: DiffDetail;
}

export interface JudgeSummary {
  problemId: string;
  code: string;
  title: string;
  language: LanguageId;
  sourceFilePath: string;
  mode: 'samples' | 'all' | 'single';
  verdict: Verdict;
  passed: number;
  total: number;
  score: number;
  maxScore: number;
  totalTimeMs: number;
  maxTimeMs: number;
  maxMemoryKb: number;
  compileTimeMs: number;
  compileOutput?: string;
  cases: CaseJudgeResult[];
  timestamp: string;
}

export type JudgeEvent =
  | { type: 'start'; problemId: string; title: string; mode: string; totalCases: number }
  | { type: 'compiling'; problemId: string; language: LanguageId }
  | { type: 'compiled'; success: boolean; timeMs: number; output?: string }
  | { type: 'case_start'; caseId: string; index: number; total: number }
  | { type: 'case_result'; result: CaseJudgeResult }
  | { type: 'finished'; summary: JudgeSummary }
  | { type: 'error'; code: string; message: string };

export interface ManifestProblemEntry {
  hash: string;
  template_hash: string;
  tests_hash: string;
  updated_at: string;
}

export interface BankManifest {
  bank_version: string;
  generated_at: string;
  changelog: string;
  chapters: string[];
  problems: Record<string, ManifestProblemEntry>;
}

export interface SyncCheckResult {
  hasUpdate: boolean;
  currentVersion: string;
  latestVersion: string;
  changelog: string;
  sourceType: string;
}

export interface SyncDiffReport {
  previousVersion: string;
  currentVersion: string;
  addedProblems: string[];
  updatedProblems: string[];
  templateConflicts: Array<{ problemId: string; newTemplatePath: string }>;
  archivedProblems: string[];
  unchangedCount: number;
  workspaceInitializedCount: number;
}

export interface ProblemProgressEntry {
  problemId: string;
  status: 'unattempted' | 'attempted' | 'accepted';
  lastVerdict?: Verdict;
  bestScore: number;
  maxScore: number;
  attempts: number;
  lastLanguage?: LanguageId;
  lastSubmissionAt?: string;
  needsRejudge?: boolean;
}

export interface UserProgress {
  updatedAt: string;
  problems: Record<string, ProblemProgressEntry>;
}

export interface KnowledgeMastery {
  id: string;
  chapter: string;
  name: string;
  examWeight: number;
  totalProblems: number;
  acceptedProblems: number;
  attemptedProblems: number;
  masteryRate: number; // 0-1
  problemIds: string[];
}

export interface VerificationIssue {
  level: 'error' | 'warning';
  problemId?: string;
  message: string;
}

export interface VerificationReport {
  ok: boolean;
  checkedProblems: number;
  passedProblems: number;
  issues: VerificationIssue[];
}

export interface CoverageItem {
  knowledgePoint: KnowledgePoint;
  problemIds: string[];
  covered: boolean;
}

export interface CoverageReport {
  totalKnowledgePoints: number;
  coveredCount: number;
  coverageRate: number;
  items: CoverageItem[];
}

export interface IProblemRepository {
  getSyllabus(): Promise<Syllabus>;
  listChapters(): Promise<ChapterSummary[]>;
  listProblems(chapterId?: string): Promise<ProblemSummary[]>;
  getProblemDetail(problemId: string): Promise<ProblemDetail>;
  resolveProblemByFilePath(filePath: string): Promise<string | null>;
}

export interface IJudgeService {
  judge(
    options: JudgeOptions,
    onEvent?: (event: JudgeEvent) => void
  ): Promise<JudgeSummary>;
  customRun(options: CustomRunOptions): Promise<CustomRunResult>;
}

export interface ISyncService {
  checkUpdate(): Promise<SyncCheckResult>;
  syncNow(onProgress?: (msg: string, percent: number) => void): Promise<SyncDiffReport>;
  resetProblemTemplate(problemId: string, language?: LanguageId): Promise<string>;
}

export interface IProgressStore {
  getProgress(): Promise<UserProgress>;
  recordSubmission(summary: JudgeSummary, sourceCode?: string): Promise<void>;
  getHistory(limit?: number): Promise<SubmissionHistoryEntry[]>;
  markNeedsRejudge(problemIds: string[]): Promise<void>;
  getWeakKnowledgePoints(): Promise<KnowledgeMastery[]>;
}

export interface IAdminService {
  createChapter(opts: { id: string; order: number; title: string; description?: string }): Promise<string>;
  createProblem(opts: {
    chapterId: string;
    folderName: string;
    code: string;
    title: string;
    difficulty?: Difficulty;
    judgeMode?: JudgeMode;
    languages?: LanguageId[];
    knowledgePoints?: string[];
  }): Promise<string>;
  generateTests(problemId: string): Promise<{ generated: number; outputDir: string }>;
  verify(problemId?: string): Promise<VerificationReport>;
  getCoverage(): Promise<CoverageReport>;
  buildManifest(opts?: { version?: string; changelog?: string }): Promise<BankManifest>;
  exportStudentBank(outputDir: string): Promise<string>;
}

export interface ExamQuestionRef {
  problemId: string;
  weight: number;
  order: number;
  alias?: string;
}

export interface ExamBlueprint {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  allowedLanguages: LanguageId[];
  questions: ExamQuestionRef[];
}

export interface ExamSubmissionRecord {
  problemId: string;
  verdict: Verdict;
  score: number;
  maxScore: number;
  submittedAt: string;
  timeElapsedSec: number;
}

export interface ExamSession {
  sessionId: string;
  examId: string;
  title: string;
  status: 'running' | 'submitted' | 'expired';
  startedAt: string;
  endsAt: string;
  finishedAt?: string;
  workspaceDir: string;
  submissions: Record<string, ExamSubmissionRecord>;
  totalScore?: number;
  maxTotalScore?: number;
}

export interface IExamService {
  listExams(): Promise<ExamBlueprint[]>;
  getActiveSession(): Promise<ExamSession | null>;
  startExam(examId: string): Promise<ExamSession>;
  submitExamQuestion(
    sessionId: string,
    problemId: string,
    sourceFilePath: string,
    onEvent?: (e: JudgeEvent) => void
  ): Promise<JudgeSummary>;
  finishExam(sessionId: string): Promise<ExamSession>;
}

export interface DebugPrepareResult {
  problemId: string;
  code: string;
  title: string;
  language: LanguageId;
  sourceFilePath: string;
  binaryPath: string;
  inputFilePath: string;
  hasSampleInput: boolean;
  compileTimeMs: number;
  compileOutput: string;
  buildDir: string;
}

export interface DsaEngine {
  rootDir: string;
  bankDir: string;
  workspaceDir: string;
  stateDir: string;
  getConfig(): Promise<ProjectConfig>;
  saveConfig(config: ProjectConfig): Promise<void>;
  repo: IProblemRepository;
  judge: IJudgeService;
  sync: ISyncService;
  progress: IProgressStore;
  admin: IAdminService;
  exam: IExamService;
}
