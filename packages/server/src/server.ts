import * as crypto from 'crypto';
import * as fs from 'fs';
import * as http from 'http';
import { AddressInfo } from 'net';
import * as path from 'path';
import { URL } from 'url';
import { RawData, WebSocket, WebSocketServer } from 'ws';
import {
  BankManifest,
  CampusBankRelease,
  CampusExamDetail,
  CampusExamPaper,
  CampusExamQuestionConfig,
  CampusExamQuestionPaper,
  CampusExamStatus,
  CampusExamSubmission,
  CampusLeaderboardRow,
  CampusNotice,
  CampusServerStatus,
  CampusStudent,
  CampusWsMessage,
  CreateCampusExamInput,
  DsaEngine,
  LanguageId,
  computeManifest,
} from '@dsa/core';
import {
  CampusDb,
  StoredExam,
  computeExamStatus,
  toPublicExamDetail,
  toPublicExamSummary,
} from './db';
import {
  CAMPUS_DISCOVERY_MAGIC,
  LanDiscoveryBroadcaster,
  getLocalIPv4Addresses,
} from './discovery';
import { ServerJudgeQueue, defaultJudgeConcurrency } from './judgeQueue';
import { publishStudentBankZip } from './bankPublisher';

export interface CampusHubServerOptions {
  dataDir?: string;
  port?: number;
  name?: string;
  workerConcurrency?: number;
  adminSecret?: string;
  onEvent?: (msg: CampusWsMessage) => void;
}

export interface UpdateCampusExamPatch {
  title?: string;
  description?: string;
  startAt?: string;
  endAt?: string;
  durationMinutes?: number;
  extendMinutes?: number;
  passcode?: string | null;
  showLeaderboard?: boolean;
  allowedLanguages?: LanguageId[];
  status?: CampusExamStatus;
}

interface WsClientMeta {
  studentId?: string;
  isAdmin: boolean;
}

const MAX_JSON_BODY_BYTES = 2 * 1024 * 1024; // 2MB
const MAX_SUBMISSION_CODE_BYTES = 256 * 1024; // 256KB

function isValidLanguageId(val: unknown): val is LanguageId {
  return val === 'cpp' || val === 'c' || val === 'py';
}

function rawDataToString(data: RawData): string {
  if (typeof data === 'string') return data;
  if (Buffer.isBuffer(data)) return data.toString('utf8');
  if (Array.isArray(data)) return Buffer.concat(data).toString('utf8');
  return Buffer.from(data).toString('utf8');
}

function getHeader(req: http.IncomingMessage, name: string): string | undefined {
  const val = req.headers[name.toLowerCase()];
  if (Array.isArray(val)) return val[0];
  return typeof val === 'string' ? val : undefined;
}

function setCorsHeaders(res: http.ServerResponse): void {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, X-Student-Token, X-Exam-Passcode, X-Admin-Secret'
  );
}

function sendJson(res: http.ServerResponse, statusCode: number, data: unknown): void {
  setCorsHeaders(res);
  const body = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

async function readJsonBody(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise<Record<string, unknown>>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let rejected = false;

    req.on('data', (chunk: Buffer) => {
      if (rejected) return;
      totalBytes += chunk.length;
      if (totalBytes > MAX_JSON_BODY_BYTES) {
        rejected = true;
        const err = new Error('请求体过大（上限 2MB）') as Error & { statusCode?: number };
        err.statusCode = 413;
        reject(err);
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (rejected) return;
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(raw) as unknown;
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          resolve(parsed as Record<string, unknown>);
        } else {
          const err = new Error('请求体必须为 JSON 对象') as Error & { statusCode?: number };
          err.statusCode = 400;
          reject(err);
        }
      } catch {
        const err = new Error('无效的 JSON 请求体') as Error & { statusCode?: number };
        err.statusCode = 400;
        reject(err);
      }
    });

    req.on('error', (err) => {
      if (!rejected) {
        rejected = true;
        reject(err);
      }
    });
  });
}

async function pathExists(p: string): Promise<boolean> {
  try {
    await fs.promises.access(p);
    return true;
  } catch {
    return false;
  }
}

export class CampusHubServer {
  private readonly engine: DsaEngine;
  private readonly dataDir: string;
  private readonly releaseDir: string;
  private readonly requestedPort: number;
  private readonly name: string;
  private readonly onEvent?: (msg: CampusWsMessage) => void;
  private readonly initialAdminSecret?: string;

  private readonly db: CampusDb;
  private readonly judgeQueue: ServerJudgeQueue;
  private discovery: LanDiscoveryBroadcaster | null = null;
  private httpServer: http.Server | null = null;
  private wss: WebSocketServer | null = null;

  private running = false;
  private actualPort: number;
  private startedAt?: string;
  private currentBankVersion = '0.0.0';

  private wsMeta = new WeakMap<WebSocket, WsClientMeta>();
  private onlineStudentSockets = new Map<string, Set<WebSocket>>();
  private lastExamStatus = new Map<string, CampusExamStatus>();

  private examTicker: NodeJS.Timeout | null = null;
  private heartbeatTimer: NodeJS.Timeout | null = null;
  private onTheFlyPublishPromise: Promise<{ release: CampusBankRelease; zipPath: string }> | null =
    null;

  constructor(engine: DsaEngine, opts: CampusHubServerOptions = {}) {
    this.engine = engine;
    this.dataDir = path.resolve(opts.dataDir ?? path.join(engine.stateDir, 'campus_hub'));
    this.releaseDir = path.join(this.dataDir, 'releases');
    this.requestedPort = typeof opts.port === 'number' ? opts.port : 18600;
    this.actualPort = this.requestedPort;
    this.name = opts.name?.trim() || 'DSA 校园题库与考试中心';
    this.onEvent = opts.onEvent;
    this.initialAdminSecret = opts.adminSecret?.trim() || undefined;

    this.db = new CampusDb(this.dataDir);
    this.judgeQueue = new ServerJudgeQueue({
      engine: this.engine,
      dataDir: this.dataDir,
      concurrency: opts.workerConcurrency ?? defaultJudgeConcurrency(),
      onUpdate: (submission) => this.handleJudgeUpdate(submission),
    });
  }

  async start(): Promise<CampusServerStatus> {
    if (this.running) {
      return this.getStatus();
    }

    await fs.promises.mkdir(this.dataDir, { recursive: true });
    await fs.promises.mkdir(this.releaseDir, { recursive: true });
    await this.db.load();

    if (this.initialAdminSecret) {
      this.db.setAdminSecret(this.initialAdminSecret);
    }

    await this.refreshBankVersion();

    // Initialize exam status snapshots for lifecycle transition tracking
    this.lastExamStatus.clear();
    const nowMs = Date.now();
    for (const exam of this.db.listStoredExams()) {
      this.lastExamStatus.set(exam.id, computeExamStatus(exam, nowMs));
    }

    this.httpServer = http.createServer((req, res) => {
      void this.handleHttpRequest(req, res);
    });

    this.wss = new WebSocketServer({
      server: this.httpServer,
      path: '/ws',
    });
    this.wss.on('connection', (ws, req) => this.handleWsConnection(ws, req));

    await new Promise<void>((resolve, reject) => {
      const server = this.httpServer!;
      const onError = (err: Error) => {
        server.off('listening', onListening);
        reject(err);
      };
      const onListening = () => {
        server.off('error', onError);
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          this.actualPort = (addr as AddressInfo).port;
        }
        resolve();
      };
      server.once('error', onError);
      server.once('listening', onListening);
      server.listen(this.requestedPort, '0.0.0.0');
    });

    this.running = true;
    this.startedAt = new Date().toISOString();
    this.judgeQueue.start();

    this.discovery = new LanDiscoveryBroadcaster(() => {
      const status = this.getStatus();
      return {
        magic: CAMPUS_DISCOVERY_MAGIC,
        serverId: status.serverId,
        name: status.name,
        port: status.port,
        bankVersion: status.bankVersion,
        onlineCount: status.onlineStudents,
        activeExamCount: status.activeExamCount,
      };
    });
    await this.discovery.start();

    this.examTicker = setInterval(() => {
      this.tickExamLifecycles();
    }, 1000);

    this.heartbeatTimer = setInterval(() => {
      this.broadcastWs({
        type: 'heartbeat',
        serverTime: new Date().toISOString(),
      });
    }, 15000);

    const status = this.getStatus();
    this.emitEvent({ type: 'stats:updated', status });
    return status;
  }

  async stop(): Promise<void> {
    if (this.examTicker) {
      clearInterval(this.examTicker);
      this.examTicker = null;
    }
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }

    this.judgeQueue.stop();

    if (this.discovery) {
      await this.discovery.stop();
      this.discovery = null;
    }

    if (this.wss) {
      const wss = this.wss;
      this.wss = null;
      for (const client of wss.clients) {
        try {
          client.close(1001, 'Server shutting down');
        } catch {
          // ignore
        }
      }
      await new Promise<void>((resolve) => {
        wss.close(() => resolve());
      });
    }

    if (this.httpServer) {
      const server = this.httpServer;
      this.httpServer = null;
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }

    this.onlineStudentSockets.clear();
    this.running = false;
    await this.db.flush();
    this.emitEvent({ type: 'stats:updated', status: this.getStatus() });
  }

  getStatus(): CampusServerStatus {
    const ips = getLocalIPv4Addresses();
    const urls =
      ips.length > 0
        ? ips.map((ip) => `http://${ip}:${this.actualPort}`)
        : [`http://127.0.0.1:${this.actualPort}`];

    const nowMs = Date.now();
    const activeExamCount = this.db
      .listStoredExams()
      .filter((e) => computeExamStatus(e, nowMs) === 'running').length;

    return {
      running: this.running,
      serverId: this.db.getServerId(),
      name: this.name,
      port: this.actualPort,
      urls,
      adminSecret: this.db.getAdminSecret(),
      bankVersion: this.currentBankVersion,
      onlineStudents: this.onlineStudentSockets.size,
      totalStudents: this.db.getStudentCount(),
      queuePending: this.judgeQueue.getPendingCount(),
      queueActive: this.judgeQueue.getActiveCount(),
      workerConcurrency: this.judgeQueue.getWorkerConcurrency(),
      activeExamCount,
      startedAt: this.startedAt,
    };
  }

  listStudents(): CampusStudent[] {
    return this.db.listStudents(new Set(this.onlineStudentSockets.keys()));
  }

  listExams(): CampusExamDetail[] {
    return this.db.listExams();
  }

  async createExam(input: CreateCampusExamInput): Promise<CampusExamDetail> {
    const title = typeof input.title === 'string' ? input.title.trim() : '';
    if (!title) {
      throw new Error('考试标题不能为空');
    }
    const durationMinutes =
      typeof input.durationMinutes === 'number' &&
      Number.isFinite(input.durationMinutes) &&
      input.durationMinutes > 0
        ? Math.round(input.durationMinutes)
        : 0;
    if (durationMinutes <= 0) {
      throw new Error('考试时长必须大于 0 分钟');
    }
    if (!Array.isArray(input.questions) || input.questions.length === 0) {
      throw new Error('考试至少需要包含一道题目');
    }

    const parsedStart = Date.parse(input.startAt);
    const startMs = Number.isFinite(parsedStart) ? parsedStart : Date.now();
    const startAt = new Date(startMs).toISOString();
    const endAt = new Date(startMs + durationMinutes * 60_000).toISOString();

    const allowedLanguages: LanguageId[] =
      Array.isArray(input.allowedLanguages) && input.allowedLanguages.length > 0
        ? input.allowedLanguages.filter(isValidLanguageId)
        : ['cpp', 'c', 'py'];
    if (allowedLanguages.length === 0) {
      allowedLanguages.push('cpp', 'c', 'py');
    }

    const questionConfigs: CampusExamQuestionConfig[] = [];
    const seenProblemIds = new Set<string>();
    for (let i = 0; i < input.questions.length; i++) {
      const q = input.questions[i];
      const detail = await this.engine.repo.getProblemDetail(q.problemId);
      if (seenProblemIds.has(detail.id)) {
        continue;
      }
      seenProblemIds.add(detail.id);
      const weight =
        typeof q.weight === 'number' && Number.isFinite(q.weight) && q.weight > 0
          ? Math.round(q.weight)
          : 100;
      const order =
        typeof q.order === 'number' && Number.isFinite(q.order) ? q.order : i + 1;
      questionConfigs.push({
        problemId: detail.id,
        code: detail.code,
        title: detail.title,
        order,
        weight,
      });
    }

    if (questionConfigs.length === 0) {
      throw new Error('未能解析任何有效考试题目');
    }

    const stored = this.db.createExam({
      title,
      description: typeof input.description === 'string' ? input.description : '',
      startAt,
      endAt,
      durationMinutes,
      passcode: typeof input.passcode === 'string' ? input.passcode : undefined,
      showLeaderboard: input.showLeaderboard !== false,
      allowedLanguages,
      questions: questionConfigs,
    });

    const detail = toPublicExamDetail(stored);
    this.lastExamStatus.set(stored.id, detail.status);

    const notice = this.db.addNotice({
      type: 'exam_published',
      title: '新考试已发布',
      message: `考试「${detail.title}」已发布，共 ${detail.questionCount} 题（总分 ${detail.totalPoints} 分）。`,
      examId: detail.id,
    });

    this.broadcastAll({ type: 'exam:changed', exam: toPublicExamSummary(stored) });
    this.broadcastAll({ type: 'notice', notice });
    this.broadcastStats();

    return detail;
  }

  async updateExam(examId: string, patch: UpdateCampusExamPatch): Promise<CampusExamDetail> {
    const stored = this.db.getStoredExam(examId);
    if (!stored) {
      throw new Error(`考试不存在: ${examId}`);
    }

    let notice: CampusNotice | null = null;

    if (typeof patch.title === 'string' && patch.title.trim()) {
      stored.title = patch.title.trim();
    }
    if (typeof patch.description === 'string') {
      stored.description = patch.description.trim();
    }
    if (typeof patch.showLeaderboard === 'boolean') {
      stored.showLeaderboard = patch.showLeaderboard;
    }
    if (patch.passcode === null) {
      stored.passcode = undefined;
    } else if (typeof patch.passcode === 'string') {
      stored.passcode = patch.passcode.trim() || undefined;
    }
    if (Array.isArray(patch.allowedLanguages) && patch.allowedLanguages.length > 0) {
      const valid = patch.allowedLanguages.filter(isValidLanguageId);
      if (valid.length > 0) {
        stored.allowedLanguages = valid;
      }
    }

    if (typeof patch.durationMinutes === 'number' && Number.isFinite(patch.durationMinutes) && patch.durationMinutes > 0) {
      stored.durationMinutes = Math.round(patch.durationMinutes);
      const startMs = Date.parse(stored.startAt);
      if (Number.isFinite(startMs) && !patch.endAt) {
        stored.endAt = new Date(startMs + stored.durationMinutes * 60_000).toISOString();
      }
    }

    if (typeof patch.startAt === 'string' && Number.isFinite(Date.parse(patch.startAt))) {
      stored.startAt = new Date(Date.parse(patch.startAt)).toISOString();
      if (!patch.endAt) {
        stored.endAt = new Date(Date.parse(stored.startAt) + stored.durationMinutes * 60_000).toISOString();
      }
    }

    if (typeof patch.endAt === 'string' && Number.isFinite(Date.parse(patch.endAt))) {
      stored.endAt = new Date(Date.parse(patch.endAt)).toISOString();
      stored.manuallyEnded = false;
    }

    if (typeof patch.extendMinutes === 'number' && Number.isFinite(patch.extendMinutes) && patch.extendMinutes > 0) {
      const addMin = Math.round(patch.extendMinutes);
      const baseEndMs = Math.max(Date.now(), Date.parse(stored.endAt) || Date.now());
      stored.endAt = new Date(baseEndMs + addMin * 60_000).toISOString();
      stored.durationMinutes += addMin;
      stored.manuallyEnded = false;
      notice = this.db.addNotice({
        type: 'exam_extended',
        title: '考试时间已延长',
        message: `考试「${stored.title}」已延时 ${addMin} 分钟。`,
        examId: stored.id,
      });
    }

    if (patch.status === 'ended') {
      stored.manuallyEnded = true;
      stored.endAt = new Date().toISOString();
      notice = this.db.addNotice({
        type: 'exam_ended',
        title: '考试已提前结束',
        message: `教师已结束考试「${stored.title}」，停止提交。`,
        examId: stored.id,
      });
    } else if (patch.status === 'running') {
      const nowMs = Date.now();
      stored.manuallyEnded = false;
      stored.startAt = new Date(nowMs).toISOString();
      stored.endAt = new Date(nowMs + stored.durationMinutes * 60_000).toISOString();
      notice = this.db.addNotice({
        type: 'exam_started',
        title: '考试已开始',
        message: `考试「${stored.title}」现已提前开始，请进入考场作答。`,
        examId: stored.id,
      });
    }

    this.db.saveExam(stored);
    const detail = toPublicExamDetail(stored);
    this.lastExamStatus.set(stored.id, detail.status);

    this.broadcastAll({ type: 'exam:changed', exam: toPublicExamSummary(stored) });
    if (notice) {
      this.broadcastAll({ type: 'notice', notice });
    }
    this.broadcastStats();

    return detail;
  }

  deleteExam(examId: string): boolean {
    const deleted = this.db.deleteExam(examId);
    if (deleted) {
      this.lastExamStatus.delete(examId);
      this.broadcastAll({ type: 'exam:deleted', examId });
      this.broadcastStats();
    }
    return deleted;
  }

  getLeaderboard(examId: string): CampusLeaderboardRow[] {
    return this.db.computeLeaderboard(examId);
  }

  getExamSubmissions(examId: string): CampusExamSubmission[] {
    return this.db.listExamSubmissions(examId);
  }

  exportExamCsv(examId: string): { csv: string; rowCount: number } {
    return this.db.exportExamCsv(examId);
  }

  broadcastNotice(title: string, message: string, examId?: string): CampusNotice {
    const notice = this.db.addNotice({
      type: 'broadcast',
      title: title.trim() || '教师公告',
      message: message.trim(),
      examId,
    });
    this.broadcastAll({ type: 'notice', notice });
    return notice;
  }

  listNotices(): CampusNotice[] {
    return this.db.listNotices();
  }

  async publishBank(opts?: { version?: string; changelog?: string }): Promise<CampusBankRelease> {
    const { release, zipPath } = await publishStudentBankZip(this.engine, this.releaseDir, opts);
    this.db.addBankRelease(release, path.basename(zipPath));
    this.currentBankVersion = release.version;

    const notice = this.db.addNotice({
      type: 'bank_updated',
      title: '题库已更新',
      message: `最新题库版本 ${release.version} 已发布（共 ${release.problemCount} 题）${release.changelog ? `：${release.changelog}` : ''}`,
    });

    this.broadcastAll({ type: 'bank:updated', release });
    this.broadcastAll({ type: 'notice', notice });
    this.broadcastStats();

    return release;
  }

  listBankReleases(): CampusBankRelease[] {
    return this.db.listBankReleases();
  }

  // ---- Internal Helpers ----

  private async refreshBankVersion(): Promise<void> {
    const latestRelease = this.db.getLatestBankRelease();
    if (latestRelease?.version) {
      this.currentBankVersion = latestRelease.version;
      return;
    }

    const manifestPath = path.join(this.engine.bankDir, 'manifest.json');
    try {
      const raw = await fs.promises.readFile(manifestPath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<BankManifest>;
      if (typeof parsed.bank_version === 'string' && parsed.bank_version.trim()) {
        this.currentBankVersion = parsed.bank_version.trim();
        return;
      }
    } catch {
      // ignore missing manifest
    }

    try {
      const computed = await computeManifest(this.engine.bankDir);
      this.currentBankVersion = computed.bank_version;
    } catch {
      this.currentBankVersion = '0.0.0';
    }
  }

  private tickExamLifecycles(): void {
    const nowMs = Date.now();
    for (const exam of this.db.listStoredExams()) {
      const currentStatus = computeExamStatus(exam, nowMs);
      const prevStatus = this.lastExamStatus.get(exam.id);
      if (prevStatus === currentStatus) continue;

      this.lastExamStatus.set(exam.id, currentStatus);
      const summary = toPublicExamSummary(exam, nowMs);

      if (prevStatus === 'scheduled' && currentStatus === 'running') {
        const notice = this.db.addNotice({
          type: 'exam_started',
          title: '考试已开始',
          message: `考试「${exam.title}」正式开始，请进入考场作答。`,
          examId: exam.id,
        });
        this.broadcastAll({ type: 'exam:changed', exam: summary });
        this.broadcastAll({ type: 'notice', notice });
        this.broadcastStats();
      } else if (prevStatus === 'running' && currentStatus === 'ended') {
        const notice = this.db.addNotice({
          type: 'exam_ended',
          title: '考试已结束',
          message: `考试「${exam.title}」已到达截止时间，停止提交。`,
          examId: exam.id,
        });
        this.broadcastAll({ type: 'exam:changed', exam: summary });
        this.broadcastAll({ type: 'notice', notice });
        this.broadcastStats();
      } else {
        this.broadcastAll({ type: 'exam:changed', exam: summary });
        this.broadcastStats();
      }
    }
  }

  private handleJudgeUpdate(submission: CampusExamSubmission): void {
    this.db.updateSubmission(submission);

    const msg: CampusWsMessage = { type: 'judge:update', submission };
    this.sendToStudent(submission.studentId, msg);
    this.sendToAdmins(msg);
    this.emitEvent(msg);

    if (submission.status === 'finished') {
      const exam = this.db.getStoredExam(submission.examId);
      const lbMsg: CampusWsMessage = {
        type: 'leaderboard:updated',
        examId: submission.examId,
      };
      if (exam?.showLeaderboard) {
        this.broadcastAll(lbMsg);
      } else {
        this.sendToAdmins(lbMsg);
        this.emitEvent(lbMsg);
      }
      this.broadcastStats();
    }
  }

  private emitEvent(msg: CampusWsMessage): void {
    if (!this.onEvent) return;
    try {
      this.onEvent(msg);
    } catch {
      // Never let external callback crash server
    }
  }

  private sendWsMessage(ws: WebSocket, msg: CampusWsMessage): void {
    if (ws.readyState !== WebSocket.OPEN) return;
    try {
      ws.send(JSON.stringify(msg));
    } catch {
      // ignore closed socket
    }
  }

  private broadcastWs(msg: CampusWsMessage): void {
    if (!this.wss) return;
    const payload = JSON.stringify(msg);
    for (const client of this.wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        try {
          client.send(payload);
        } catch {
          // ignore
        }
      }
    }
  }

  private broadcastAll(msg: CampusWsMessage): void {
    this.broadcastWs(msg);
    this.emitEvent(msg);
  }

  private broadcastStats(): void {
    this.broadcastAll({ type: 'stats:updated', status: this.getStatus() });
  }

  private sendToStudent(studentId: string, msg: CampusWsMessage): void {
    const sockets = this.onlineStudentSockets.get(studentId);
    if (!sockets || sockets.size === 0) return;
    for (const ws of sockets) {
      this.sendWsMessage(ws, msg);
    }
  }

  private sendToAdmins(msg: CampusWsMessage): void {
    if (!this.wss) return;
    for (const client of this.wss.clients) {
      const meta = this.wsMeta.get(client);
      if (meta?.isAdmin) {
        this.sendWsMessage(client, msg);
      }
    }
  }

  private attachStudentSocket(ws: WebSocket, studentId: string): void {
    const meta = this.wsMeta.get(ws) ?? { isAdmin: false };
    if (meta.studentId && meta.studentId !== studentId) {
      this.detachStudentSocket(ws);
    }
    meta.studentId = studentId;
    this.wsMeta.set(ws, meta);

    let set = this.onlineStudentSockets.get(studentId);
    const wasOffline = !set || set.size === 0;
    if (!set) {
      set = new Set<WebSocket>();
      this.onlineStudentSockets.set(studentId, set);
    }
    set.add(ws);
    this.db.touchStudent(studentId);
    if (wasOffline) {
      this.broadcastStats();
    }
  }

  private detachStudentSocket(ws: WebSocket): void {
    const meta = this.wsMeta.get(ws);
    if (!meta?.studentId) return;
    const set = this.onlineStudentSockets.get(meta.studentId);
    if (set) {
      set.delete(ws);
      if (set.size === 0) {
        this.onlineStudentSockets.delete(meta.studentId);
        this.broadcastStats();
      }
    }
    meta.studentId = undefined;
  }

  private handleWsConnection(ws: WebSocket, req: http.IncomingMessage): void {
    const meta: WsClientMeta = { isAdmin: false };
    this.wsMeta.set(ws, meta);

    try {
      const parsedUrl = new URL(req.url || '/ws', 'http://127.0.0.1');
      const token =
        parsedUrl.searchParams.get('token') ||
        getHeader(req, 'x-student-token') ||
        this.extractBearerToken(req);
      const adminSecret =
        parsedUrl.searchParams.get('adminSecret') || getHeader(req, 'x-admin-secret');

      if (adminSecret && adminSecret === this.db.getAdminSecret()) {
        meta.isAdmin = true;
      }

      if (token) {
        const student = this.db.getStudentByToken(token);
        if (student) {
          this.attachStudentSocket(ws, student.id);
        }
      }
    } catch {
      // ignore URL parse failure
    }

    this.sendWsMessage(ws, {
      type: 'welcome',
      serverTime: new Date().toISOString(),
      bankVersion: this.currentBankVersion,
      serverName: this.name,
    });

    ws.on('message', (data: RawData) => {
      try {
        const text = rawDataToString(data);
        const msg = JSON.parse(text) as Record<string, unknown>;
        if (msg.type === 'auth') {
          if (typeof msg.adminSecret === 'string' && msg.adminSecret === this.db.getAdminSecret()) {
            meta.isAdmin = true;
          }
          if (typeof msg.token === 'string') {
            const student = this.db.getStudentByToken(msg.token);
            if (student) {
              this.attachStudentSocket(ws, student.id);
              this.sendWsMessage(ws, {
                type: 'welcome',
                serverTime: new Date().toISOString(),
                bankVersion: this.currentBankVersion,
                serverName: this.name,
              });
            }
          }
        } else if (msg.type === 'ping') {
          this.sendWsMessage(ws, {
            type: 'heartbeat',
            serverTime: new Date().toISOString(),
          });
        }
      } catch {
        // Ignore malformed client WS messages
      }
    });

    ws.on('close', () => {
      this.detachStudentSocket(ws);
    });

    ws.on('error', () => {
      this.detachStudentSocket(ws);
    });
  }

  private extractBearerToken(req: http.IncomingMessage): string | undefined {
    const auth = getHeader(req, 'authorization');
    if (auth && auth.toLowerCase().startsWith('bearer ')) {
      return auth.slice(7).trim() || undefined;
    }
    return undefined;
  }

  private authenticateStudent(req: http.IncomingMessage, parsedUrl: URL) {
    const token =
      this.extractBearerToken(req) ||
      getHeader(req, 'x-student-token') ||
      parsedUrl.searchParams.get('token') ||
      undefined;
    if (!token) return null;
    const student = this.db.getStudentByToken(token);
    if (student) {
      this.db.touchStudent(student.id);
    }
    return student;
  }

  private isAdminAuthorized(req: http.IncomingMessage): boolean {
    const secret = getHeader(req, 'x-admin-secret');
    if (!secret) return false;
    const expected = this.db.getAdminSecret();
    if (secret.length !== expected.length) return false;
    try {
      return crypto.timingSafeEqual(Buffer.from(secret, 'utf8'), Buffer.from(expected, 'utf8'));
    } catch {
      return false;
    }
  }

  private async buildExamPaper(exam: StoredExam): Promise<CampusExamPaper> {
    const sortedQuestions = [...exam.questions].sort((a, b) => a.order - b.order);
    const questions: CampusExamQuestionPaper[] = [];

    for (const q of sortedQuestions) {
      const detail = await this.engine.repo.getProblemDetail(q.problemId);
      const templates: Partial<Record<LanguageId, string>> = {};

      const candidateLangs = detail.languages.filter((l) => exam.allowedLanguages.includes(l));
      const langsToInclude = candidateLangs.length > 0 ? candidateLangs : detail.languages;

      for (const lang of langsToInclude) {
        // Stdio problems open with a clean blank editor; function-mode keeps required struct/signature
        if (detail.judgeMode === 'stdio') {
          templates[lang] = '';
          continue;
        }
        const entryCfg = detail.meta.entry_files[lang];
        if (entryCfg?.template) {
          const tmplPath = path.join(detail.bankDir, entryCfg.template);
          try {
            templates[lang] = await fs.promises.readFile(tmplPath, 'utf8');
          } catch {
            // Skip missing template file
          }
        }
      }

      // Strictly include ONLY public samples (NEVER hidden tests/cases or editorial)
      const samples: Array<{ id: string; input: string; output: string }> = [];
      for (const s of detail.samples) {
        try {
          const [input, output] = await Promise.all([
            fs.promises.readFile(s.inPath, 'utf8'),
            fs.promises.readFile(s.outPath, 'utf8'),
          ]);
          samples.push({ id: s.id, input, output });
        } catch {
          // Skip unreadable sample
        }
      }

      questions.push({
        problemId: detail.id,
        code: detail.code,
        title: detail.title,
        order: q.order,
        weight: q.weight,
        difficulty: detail.difficulty,
        judgeMode: detail.judgeMode,
        languages: langsToInclude,
        limits: {
          time_ms: detail.meta.limits?.time_ms ?? 1000,
          memory_mb: detail.meta.limits?.memory_mb ?? 256,
          max_output_kb: detail.meta.limits?.max_output_kb ?? 1024,
        },
        readmeContent: detail.readmeContent,
        templates,
        samples,
      });
    }

    return {
      exam: toPublicExamSummary(exam),
      serverTime: new Date().toISOString(),
      questions,
    };
  }

  private async ensureDownloadableBankZip(): Promise<{ zipPath: string; version: string } | null> {
    const latest = this.db.getLatestBankRelease();
    if (latest) {
      const candidatePath = path.join(this.releaseDir, latest.zipFilename);
      if (await pathExists(candidatePath)) {
        return { zipPath: candidatePath, version: latest.version };
      }
    }

    if (!(await pathExists(this.engine.bankDir))) {
      return null;
    }

    // Publish on-the-fly without failing verify so students can sync cleanly
    if (!this.onTheFlyPublishPromise) {
      this.onTheFlyPublishPromise = publishStudentBankZip(this.engine, this.releaseDir, {
        skipVerify: true,
      }).finally(() => {
        this.onTheFlyPublishPromise = null;
      });
    }

    try {
      const { release, zipPath } = await this.onTheFlyPublishPromise;
      this.db.addBankRelease(release, path.basename(zipPath));
      this.currentBankVersion = release.version;
      return { zipPath, version: release.version };
    } catch {
      return null;
    }
  }

  private async handleHttpRequest(
    req: http.IncomingMessage,
    res: http.ServerResponse
  ): Promise<void> {
    setCorsHeaders(res);
    const method = (req.method || 'GET').toUpperCase();

    if (method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(req.url || '/', 'http://127.0.0.1');
    } catch {
      sendJson(res, 400, { error: '无效的请求 URL' });
      return;
    }

    const pathname = parsedUrl.pathname;

    try {
      // ---- Public & Student API ----

      if (method === 'GET' && pathname === '/api/health') {
        const status = this.getStatus();
        sendJson(res, 200, {
          ok: true,
          serverId: status.serverId,
          name: status.name,
          bankVersion: status.bankVersion,
          serverTime: new Date().toISOString(),
          onlineStudents: status.onlineStudents,
          activeExamCount: status.activeExamCount,
        });
        return;
      }

      if (method === 'POST' && pathname === '/api/auth/join') {
        const body = await readJsonBody(req);
        const studentNo = typeof body.studentNo === 'string' ? body.studentNo.trim() : '';
        const name = typeof body.name === 'string' ? body.name.trim() : '';
        const className = typeof body.className === 'string' ? body.className.trim() : undefined;

        if (!studentNo || !name) {
          sendJson(res, 400, { error: '请填写完整的学号与姓名' });
          return;
        }
        if (studentNo.length > 64 || name.length > 64) {
          sendJson(res, 400, { error: '学号或姓名长度超出限制' });
          return;
        }

        const { student, token } = this.db.upsertStudent({ studentNo, name, className });
        this.broadcastStats();
        sendJson(res, 200, {
          token,
          student,
          serverTime: new Date().toISOString(),
          bankVersion: this.currentBankVersion,
          serverName: this.name,
        });
        return;
      }

      if (method === 'GET' && pathname === '/api/bank/manifest') {
        const manifestPath = path.join(this.engine.bankDir, 'manifest.json');
        let manifest: BankManifest;
        try {
          const raw = await fs.promises.readFile(manifestPath, 'utf8');
          manifest = JSON.parse(raw) as BankManifest;
        } catch {
          manifest = await computeManifest(this.engine.bankDir);
        }
        sendJson(res, 200, manifest);
        return;
      }

      if (method === 'GET' && pathname === '/api/bank/download') {
        const zipInfo = await this.ensureDownloadableBankZip();
        if (!zipInfo) {
          sendJson(res, 404, { error: '尚未发布可下载的学生题库包，请联系教师发布题库。' });
          return;
        }
        const stat = await fs.promises.stat(zipInfo.zipPath);
        const filename = `student-bank-${zipInfo.version.replace(/[^a-zA-Z0-9._-]/g, '_')}.zip`;
        res.writeHead(200, {
          'Content-Type': 'application/zip',
          'Content-Length': stat.size,
          'Content-Disposition': `attachment; filename="${filename}"`,
        });
        const stream = fs.createReadStream(zipInfo.zipPath);
        stream.on('error', () => {
          if (!res.headersSent) {
            sendJson(res, 500, { error: '读取题库压缩包失败' });
          } else {
            res.end();
          }
        });
        stream.pipe(res);
        return;
      }

      if (method === 'GET' && pathname === '/api/exams') {
        const nowMs = Date.now();
        const exams = this.db
          .listStoredExams()
          .map((e) => toPublicExamSummary(e, nowMs))
          .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
        sendJson(res, 200, {
          exams,
          serverTime: new Date(nowMs).toISOString(),
        });
        return;
      }

      if (method === 'GET' && pathname === '/api/notices') {
        sendJson(res, 200, this.listNotices());
        return;
      }

      // Exam paper: GET /api/exams/:id/paper
      const paperMatch = pathname.match(/^\/api\/exams\/([^/]+)\/paper$/);
      if (method === 'GET' && paperMatch) {
        const student = this.authenticateStudent(req, parsedUrl);
        if (!student) {
          sendJson(res, 401, { error: '请先登录学生身份' });
          return;
        }

        const examId = decodeURIComponent(paperMatch[1]);
        const exam = this.db.getStoredExam(examId);
        if (!exam) {
          sendJson(res, 404, { error: '考试不存在' });
          return;
        }

        const liveStatus = computeExamStatus(exam);
        if (liveStatus === 'scheduled') {
          sendJson(res, 403, {
            error: '考试尚未开始',
            startAt: exam.startAt,
            serverTime: new Date().toISOString(),
          });
          return;
        }

        if (exam.passcode && exam.passcode.length > 0) {
          const provided =
            parsedUrl.searchParams.get('passcode') || getHeader(req, 'x-exam-passcode') || '';
          if (provided !== exam.passcode) {
            sendJson(res, 403, { error: '考试口令错误' });
            return;
          }
        }

        this.db.recordExamParticipant(exam.id, student.id);
        const paper = await this.buildExamPaper(exam);
        sendJson(res, 200, paper);
        return;
      }

      // Exam submit: POST /api/exams/:id/submit
      const submitMatch = pathname.match(/^\/api\/exams\/([^/]+)\/submit$/);
      if (method === 'POST' && submitMatch) {
        const student = this.authenticateStudent(req, parsedUrl);
        if (!student) {
          sendJson(res, 401, { error: '请先登录学生身份' });
          return;
        }

        const examId = decodeURIComponent(submitMatch[1]);
        const exam = this.db.getStoredExam(examId);
        if (!exam) {
          sendJson(res, 404, { error: '考试不存在' });
          return;
        }

        const liveStatus = computeExamStatus(exam);
        if (liveStatus === 'scheduled') {
          sendJson(res, 403, { error: '考试尚未开始' });
          return;
        }
        if (liveStatus !== 'running') {
          sendJson(res, 403, { error: '考试已结束，无法继续提交' });
          return;
        }

        const body = await readJsonBody(req);
        const problemId = typeof body.problemId === 'string' ? body.problemId.trim() : '';
        const language = body.language;
        const sourceCode = body.sourceCode;

        const question = exam.questions.find(
          (q) =>
            q.problemId === problemId ||
            q.code.toLowerCase() === problemId.toLowerCase()
        );
        if (!question) {
          sendJson(res, 400, { error: '该题目不在本场考试清单中' });
          return;
        }

        if (!isValidLanguageId(language)) {
          sendJson(res, 400, { error: '无效的编程语言' });
          return;
        }
        if (exam.allowedLanguages.length > 0 && !exam.allowedLanguages.includes(language)) {
          sendJson(res, 400, {
            error: `本场考试仅允许使用 [${exam.allowedLanguages.join(', ')}]，不支持 ${language}`,
          });
          return;
        }

        if (typeof sourceCode !== 'string' || sourceCode.trim().length === 0) {
          sendJson(res, 400, { error: '提交代码不能为空' });
          return;
        }
        if (Buffer.byteLength(sourceCode, 'utf8') > MAX_SUBMISSION_CODE_BYTES) {
          sendJson(res, 400, { error: '提交代码长度超过 256KB 上限' });
          return;
        }

        this.db.recordExamParticipant(exam.id, student.id);

        const submission: CampusExamSubmission = {
          id: `esub_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
          examId: exam.id,
          studentId: student.id,
          studentNo: student.studentNo,
          studentName: student.name,
          problemId: question.problemId,
          language,
          sourceCode,
          status: 'pending',
          score: 0,
          maxScore: question.weight,
          passed: 0,
          total: 0,
          maxTimeMs: 0,
          maxMemoryKb: 0,
          cases: [],
          submittedAt: new Date().toISOString(),
        };

        this.db.addSubmission(submission);

        const initialMsg: CampusWsMessage = { type: 'judge:update', submission };
        this.sendToStudent(student.id, initialMsg);
        this.sendToAdmins(initialMsg);
        this.emitEvent(initialMsg);
        this.broadcastStats();

        this.judgeQueue.enqueue(submission, question.weight);

        sendJson(res, 200, submission);
        return;
      }

      // My submissions: GET /api/exams/:id/my-submissions
      const mySubsMatch = pathname.match(/^\/api\/exams\/([^/]+)\/my-submissions$/);
      if (method === 'GET' && mySubsMatch) {
        const student = this.authenticateStudent(req, parsedUrl);
        if (!student) {
          sendJson(res, 401, { error: '请先登录学生身份' });
          return;
        }

        const examId = decodeURIComponent(mySubsMatch[1]);
        const exam = this.db.getStoredExam(examId);
        if (!exam) {
          sendJson(res, 404, { error: '考试不存在' });
          return;
        }

        const problemId = parsedUrl.searchParams.get('problemId') || undefined;
        const list = this.db.listStudentExamSubmissions(exam.id, student.id, problemId);
        sendJson(res, 200, list);
        return;
      }

      // Leaderboard: GET /api/exams/:id/leaderboard
      const lbMatch = pathname.match(/^\/api\/exams\/([^/]+)\/leaderboard$/);
      if (method === 'GET' && lbMatch) {
        const examId = decodeURIComponent(lbMatch[1]);
        const exam = this.db.getStoredExam(examId);
        if (!exam) {
          sendJson(res, 404, { error: '考试不存在' });
          return;
        }

        if (!exam.showLeaderboard && !this.isAdminAuthorized(req)) {
          sendJson(res, 403, { error: '本场考试未开放排行榜' });
          return;
        }

        sendJson(res, 200, this.getLeaderboard(exam.id));
        return;
      }

      // ---- Admin REST API (requires x-admin-secret) ----

      if (pathname.startsWith('/api/admin/')) {
        if (!this.isAdminAuthorized(req)) {
          sendJson(res, 401, { error: '管理员密钥无效或缺失 (x-admin-secret)' });
          return;
        }

        if (method === 'GET' && pathname === '/api/admin/stats') {
          sendJson(res, 200, {
            status: this.getStatus(),
            students: this.listStudents(),
            exams: this.listExams(),
            bankReleases: this.listBankReleases(),
          });
          return;
        }

        if (method === 'GET' && pathname === '/api/admin/exams') {
          sendJson(res, 200, this.listExams());
          return;
        }

        if (method === 'POST' && pathname === '/api/admin/exams') {
          const body = await readJsonBody(req);
          const created = await this.createExam(body as unknown as CreateCampusExamInput);
          sendJson(res, 201, created);
          return;
        }

        const adminExamMatch = pathname.match(/^\/api\/admin\/exams\/([^/]+)$/);
        if (adminExamMatch) {
          const examId = decodeURIComponent(adminExamMatch[1]);
          if (method === 'GET') {
            const exam = this.db.getStoredExam(examId);
            if (!exam) {
              sendJson(res, 404, { error: '考试不存在' });
              return;
            }
            sendJson(res, 200, toPublicExamDetail(exam));
            return;
          }
          if (method === 'PATCH' || method === 'PUT') {
            const body = await readJsonBody(req);
            const updated = await this.updateExam(examId, body as unknown as UpdateCampusExamPatch);
            sendJson(res, 200, updated);
            return;
          }
          if (method === 'DELETE') {
            const deleted = this.deleteExam(examId);
            if (!deleted) {
              sendJson(res, 404, { error: '考试不存在' });
              return;
            }
            sendJson(res, 200, { deleted: true, examId });
            return;
          }
        }

        const adminSubsMatch = pathname.match(/^\/api\/admin\/exams\/([^/]+)\/submissions$/);
        if (method === 'GET' && adminSubsMatch) {
          const examId = decodeURIComponent(adminSubsMatch[1]);
          sendJson(res, 200, this.getExamSubmissions(examId));
          return;
        }

        const adminCsvMatch = pathname.match(/^\/api\/admin\/exams\/([^/]+)\/export-csv$/);
        if (method === 'GET' && adminCsvMatch) {
          const examId = decodeURIComponent(adminCsvMatch[1]);
          const { csv } = this.exportExamCsv(examId);
          const buf = Buffer.from(csv, 'utf8');
          res.writeHead(200, {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Length': buf.length,
            'Content-Disposition': `attachment; filename="exam_${examId.replace(/[^a-zA-Z0-9_-]/g, '_')}.csv"`,
          });
          res.end(buf);
          return;
        }

        if (method === 'POST' && pathname === '/api/admin/broadcast') {
          const body = await readJsonBody(req);
          const title = typeof body.title === 'string' ? body.title : '教师公告';
          const message = typeof body.message === 'string' ? body.message : '';
          const examId = typeof body.examId === 'string' ? body.examId : undefined;
          if (!message.trim()) {
            sendJson(res, 400, { error: '公告内容不能为空' });
            return;
          }
          const notice = this.broadcastNotice(title, message, examId);
          sendJson(res, 200, notice);
          return;
        }

        if (method === 'POST' && pathname === '/api/admin/bank/publish') {
          const body = await readJsonBody(req);
          const version = typeof body.version === 'string' ? body.version.trim() || undefined : undefined;
          const changelog =
            typeof body.changelog === 'string' ? body.changelog.trim() || undefined : undefined;
          const release = await this.publishBank({ version, changelog });
          sendJson(res, 200, release);
          return;
        }
      }

      sendJson(res, 404, { error: `未找到接口: ${method} ${pathname}` });
    } catch (err) {
      const statusCode =
        err && typeof err === 'object' && typeof (err as { statusCode?: unknown }).statusCode === 'number'
          ? (err as { statusCode: number }).statusCode
          : 500;
      const message = err instanceof Error ? err.message : String(err);
      if (!res.headersSent) {
        sendJson(res, statusCode, { error: message });
      } else {
        res.end();
      }
    }
  }
}
