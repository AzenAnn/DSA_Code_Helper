import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron';
import type {
  CampusWsMessage,
  CreateCampusExamInput,
  Difficulty,
  ExamBlueprint,
  JudgeEvent,
  JudgeMode,
  LanguageId,
  ProjectConfig,
} from '@dsa/core';
import type { CampusConnectionState } from './campusClient';

function subscribeEvent<T>(channel: string, callback: (payload: T) => void): () => void {
  const listener = (_event: IpcRendererEvent, payload: T) => {
    callback(payload);
  };
  ipcRenderer.on(channel, listener);
  return () => {
    ipcRenderer.removeListener(channel, listener);
  };
}

const dsaApi = {
  // === Common / App ===
  getAppInfo: () => ipcRenderer.invoke('app:info'),
  getConfig: () => ipcRenderer.invoke('config:get'),
  saveConfig: (config: ProjectConfig) => ipcRenderer.invoke('config:save', config),
  detectEnvironment: () => ipcRenderer.invoke('env:detect'),
  openExternal: (url: string) => ipcRenderer.invoke('shell:openExternal', url),
  openPathInExplorer: (targetPath: string) => ipcRenderer.invoke('shell:openPath', targetPath),

  // === Bank & Local Workspace (User + Admin) ===
  getSyllabus: () => ipcRenderer.invoke('bank:syllabus'),
  listChapters: () => ipcRenderer.invoke('bank:chapters'),
  getChapterNotes: (chapterId: string) => ipcRenderer.invoke('bank:chapterNotes', chapterId),
  getProblemDetail: (problemId: string) => ipcRenderer.invoke('bank:problemDetail', problemId),
  readWorkspaceCode: (problemId: string, language?: LanguageId) =>
    ipcRenderer.invoke('workspace:readCode', problemId, language),
  saveWorkspaceCode: (problemId: string, language: LanguageId, code: string) =>
    ipcRenderer.invoke('workspace:saveCode', problemId, language, code),
  resetWorkspaceCode: (problemId: string, language: LanguageId) =>
    ipcRenderer.invoke('workspace:resetCode', problemId, language),

  // === Local Judging & Custom Run ===
  runJudge: (params: {
    problemId: string;
    language: LanguageId;
    code: string;
    mode: 'samples' | 'all';
  }) => ipcRenderer.invoke('judge:run', params),
  customRun: (params: {
    problemId?: string;
    language: LanguageId;
    code: string;
    stdin: string;
  }) => ipcRenderer.invoke('judge:customRun', params),
  onJudgeEvent: (callback: (event: JudgeEvent) => void) =>
    subscribeEvent<JudgeEvent>('dsa:judgeEvent', callback),

  // === Local Progress & Sync ===
  getProgress: () => ipcRenderer.invoke('progress:get'),
  getWeakPoints: () => ipcRenderer.invoke('progress:weakPoints'),
  getSubmissionHistory: (limit?: number) => ipcRenderer.invoke('progress:history', limit),
  checkBankUpdate: () => ipcRenderer.invoke('sync:check'),
  syncBankNow: () => ipcRenderer.invoke('sync:apply'),

  // === Campus LAN Client (User mode) ===
  campusDiscover: () => ipcRenderer.invoke('campus:discover'),
  campusGetState: () => ipcRenderer.invoke('campus:getState'),
  campusConnect: (params: {
    serverUrl: string;
    studentNo: string;
    studentName: string;
    className?: string;
  }) => ipcRenderer.invoke('campus:connect', params),
  campusDisconnect: () => ipcRenderer.invoke('campus:disconnect'),
  campusListExams: () => ipcRenderer.invoke('campus:listExams'),
  campusListNotices: () => ipcRenderer.invoke('campus:listNotices'),
  campusGetExamPaper: (examId: string, passcode?: string) =>
    ipcRenderer.invoke('campus:getExamPaper', examId, passcode),
  campusSubmitExam: (params: {
    examId: string;
    problemId: string;
    language: LanguageId;
    sourceCode: string;
  }) => ipcRenderer.invoke('campus:submitExam', params),
  campusGetMySubmissions: (examId: string) =>
    ipcRenderer.invoke('campus:getMySubmissions', examId),
  campusGetLeaderboard: (examId: string) => ipcRenderer.invoke('campus:getLeaderboard', examId),
  campusSyncBank: () => ipcRenderer.invoke('campus:syncBank'),
  onCampusEvent: (callback: (msg: CampusWsMessage) => void) =>
    subscribeEvent<CampusWsMessage>('dsa:campusEvent', callback),
  onCampusStateChange: (callback: (state: CampusConnectionState) => void) =>
    subscribeEvent<CampusConnectionState>('dsa:campusState', callback),

  // === Admin Console & Embedded Campus Server (Admin mode only) ===
  adminStartServer: (opts?: { port?: number; name?: string; workerConcurrency?: number }) =>
    ipcRenderer.invoke('admin:startServer', opts),
  adminStopServer: () => ipcRenderer.invoke('admin:stopServer'),
  adminGetServerStatus: () => ipcRenderer.invoke('admin:getServerStatus'),
  adminListStudents: () => ipcRenderer.invoke('admin:listStudents'),
  adminListExams: () => ipcRenderer.invoke('admin:listExams'),
  adminCreateExam: (input: CreateCampusExamInput) => ipcRenderer.invoke('admin:createExam', input),
  adminUpdateExam: (
    examId: string,
    patch: {
      extendMinutes?: number;
      forceEnd?: boolean;
      title?: string;
      description?: string;
      showLeaderboard?: boolean;
    }
  ) => ipcRenderer.invoke('admin:updateExam', examId, patch),
  adminDeleteExam: (examId: string) => ipcRenderer.invoke('admin:deleteExam', examId),
  adminGetExamLeaderboard: (examId: string) =>
    ipcRenderer.invoke('admin:getExamLeaderboard', examId),
  adminGetExamSubmissions: (examId: string) =>
    ipcRenderer.invoke('admin:getExamSubmissions', examId),
  adminExportExamCsv: (examId: string) => ipcRenderer.invoke('admin:exportExamCsv', examId),
  adminBroadcast: (params: { title: string; message: string; examId?: string }) =>
    ipcRenderer.invoke('admin:broadcast', params),
  adminListNotices: () => ipcRenderer.invoke('admin:listNotices'),
  adminPublishBank: (params: { version?: string; changelog?: string }) =>
    ipcRenderer.invoke('admin:publishBank', params),
  adminListBankReleases: () => ipcRenderer.invoke('admin:listBankReleases'),
  adminListBlueprints: () => ipcRenderer.invoke('admin:listBlueprints'),
  adminSaveBlueprint: (blueprint: ExamBlueprint) =>
    ipcRenderer.invoke('admin:saveBlueprint', blueprint),
  adminCreateChapter: (opts: { id: string; order: number; title: string; description?: string }) =>
    ipcRenderer.invoke('admin:createChapter', opts),
  adminCreateProblem: (opts: {
    chapterId: string;
    folderName: string;
    code: string;
    title: string;
    difficulty?: Difficulty;
    judgeMode?: JudgeMode;
    languages?: LanguageId[];
    knowledgePoints?: string[];
  }) => ipcRenderer.invoke('admin:createProblem', opts),
  adminReadProblemRaw: (problemId: string) =>
    ipcRenderer.invoke('admin:readProblemRaw', problemId),
  adminSaveProblemRaw: (
    problemId: string,
    data: { readme?: string; templateCpp?: string; problemJson?: string }
  ) => ipcRenderer.invoke('admin:saveProblemRaw', problemId, data),
  adminVerifyBank: (problemId?: string) => ipcRenderer.invoke('admin:verifyBank', problemId),
  adminGetCoverage: () => ipcRenderer.invoke('admin:getCoverage'),
  adminBuildManifest: (opts?: { version?: string; changelog?: string }) =>
    ipcRenderer.invoke('admin:buildManifest', opts),
  onAdminServerEvent: (callback: (msg: CampusWsMessage) => void) =>
    subscribeEvent<CampusWsMessage>('dsa:adminServerEvent', callback),
};

contextBridge.exposeInMainWorld('dsaApi', dsaApi);
