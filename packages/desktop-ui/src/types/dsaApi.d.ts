import type {
  BankManifest,
  CampusBankRelease,
  CampusExamDetail,
  CampusExamPaper,
  CampusExamSubmission,
  CampusExamSummary,
  CampusLeaderboardRow,
  CampusNotice,
  CampusServerStatus,
  CampusStudent,
  CampusWsMessage,
  ChapterSummary,
  CompilerEnvStatus,
  CoverageReport,
  CreateCampusExamInput,
  CustomRunResult,
  Difficulty,
  DiscoveredCampusServer,
  ExamBlueprint,
  JudgeEvent,
  JudgeMode,
  JudgeSummary,
  KnowledgeMastery,
  LanguageId,
  ProblemDetail,
  ProjectConfig,
  SubmissionHistoryEntry,
  Syllabus,
  SyncCheckResult,
  SyncDiffReport,
  UserProgress,
  VerificationReport,
} from '@dsa/core';

export type AppMode = 'user' | 'admin';

export interface AppInfo {
  mode: AppMode;
  version: string;
  dataDir: string;
  bankDir: string;
  workspaceDir: string;
  platform: string;
}

export interface ProblemDetailPayload {
  detail: ProblemDetail;
  samplesWithContent: Array<{ id: string; input: string; output: string; label?: string }>;
  knowledgePointsDetail: Array<{ id: string; name: string; tags: string[]; pitfalls: string[] }>;
}

export interface CampusConnectionState {
  connected: boolean;
  serverUrl: string;
  serverName: string;
  bankVersion: string;
  studentNo: string;
  studentName: string;
  className?: string;
  serverTimeOffsetMs: number;
  lastError?: string;
}

export interface DsaDesktopApi {
  // === Common / App ===
  getAppInfo(): Promise<AppInfo>;
  getConfig(): Promise<ProjectConfig>;
  saveConfig(config: ProjectConfig): Promise<ProjectConfig>;
  detectEnvironment(): Promise<CompilerEnvStatus>;
  openExternal(url: string): Promise<void>;
  openPathInExplorer(targetPath: string): Promise<void>;

  // === Bank & Local Workspace (User + Admin) ===
  getSyllabus(): Promise<Syllabus>;
  listChapters(): Promise<ChapterSummary[]>;
  getChapterNotes(chapterId: string): Promise<{ chapterId: string; title: string; content: string }>;
  getProblemDetail(problemId: string): Promise<ProblemDetailPayload>;
  readWorkspaceCode(problemId: string, language?: LanguageId): Promise<{ filePath: string; language: LanguageId; code: string; exists: boolean }>;
  saveWorkspaceCode(problemId: string, language: LanguageId, code: string): Promise<{ filePath: string }>;
  resetWorkspaceCode(problemId: string, language: LanguageId): Promise<{ filePath: string; code: string }>;

  // === Local Judging & Custom Run ===
  runJudge(params: {
    problemId: string;
    language: LanguageId;
    code: string;
    mode: 'samples' | 'all';
  }): Promise<JudgeSummary>;
  customRun(params: {
    problemId?: string;
    language: LanguageId;
    code: string;
    stdin: string;
  }): Promise<CustomRunResult>;
  onJudgeEvent(callback: (event: JudgeEvent) => void): () => void;

  // === Local Progress & Sync ===
  getProgress(): Promise<UserProgress>;
  getWeakPoints(): Promise<KnowledgeMastery[]>;
  getSubmissionHistory(limit?: number): Promise<SubmissionHistoryEntry[]>;
  checkBankUpdate(): Promise<SyncCheckResult>;
  syncBankNow(): Promise<SyncDiffReport>;

  // === Campus LAN Client (User mode) ===
  campusDiscover(): Promise<DiscoveredCampusServer[]>;
  campusGetState(): Promise<CampusConnectionState>;
  campusConnect(params: {
    serverUrl: string;
    studentNo: string;
    studentName: string;
    className?: string;
  }): Promise<CampusConnectionState>;
  campusDisconnect(): Promise<CampusConnectionState>;
  campusListExams(): Promise<{ exams: CampusExamSummary[]; serverTime: string }>;
  campusListNotices(): Promise<CampusNotice[]>;
  campusGetExamPaper(examId: string, passcode?: string): Promise<CampusExamPaper>;
  campusSubmitExam(params: {
    examId: string;
    problemId: string;
    language: LanguageId;
    sourceCode: string;
  }): Promise<CampusExamSubmission>;
  campusGetMySubmissions(examId: string): Promise<CampusExamSubmission[]>;
  campusGetLeaderboard(examId: string): Promise<CampusLeaderboardRow[]>;
  campusSyncBank(): Promise<SyncDiffReport>;
  onCampusEvent(callback: (msg: CampusWsMessage) => void): () => void;
  onCampusStateChange(callback: (state: CampusConnectionState) => void): () => void;

  // === Admin Console & Embedded Campus Server (Admin mode only) ===
  adminStartServer(opts?: { port?: number; name?: string; workerConcurrency?: number }): Promise<CampusServerStatus>;
  adminStopServer(): Promise<CampusServerStatus>;
  adminGetServerStatus(): Promise<CampusServerStatus>;
  adminListStudents(): Promise<CampusStudent[]>;
  adminListExams(): Promise<CampusExamDetail[]>;
  adminCreateExam(input: CreateCampusExamInput): Promise<CampusExamDetail>;
  adminUpdateExam(examId: string, patch: { extendMinutes?: number; forceEnd?: boolean; title?: string; description?: string; showLeaderboard?: boolean }): Promise<CampusExamDetail>;
  adminDeleteExam(examId: string): Promise<{ ok: boolean }>;
  adminGetExamLeaderboard(examId: string): Promise<CampusLeaderboardRow[]>;
  adminGetExamSubmissions(examId: string): Promise<CampusExamSubmission[]>;
  adminExportExamCsv(examId: string): Promise<{ savedPath: string | null; rowCount: number }>;
  adminBroadcast(params: { title: string; message: string; examId?: string }): Promise<CampusNotice>;
  adminListNotices(): Promise<CampusNotice[]>;
  adminPublishBank(params: { version?: string; changelog?: string }): Promise<CampusBankRelease>;
  adminListBankReleases(): Promise<CampusBankRelease[]>;
  adminListBlueprints(): Promise<ExamBlueprint[]>;
  adminSaveBlueprint(blueprint: ExamBlueprint): Promise<ExamBlueprint>;
  adminCreateChapter(opts: { id: string; order: number; title: string; description?: string }): Promise<{ path: string }>;
  adminCreateProblem(opts: {
    chapterId: string;
    folderName: string;
    code: string;
    title: string;
    difficulty?: Difficulty;
    judgeMode?: JudgeMode;
    languages?: LanguageId[];
    knowledgePoints?: string[];
  }): Promise<{ path: string }>;
  adminReadProblemRaw(problemId: string): Promise<{ readme: string; templateCpp: string; problemJson: string }>;
  adminSaveProblemRaw(problemId: string, data: { readme?: string; templateCpp?: string; problemJson?: string }): Promise<{ ok: boolean }>;
  adminVerifyBank(problemId?: string): Promise<VerificationReport>;
  adminGetCoverage(): Promise<CoverageReport>;
  adminBuildManifest(opts?: { version?: string; changelog?: string }): Promise<BankManifest>;
  onAdminServerEvent(callback: (msg: CampusWsMessage) => void): () => void;
}

declare global {
  interface Window {
    dsaApi: DsaDesktopApi;
  }
}

export {};
