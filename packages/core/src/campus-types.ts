import { CaseJudgeResult, JudgeMode, LanguageId, Verdict } from './types';

export interface CustomRunOptions {
  problemId?: string;
  sourceCode?: string;
  sourceFilePath?: string;
  language: LanguageId;
  stdin: string;
  timeLimitMs?: number;
  memoryLimitMb?: number;
  maxOutputKb?: number;
  signal?: AbortSignal;
}

export interface CustomRunResult {
  status: 'OK' | 'CE' | 'TLE' | 'MLE' | 'RE' | 'OLE' | 'SE';
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timeMs: number;
  memoryKb: number;
  compileTimeMs: number;
  compileOutput?: string;
  diagnostic?: string;
}

export interface SubmissionHistoryEntry {
  id: string;
  problemId: string;
  code: string;
  title: string;
  language: LanguageId;
  verdict: Verdict;
  score: number;
  maxScore: number;
  passed: number;
  total: number;
  maxTimeMs: number;
  maxMemoryKb: number;
  sourceCode: string;
  timestamp: string;
}

export interface DiscoveredCampusServer {
  serverId: string;
  name: string;
  host: string;
  port: number;
  url: string;
  bankVersion: string;
  onlineCount: number;
  activeExamCount: number;
  lastSeenAt: string;
}

export interface CampusStudent {
  id: string;
  studentNo: string;
  name: string;
  className?: string;
  joinedAt: string;
  lastSeenAt: string;
  online?: boolean;
}

export type CampusExamStatus = 'scheduled' | 'running' | 'ended';

export interface CampusExamQuestionConfig {
  problemId: string;
  code: string;
  title: string;
  order: number;
  weight: number;
}

export interface CampusExamSummary {
  id: string;
  title: string;
  description: string;
  status: CampusExamStatus;
  startAt: string;
  endAt: string;
  durationMinutes: number;
  mode: 'ioi'; // Real-time per-testcase scoring
  hasPasscode: boolean;
  showLeaderboard: boolean;
  allowedLanguages: LanguageId[];
  questionCount: number;
  totalPoints: number;
  createdAt: string;
}

export interface CampusExamDetail extends CampusExamSummary {
  questions: CampusExamQuestionConfig[];
}

export interface CampusExamQuestionPaper {
  problemId: string;
  code: string;
  title: string;
  order: number;
  weight: number;
  difficulty: string;
  judgeMode: JudgeMode;
  languages: LanguageId[];
  limits: { time_ms: number; memory_mb: number; max_output_kb: number };
  readmeContent: string;
  templates: Partial<Record<LanguageId, string>>;
  samples: Array<{ id: string; input: string; output: string }>;
}

export interface CampusExamPaper {
  exam: CampusExamSummary;
  serverTime: string;
  questions: CampusExamQuestionPaper[];
}

export interface CampusExamSubmission {
  id: string;
  examId: string;
  studentId: string;
  studentNo: string;
  studentName: string;
  problemId: string;
  language: LanguageId;
  sourceCode: string;
  status: 'pending' | 'judging' | 'finished';
  verdict?: Verdict;
  score: number;
  maxScore: number;
  passed: number;
  total: number;
  maxTimeMs: number;
  maxMemoryKb: number;
  compileOutput?: string;
  cases: CaseJudgeResult[];
  submittedAt: string;
  finishedAt?: string;
}

export interface CampusLeaderboardQuestionCell {
  problemId: string;
  bestScore: number;
  maxScore: number;
  attempts: number;
  verdict?: Verdict;
  acceptedAt?: string;
}

export interface CampusLeaderboardRow {
  rank: number;
  studentId: string;
  studentNo: string;
  studentName: string;
  totalScore: number;
  maxTotalScore: number;
  solvedCount: number;
  totalQuestions: number;
  lastSubmitAt?: string;
  questions: Record<string, CampusLeaderboardQuestionCell>;
}

export interface CampusNotice {
  id: string;
  type: 'exam_published' | 'exam_started' | 'exam_extended' | 'exam_ended' | 'broadcast' | 'bank_updated';
  title: string;
  message: string;
  examId?: string;
  createdAt: string;
}

export interface CampusBankRelease {
  version: string;
  changelog: string;
  publishedAt: string;
  problemCount: number;
  chapterCount: number;
  zipSizeBytes: number;
}

export interface CampusServerStatus {
  running: boolean;
  serverId: string;
  name: string;
  port: number;
  urls: string[];
  adminSecret?: string;
  bankVersion: string;
  onlineStudents: number;
  totalStudents: number;
  queuePending: number;
  queueActive: number;
  workerConcurrency: number;
  activeExamCount: number;
  startedAt?: string;
}

export interface CreateCampusExamInput {
  title: string;
  description: string;
  startAt: string; // ISO string
  durationMinutes: number;
  passcode?: string;
  showLeaderboard?: boolean;
  allowedLanguages?: LanguageId[];
  questions: Array<{ problemId: string; weight: number; order?: number }>;
}

export type CampusWsMessage =
  | { type: 'welcome'; serverTime: string; bankVersion: string; serverName: string }
  | { type: 'heartbeat'; serverTime: string }
  | { type: 'notice'; notice: CampusNotice }
  | { type: 'exam:changed'; exam: CampusExamSummary }
  | { type: 'exam:deleted'; examId: string }
  | { type: 'judge:update'; submission: CampusExamSubmission }
  | { type: 'leaderboard:updated'; examId: string }
  | { type: 'bank:updated'; release: CampusBankRelease }
  | { type: 'stats:updated'; status: CampusServerStatus };

export interface CompilerEnvStatus {
  cpp: { found: boolean; path: string; version?: string };
  c: { found: boolean; path: string; version?: string };
  py: { found: boolean; path: string; version?: string };
}
