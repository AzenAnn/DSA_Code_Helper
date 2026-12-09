import * as dgram from 'dgram';
import * as fs from 'fs';
import * as http from 'http';
import * as https from 'https';
import * as os from 'os';
import * as path from 'path';
import { execFile } from 'child_process';
import { EventEmitter } from 'events';
import WebSocket, { type RawData } from 'ws';
import type {
  CampusExamPaper,
  CampusExamSubmission,
  CampusExamSummary,
  CampusLeaderboardRow,
  CampusNotice,
  CampusWsMessage,
  DiscoveredCampusServer,
  DsaEngine,
  LanguageId,
  SyncDiffReport,
} from '@dsa/core';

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

export interface CampusConnectParams {
  serverUrl: string;
  studentNo: string;
  studentName: string;
  className?: string;
}

export interface CampusSubmitExamParams {
  examId: string;
  problemId: string;
  language: LanguageId;
  sourceCode: string;
}

const DISCOVERY_PORT = 41234;
const DISCOVERY_PROBE = 'DSA_CAMPUS_DISCOVER';

function normalizeServerUrl(raw: string): string {
  let trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) {
    throw new Error('服务器地址不能为空');
  }
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = `http://${trimmed}`;
  }
  // Validate URL syntax
  const parsed = new URL(trimmed);
  return `${parsed.protocol}//${parsed.host}`;
}

interface HttpRawResponse {
  statusCode: number;
  headers: http.IncomingHttpHeaders;
  body: Buffer;
}

function httpRequestRaw(
  urlStr: string,
  options: {
    method?: string;
    headers?: Record<string, string>;
    body?: string | Buffer;
    timeoutMs?: number;
  } = {}
): Promise<HttpRawResponse> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(urlStr);
    const transport = parsed.protocol === 'https:' ? https : http;
    const headers: Record<string, string> = { ...(options.headers || {}) };
    let payload: Buffer | undefined;
    if (options.body !== undefined) {
      payload = Buffer.isBuffer(options.body) ? options.body : Buffer.from(options.body, 'utf8');
      headers['Content-Length'] = String(payload.length);
    }

    const req = transport.request(
      {
        protocol: parsed.protocol,
        hostname: parsed.hostname,
        port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
        path: `${parsed.pathname}${parsed.search}`,
        method: options.method || 'GET',
        headers,
        timeout: options.timeoutMs ?? 15000,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer | string) => {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        });
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks),
          });
        });
        res.on('error', reject);
      }
    );

    req.on('timeout', () => {
      req.destroy(new Error(`请求超时: ${urlStr}`));
    });
    req.on('error', reject);

    if (payload) {
      req.write(payload);
    }
    req.end();
  });
}

function downloadFile(
  urlStr: string,
  destPath: string,
  headers: Record<string, string> = {},
  timeoutMs = 60000
): Promise<void> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(urlStr);
    const transport = parsed.protocol === 'https:' ? https : http;

    const req = transport.request(
      {
        protocol: parsed.protocol,
        hostname: parsed.hostname,
        port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
        path: `${parsed.pathname}${parsed.search}`,
        method: 'GET',
        headers,
        timeout: timeoutMs,
      },
      (res) => {
        const status = res.statusCode ?? 0;
        if (status < 200 || status >= 300) {
          const errChunks: Buffer[] = [];
          res.on('data', (c: Buffer) => errChunks.push(c));
          res.on('end', () => {
            const msg = Buffer.concat(errChunks).toString('utf8').slice(0, 300);
            reject(new Error(`下载题库包失败 (HTTP ${status}): ${msg || '未知错误'}`));
          });
          return;
        }

        const ws = fs.createWriteStream(destPath);
        res.pipe(ws);
        ws.on('finish', () => {
          ws.close((err) => (err ? reject(err) : resolve()));
        });
        ws.on('error', (err) => {
          ws.close();
          reject(err);
        });
        res.on('error', (err) => {
          ws.close();
          reject(err);
        });
      }
    );

    req.on('timeout', () => {
      req.destroy(new Error(`下载题库包超时: ${urlStr}`));
    });
    req.on('error', reject);
    req.end();
  });
}

function execFileAsync(command: string, args: string[], timeoutMs = 60000): Promise<void> {
  return new Promise((resolve, reject) => {
    execFile(command, args, { timeout: timeoutMs, windowsHide: true }, (err, _stdout, stderr) => {
      if (err) {
        reject(new Error(`${command} failed: ${stderr || err.message}`));
        return;
      }
      resolve();
    });
  });
}

async function extractZip(zipPath: string, destDir: string): Promise<void> {
  await fs.promises.mkdir(destDir, { recursive: true });
  if (process.platform === 'win32') {
    const escapedZip = zipPath.replace(/'/g, "''");
    const escapedDest = destDir.replace(/'/g, "''");
    await execFileAsync('powershell.exe', [
      '-NoProfile',
      '-NonInteractive',
      '-ExecutionPolicy',
      'Bypass',
      '-Command',
      `Expand-Archive -LiteralPath '${escapedZip}' -DestinationPath '${escapedDest}' -Force`,
    ]);
    return;
  }

  try {
    await execFileAsync('unzip', ['-o', '-q', zipPath, '-d', destDir]);
  } catch {
    await execFileAsync('python3', ['-m', 'zipfile', '-e', zipPath, destDir]);
  }
}

async function copyDirOverlay(srcDir: string, destDir: string): Promise<void> {
  await fs.promises.mkdir(destDir, { recursive: true });
  const entries = await fs.promises.readdir(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    // Defense in depth: never overlay editorial directories into student local bank
    if (entry.isDirectory() && entry.name.toLowerCase() === 'editorial') {
      continue;
    }
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      await copyDirOverlay(srcPath, destPath);
    } else if (entry.isFile()) {
      await fs.promises.copyFile(srcPath, destPath);
    }
  }
}

export class CampusClient extends EventEmitter {
  private state: CampusConnectionState = {
    connected: false,
    serverUrl: '',
    serverName: '',
    bankVersion: '',
    studentNo: '',
    studentName: '',
    className: '',
    serverTimeOffsetMs: 0,
  };

  private token = '';
  private ws: WebSocket | null = null;
  private shouldReconnect = false;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private reconnectAttempt = 0;

  getState(): CampusConnectionState {
    return { ...this.state };
  }

  private emitState(): void {
    this.emit('state', this.getState());
  }

  private updateState(patch: Partial<CampusConnectionState>): void {
    this.state = { ...this.state, ...patch };
    this.emitState();
  }

  private authHeaders(extra?: Record<string, string>): Record<string, string> {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...(extra || {}),
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
      headers['X-Student-Token'] = this.token;
    }
    return headers;
  }

  private ensureConnected(): void {
    if (!this.state.serverUrl || !this.token) {
      throw new Error('尚未连接到校园局域网服务端');
    }
  }

  private async requestJson<T>(
    apiPath: string,
    options: {
      method?: string;
      body?: unknown;
      headers?: Record<string, string>;
      timeoutMs?: number;
      baseUrl?: string;
    } = {}
  ): Promise<T> {
    const base = options.baseUrl || this.state.serverUrl;
    if (!base) {
      throw new Error('未配置服务器地址');
    }
    const headers = this.authHeaders(options.headers);
    let bodyStr: string | undefined;
    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json; charset=utf-8';
      bodyStr = JSON.stringify(options.body);
    }

    const res = await httpRequestRaw(`${base}${apiPath}`, {
      method: options.method || 'GET',
      headers,
      body: bodyStr,
      timeoutMs: options.timeoutMs ?? 15000,
    });

    const text = res.body.toString('utf8');
    let parsed: unknown = null;
    if (text.trim().length > 0) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
    }

    if (res.statusCode < 200 || res.statusCode >= 300) {
      const errObj = parsed as { error?: string; message?: string } | null;
      const detail = errObj?.error || errObj?.message || text.slice(0, 200) || `HTTP ${res.statusCode}`;
      const err = new Error(detail) as Error & { statusCode?: number };
      err.statusCode = res.statusCode;
      throw err;
    }

    return parsed as T;
  }

  async discover(timeoutMs = 1500): Promise<DiscoveredCampusServer[]> {
    return new Promise((resolve) => {
      const found = new Map<string, DiscoveredCampusServer>();
      const socket = dgram.createSocket({ type: 'udp4', reuseAddr: true });
      let closed = false;

      const finish = () => {
        if (closed) return;
        closed = true;
        try {
          socket.close();
        } catch {
          // ignore
        }
        resolve(Array.from(found.values()));
      };

      const timer = setTimeout(finish, Math.max(300, timeoutMs));

      socket.on('error', () => {
        clearTimeout(timer);
        finish();
      });

      socket.on('message', (msg, rinfo) => {
        try {
          const text = msg.toString('utf8').trim();
          if (!text.startsWith('{')) return;
          const payload = JSON.parse(text) as Record<string, unknown>;
          const port = typeof payload.port === 'number' && payload.port > 0 ? payload.port : 18600;
          const rawHost =
            typeof payload.host === 'string' &&
            payload.host.trim() &&
            payload.host !== '0.0.0.0'
              ? payload.host.trim()
              : rinfo.address;
          const serverId =
            typeof payload.serverId === 'string' && payload.serverId.trim()
              ? payload.serverId.trim()
              : `${rawHost}:${port}`;
          const url =
            typeof payload.url === 'string' && payload.url.trim()
              ? payload.url.trim().replace(/\/+$/, '')
              : `http://${rawHost}:${port}`;

          found.set(serverId, {
            serverId,
            name:
              typeof payload.name === 'string' && payload.name.trim()
                ? payload.name.trim()
                : 'DSA 校园局域网服务端',
            host: rawHost,
            port,
            url,
            bankVersion:
              typeof payload.bankVersion === 'string' ? payload.bankVersion : 'unknown',
            onlineCount:
              typeof payload.onlineCount === 'number' ? payload.onlineCount : 0,
            activeExamCount:
              typeof payload.activeExamCount === 'number' ? payload.activeExamCount : 0,
            lastSeenAt: new Date().toISOString(),
          });
        } catch {
          // ignore malformed UDP packets
        }
      });

      socket.bind(0, () => {
        try {
          socket.setBroadcast(true);
        } catch {
          // ignore if broadcast unsupported on interface
        }
        const probe = Buffer.from(DISCOVERY_PROBE, 'utf8');
        socket.send(probe, 0, probe.length, DISCOVERY_PORT, '255.255.255.255', () => {
          // also probe loopback for single-machine testing
          socket.send(probe, 0, probe.length, DISCOVERY_PORT, '127.0.0.1', () => undefined);
        });
      });
    });
  }

  async connect(params: CampusConnectParams): Promise<CampusConnectionState> {
    const serverUrl = normalizeServerUrl(params.serverUrl);
    const studentNo = params.studentNo.trim();
    const studentName = params.studentName.trim();
    const className = params.className?.trim() || undefined;

    if (!studentNo || !studentName) {
      throw new Error('学号和姓名不能为空');
    }

    // Close any prior connection cleanly without firing a stale disconnect state
    this.stopWebSocket();

    const t0 = Date.now();
    let resp: {
      token?: string;
      student?: { studentNo?: string; name?: string; className?: string };
      serverName?: string;
      bankVersion?: string;
      serverTime?: string;
    };

    try {
      resp = await this.requestJson('/api/auth/join', {
        method: 'POST',
        baseUrl: serverUrl,
        body: {
          studentNo,
          name: studentName,
          studentName,
          className,
        },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.updateState({
        connected: false,
        serverUrl,
        studentNo,
        studentName,
        className,
        lastError: msg,
      });
      throw err;
    }

    const t1 = Date.now();
    const token = resp?.token || '';
    if (!token) {
      const msg = '服务端未返回有效的身份令牌 (token)';
      this.updateState({ connected: false, lastError: msg });
      throw new Error(msg);
    }

    const rttHalf = Math.round((t1 - t0) / 2);
    let serverTimeOffsetMs = 0;
    if (resp.serverTime) {
      const parsedMs = Date.parse(resp.serverTime);
      if (Number.isFinite(parsedMs)) {
        serverTimeOffsetMs = parsedMs + rttHalf - t1;
      }
    }

    this.token = token;
    this.shouldReconnect = true;
    this.reconnectAttempt = 0;

    this.updateState({
      connected: true,
      serverUrl,
      serverName: resp.serverName || 'DSA 校园局域网服务端',
      bankVersion: resp.bankVersion || '',
      studentNo: resp.student?.studentNo || studentNo,
      studentName: resp.student?.name || studentName,
      className: resp.student?.className ?? className,
      serverTimeOffsetMs,
      lastError: undefined,
    });

    this.openWebSocket();
    return this.getState();
  }

  private stopWebSocket(): void {
    this.shouldReconnect = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      try {
        this.ws.removeAllListeners();
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
  }

  private openWebSocket(): void {
    if (!this.shouldReconnect || !this.state.serverUrl || !this.token) {
      return;
    }

    if (this.ws) {
      try {
        this.ws.removeAllListeners();
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }

    const wsBase = this.state.serverUrl.replace(/^http:/i, 'ws:').replace(/^https:/i, 'wss:');
    const wsUrl = `${wsBase}/ws?token=${encodeURIComponent(this.token)}&role=student`;

    let ws: WebSocket;
    try {
      ws = new WebSocket(wsUrl);
    } catch (err) {
      this.scheduleReconnect(err instanceof Error ? err.message : String(err));
      return;
    }

    this.ws = ws;

    ws.on('open', () => {
      this.reconnectAttempt = 0;
      if (!this.state.connected || this.state.lastError) {
        this.updateState({ connected: true, lastError: undefined });
      }
    });

    ws.on('message', (data: RawData) => {
      try {
        const text =
          typeof data === 'string'
            ? data
            : Buffer.isBuffer(data)
            ? data.toString('utf8')
            : Array.isArray(data)
            ? Buffer.concat(data).toString('utf8')
            : Buffer.from(data).toString('utf8');
        const msg = JSON.parse(text) as CampusWsMessage;
        if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') {
          return;
        }

        if (msg.type === 'welcome') {
          const offset = Number.isFinite(Date.parse(msg.serverTime))
            ? Date.parse(msg.serverTime) - Date.now()
            : this.state.serverTimeOffsetMs;
          this.updateState({
            connected: true,
            serverName: msg.serverName || this.state.serverName,
            bankVersion: msg.bankVersion || this.state.bankVersion,
            serverTimeOffsetMs: offset,
            lastError: undefined,
          });
        } else if (msg.type === 'heartbeat') {
          const parsed = Date.parse(msg.serverTime);
          if (Number.isFinite(parsed)) {
            this.state.serverTimeOffsetMs = parsed - Date.now();
          }
        } else if (msg.type === 'bank:updated' && msg.release?.version) {
          this.updateState({ bankVersion: msg.release.version });
        }

        this.emit('event', msg);
      } catch {
        // ignore invalid ws message
      }
    });

    ws.on('close', () => {
      if (this.ws === ws) {
        this.ws = null;
      }
      if (this.shouldReconnect) {
        this.scheduleReconnect('与服务端实时连接已断开，正在重连...');
      }
    });

    ws.on('error', (err) => {
      if (this.shouldReconnect) {
        this.updateState({ lastError: err.message });
      }
    });
  }

  private scheduleReconnect(reason?: string): void {
    if (!this.shouldReconnect) return;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }
    this.reconnectAttempt++;
    const delayMs = Math.min(10000, 1500 * Math.pow(1.5, Math.min(this.reconnectAttempt - 1, 5)));
    this.updateState({
      connected: false,
      lastError: reason || '正在尝试重新连接服务器...',
    });
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.openWebSocket();
    }, delayMs);
  }

  async disconnect(): Promise<CampusConnectionState> {
    this.stopWebSocket();
    this.token = '';
    this.updateState({
      connected: false,
      lastError: undefined,
    });
    return this.getState();
  }

  async listExams(): Promise<{ exams: CampusExamSummary[]; serverTime: string }> {
    this.ensureConnected();
    const res = await this.requestJson<
      { exams?: CampusExamSummary[]; serverTime?: string } | CampusExamSummary[]
    >('/api/exams');
    if (Array.isArray(res)) {
      return {
        exams: res,
        serverTime: new Date(Date.now() + this.state.serverTimeOffsetMs).toISOString(),
      };
    }
    const serverTime =
      res.serverTime || new Date(Date.now() + this.state.serverTimeOffsetMs).toISOString();
    if (res.serverTime && Number.isFinite(Date.parse(res.serverTime))) {
      this.state.serverTimeOffsetMs = Date.parse(res.serverTime) - Date.now();
    }
    return {
      exams: Array.isArray(res.exams) ? res.exams : [],
      serverTime,
    };
  }

  async listNotices(): Promise<CampusNotice[]> {
    this.ensureConnected();
    const res = await this.requestJson<{ notices?: CampusNotice[] } | CampusNotice[]>(
      '/api/notices'
    );
    if (Array.isArray(res)) return res;
    return Array.isArray(res.notices) ? res.notices : [];
  }

  async getExamPaper(examId: string, passcode?: string): Promise<CampusExamPaper> {
    this.ensureConnected();
    const qs = passcode ? `?passcode=${encodeURIComponent(passcode)}` : '';
    const headers: Record<string, string> = {};
    if (passcode) {
      headers['X-Exam-Passcode'] = passcode;
    }
    return this.requestJson<CampusExamPaper>(
      `/api/exams/${encodeURIComponent(examId)}/paper${qs}`,
      { headers }
    );
  }

  async submitExam(params: CampusSubmitExamParams): Promise<CampusExamSubmission> {
    this.ensureConnected();
    const res = await this.requestJson<
      CampusExamSubmission | { submission: CampusExamSubmission }
    >(`/api/exams/${encodeURIComponent(params.examId)}/submit`, {
      method: 'POST',
      body: {
        problemId: params.problemId,
        language: params.language,
        sourceCode: params.sourceCode,
      },
    });
    if (res && typeof res === 'object' && 'submission' in res && res.submission) {
      return res.submission;
    }
    return res as CampusExamSubmission;
  }

  async getMySubmissions(examId: string): Promise<CampusExamSubmission[]> {
    this.ensureConnected();
    const encoded = encodeURIComponent(examId);
    try {
      const res = await this.requestJson<
        { submissions?: CampusExamSubmission[] } | CampusExamSubmission[]
      >(`/api/exams/${encoded}/my-submissions`);
      if (Array.isArray(res)) return res;
      return Array.isArray(res.submissions) ? res.submissions : [];
    } catch (err) {
      const status = (err as { statusCode?: number }).statusCode;
      if (status === 404) {
        const res = await this.requestJson<
          { submissions?: CampusExamSubmission[] } | CampusExamSubmission[]
        >(`/api/exams/${encoded}/submissions/me`);
        if (Array.isArray(res)) return res;
        return Array.isArray(res.submissions) ? res.submissions : [];
      }
      throw err;
    }
  }

  async getLeaderboard(examId: string): Promise<CampusLeaderboardRow[]> {
    this.ensureConnected();
    const res = await this.requestJson<
      | { rows?: CampusLeaderboardRow[]; leaderboard?: CampusLeaderboardRow[] }
      | CampusLeaderboardRow[]
    >(`/api/exams/${encodeURIComponent(examId)}/leaderboard`);
    if (Array.isArray(res)) return res;
    if (Array.isArray(res.rows)) return res.rows;
    if (Array.isArray(res.leaderboard)) return res.leaderboard;
    return [];
  }

  async syncBankFromCampus(engine: DsaEngine): Promise<SyncDiffReport> {
    this.ensureConnected();
    const tmpBase = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'dsa-campus-bank-'));
    const zipPath = path.join(tmpBase, 'bank.zip');
    const extractDir = path.join(tmpBase, 'extracted');

    try {
      await downloadFile(
        `${this.state.serverUrl}/api/bank/download`,
        zipPath,
        this.authHeaders()
      );
      await extractZip(zipPath, extractDir);

      // Determine whether archive root is `bank/` or directly contains `chapters/` / `manifest.json`
      let sourceBankDir = extractDir;
      const nestedBank = path.join(extractDir, 'bank');
      try {
        if ((await fs.promises.stat(nestedBank)).isDirectory()) {
          sourceBankDir = nestedBank;
        }
      } catch {
        // archive root is directly the bank contents
      }

      await copyDirOverlay(sourceBankDir, engine.bankDir);
      const report = await engine.sync.syncNow();
      if (report.currentVersion) {
        this.updateState({ bankVersion: report.currentVersion });
      }
      return report;
    } finally {
      await fs.promises.rm(tmpBase, { recursive: true, force: true }).catch(() => undefined);
    }
  }
}
