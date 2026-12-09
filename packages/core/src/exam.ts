import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import {
  ExamBlueprint,
  ExamQuestionRef,
  ExamSession,
  ExamSubmissionRecord,
  IExamService,
  IJudgeService,
  IProblemRepository,
  JudgeEvent,
  JudgeSummary,
  LanguageId,
  ProblemDetail,
} from './types';
import { loadConfig } from './config';
import { defaultFilenameForLanguage, detectLanguageFromPath } from './judge';
import { naturalCompare, normalizePosix } from './scanner';

function formatSessionTimestamp(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_` +
    `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  );
}

function sanitizeSegment(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'item';
}

async function pathExists(p: string): Promise<boolean> {
  try {
    await fs.promises.access(p);
    return true;
  } catch {
    return false;
  }
}

async function isDirectory(p: string): Promise<boolean> {
  try {
    return (await fs.promises.stat(p)).isDirectory();
  } catch {
    return false;
  }
}

function isValidLanguageId(val: unknown): val is LanguageId {
  return val === 'cpp' || val === 'c' || val === 'py';
}

function validateBlueprint(raw: unknown, fallbackId: string): ExamBlueprint | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  const id = typeof obj.id === 'string' && obj.id.trim().length > 0 ? obj.id.trim() : fallbackId;
  const title = typeof obj.title === 'string' && obj.title.trim().length > 0 ? obj.title.trim() : id;
  const description = typeof obj.description === 'string' ? obj.description : '';
  const durationMinutes =
    typeof obj.durationMinutes === 'number' && Number.isFinite(obj.durationMinutes) && obj.durationMinutes > 0
      ? obj.durationMinutes
      : 120;

  const allowedLanguages: LanguageId[] = Array.isArray(obj.allowedLanguages)
    ? obj.allowedLanguages.filter(isValidLanguageId)
    : ['cpp', 'c', 'py'];

  if (!Array.isArray(obj.questions)) {
    return null;
  }

  const questions: ExamQuestionRef[] = [];
  for (let i = 0; i < obj.questions.length; i++) {
    const q = obj.questions[i] as Record<string, unknown> | null;
    if (!q || typeof q !== 'object' || typeof q.problemId !== 'string' || !q.problemId.trim()) {
      continue;
    }
    const weight =
      typeof q.weight === 'number' && Number.isFinite(q.weight) && q.weight >= 0 ? q.weight : 100;
    const order =
      typeof q.order === 'number' && Number.isFinite(q.order) ? q.order : i + 1;
    const ref: ExamQuestionRef = {
      problemId: normalizePosix(q.problemId.trim()),
      weight,
      order,
    };
    if (typeof q.alias === 'string' && q.alias.trim().length > 0) {
      ref.alias = q.alias.trim();
    }
    questions.push(ref);
  }

  questions.sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return naturalCompare(a.problemId, b.problemId);
  });

  return {
    id,
    title,
    description,
    durationMinutes,
    allowedLanguages: allowedLanguages.length > 0 ? allowedLanguages : ['cpp'],
    questions,
  };
}

function buildProblemTagHeader(problemId: string, lang: LanguageId): string {
  const prefix = lang === 'py' ? '#' : '//';
  return `${prefix} @ds-problem: ${problemId}\n`;
}

function hasProblemTag(content: string): boolean {
  const headLines = content.split(/\r?\n/).slice(0, 10);
  return headLines.some((line) => /^\s*(?:\/\/|#|--|\/\*)\s*@ds-problem:\s*\S+/.test(line));
}

export class ExamService implements IExamService {
  private readonly examsBankDir: string;
  private readonly examSessionsDir: string;
  private readonly examWorkspacesDir: string;

  constructor(
    private readonly rootDir: string,
    private readonly repo: IProblemRepository,
    private readonly judge: IJudgeService
  ) {
    this.examsBankDir = path.join(rootDir, 'bank', 'exams');
    this.examSessionsDir = path.join(rootDir, '.ds-judge', 'exams');
    this.examWorkspacesDir = path.join(rootDir, 'workspace', '_exams');
  }

  async listExams(): Promise<ExamBlueprint[]> {
    if (!(await isDirectory(this.examsBankDir))) {
      return [];
    }

    const entries = await fs.promises.readdir(this.examsBankDir, { withFileTypes: true });
    const exams: ExamBlueprint[] = [];

    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.toLowerCase().endsWith('.json')) {
        continue;
      }
      const filePath = path.join(this.examsBankDir, entry.name);
      try {
        const content = await fs.promises.readFile(filePath, 'utf8');
        const parsed = JSON.parse(content) as unknown;
        const fallbackId = entry.name.slice(0, -5);
        const blueprint = validateBlueprint(parsed, fallbackId);
        if (blueprint) {
          exams.push(blueprint);
        }
      } catch {
        // Ignore malformed exam blueprint files
      }
    }

    exams.sort((a, b) => naturalCompare(a.id, b.id));
    return exams;
  }

  async getActiveSession(): Promise<ExamSession | null> {
    if (!(await isDirectory(this.examSessionsDir))) {
      return null;
    }

    const entries = await fs.promises.readdir(this.examSessionsDir, { withFileTypes: true });
    const runningSessions: ExamSession[] = [];

    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
      const sessionPath = path.join(this.examSessionsDir, entry.name);
      const session = await this.readSessionFile(sessionPath);
      if (!session) continue;

      if (session.status === 'running') {
        const checked = await this.enforceExpirationIfNeeded(session);
        if (checked.status === 'running') {
          runningSessions.push(checked);
        }
      }
    }

    if (runningSessions.length === 0) {
      return null;
    }

    runningSessions.sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));
    return runningSessions[0];
  }

  async startExam(examId: string): Promise<ExamSession> {
    const active = await this.getActiveSession();
    if (active) {
      throw new Error(
        `已有正在进行的模拟考试「${active.title}」(sessionId=${active.sessionId})，请先交卷结束当前考试后再开启新场次。`
      );
    }

    const exams = await this.listExams();
    const blueprint = exams.find((e) => e.id === examId);
    if (!blueprint) {
      throw new Error(`未找到模拟考试蓝图: ${examId}（请检查 bank/exams/ 目录）`);
    }

    const config = await loadConfig(this.rootDir);
    const now = new Date();
    const endsAt = new Date(now.getTime() + blueprint.durationMinutes * 60 * 1000);
    const rand = crypto.randomBytes(2).toString('hex');
    const sessionId = `${formatSessionTimestamp(now)}_${rand}`;
    const safeExamId = sanitizeSegment(blueprint.id);
    const workspaceDir = path.join(this.examWorkspacesDir, `${safeExamId}_${sessionId}`);

    await fs.promises.mkdir(workspaceDir, { recursive: true });

    const guideLines: string[] = [
      `# ${blueprint.title}`,
      '',
      blueprint.description ? `${blueprint.description}\n` : '',
      `- **考试 ID**: \`${blueprint.id}\``,
      `- **场次 ID**: \`${sessionId}\``,
      `- **限时**: ${blueprint.durationMinutes} 分钟`,
      `- **开始时间**: ${now.toISOString()}`,
      `- **截止时间**: ${endsAt.toISOString()}`,
      `- **允许语言**: ${blueprint.allowedLanguages.join(', ')}`,
      '',
      '> 本目录为独立隔离的模拟考场工作区，在此编写的代码不会覆盖常规章节刷题目录 (`workspace/<chapter>/...`)。',
      '',
      '## 题目清单',
      '',
      '| 序号 | 题号 / 别名 | 题目 ID | 分值 | 本地代码文件 |',
      '| :---: | :--- | :--- | :---: | :--- |',
    ];

    for (let i = 0; i < blueprint.questions.length; i++) {
      const q = blueprint.questions[i];
      let detail: ProblemDetail;
      try {
        detail = await this.repo.getProblemDetail(q.problemId);
      } catch (err) {
        await fs.promises.rm(workspaceDir, { recursive: true, force: true }).catch(() => undefined);
        throw new Error(
          `考试蓝图「${blueprint.id}」引用的题目不存在: ${q.problemId} (${err instanceof Error ? err.message : String(err)})`
        );
      }

      const allowedOverlap = detail.languages.filter((l) => blueprint.allowedLanguages.includes(l));
      const chosenLang: LanguageId = allowedOverlap.includes(config.defaultLanguage)
        ? config.defaultLanguage
        : allowedOverlap[0] ??
          (detail.languages.includes(config.defaultLanguage)
            ? config.defaultLanguage
            : detail.languages[0] ?? 'cpp');

      const entryCfg = detail.meta.entry_files[chosenLang];
      const targetFilename = entryCfg?.target_filename || defaultFilenameForLanguage(chosenLang);
      const qPrefix = `Q${String(q.order).padStart(2, '0')}_${sanitizeSegment(q.alias || detail.code || detail.folderName)}`;
      const qDir = path.join(workspaceDir, qPrefix);
      await fs.promises.mkdir(qDir, { recursive: true });

      const destFile = path.join(qDir, targetFilename);
      let templateContent = '';
      if (entryCfg?.template) {
        const templatePath = path.join(detail.bankDir, entryCfg.template);
        if (await pathExists(templatePath)) {
          templateContent = await fs.promises.readFile(templatePath, 'utf8');
        }
      }

      const header = hasProblemTag(templateContent)
        ? ''
        : buildProblemTagHeader(detail.id, chosenLang);
      await fs.promises.writeFile(destFile, `${header}${templateContent}`, 'utf8');

      // Copy problem README into question folder for standalone exam window reading
      if (detail.readmeContent) {
        await fs.promises.writeFile(path.join(qDir, 'README.md'), detail.readmeContent, 'utf8');
      }

      const displayAlias = q.alias ? `${detail.code} (${q.alias})` : `${detail.code} ${detail.title}`;
      guideLines.push(
        `| ${q.order} | ${displayAlias} | \`${detail.id}\` | ${q.weight} | \`${qPrefix}/${targetFilename}\` |`
      );
    }

    await fs.promises.writeFile(
      path.join(workspaceDir, 'EXAM_GUIDE.md'),
      guideLines.join('\n') + '\n',
      'utf8'
    );

    const maxTotalScore = blueprint.questions.reduce((sum, q) => sum + q.weight, 0);

    const session: ExamSession = {
      sessionId,
      examId: blueprint.id,
      title: blueprint.title,
      status: 'running',
      startedAt: now.toISOString(),
      endsAt: endsAt.toISOString(),
      workspaceDir,
      submissions: {},
      totalScore: 0,
      maxTotalScore,
    };

    await this.saveSessionAtomic(session);
    return session;
  }

  async submitExamQuestion(
    sessionId: string,
    problemId: string,
    sourceFilePath: string,
    onEvent?: (e: JudgeEvent) => void
  ): Promise<JudgeSummary> {
    const rawSession = await this.loadSessionById(sessionId);
    if (!rawSession) {
      throw new Error(`未找到考试会话: ${sessionId}`);
    }

    const session = await this.enforceExpirationIfNeeded(rawSession);
    if (session.status === 'expired') {
      throw new Error(`模拟考试「${session.title}」已超时截止 (${session.endsAt})，无法继续提交。`);
    }
    if (session.status !== 'running') {
      throw new Error(`模拟考试「${session.title}」已结束 (status=${session.status})，无法继续提交。`);
    }

    const detail = await this.repo.getProblemDetail(problemId);
    const blueprint = await this.findBlueprint(session.examId);
    let questionWeight = 100;

    if (blueprint) {
      const qRef = blueprint.questions.find(
        (q) =>
          q.problemId === detail.id ||
          q.problemId === problemId ||
          q.problemId.toLowerCase() === detail.code.toLowerCase()
      );
      if (!qRef) {
        throw new Error(`题目 ${detail.id} 不在模拟考试「${blueprint.title}」的题目清单中。`);
      }
      questionWeight = qRef.weight;

      const config = await loadConfig(this.rootDir);
      const lang = detectLanguageFromPath(sourceFilePath, config.defaultLanguage);
      if (blueprint.allowedLanguages.length > 0 && !blueprint.allowedLanguages.includes(lang)) {
        throw new Error(
          `当前考试仅允许使用语言 [${blueprint.allowedLanguages.join(', ')}]，不支持 ${lang}。`
        );
      }
    }

    const summary = await this.judge.judge(
      {
        problemId: detail.id,
        sourceFilePath: path.resolve(sourceFilePath),
        mode: 'all',
        recordProgress: false,
      },
      onEvent
    );

    const weightedScore =
      summary.maxScore > 0
        ? Math.round((summary.score / summary.maxScore) * questionWeight * 100) / 100
        : summary.verdict === 'AC'
          ? questionWeight
          : 0;

    const timeElapsedSec = Math.max(
      0,
      Math.round((Date.now() - Date.parse(session.startedAt)) / 1000)
    );

    const nextRecord: ExamSubmissionRecord = {
      problemId: detail.id,
      verdict: summary.verdict,
      score: weightedScore,
      maxScore: questionWeight,
      submittedAt: summary.timestamp,
      timeElapsedSec,
    };

    const prevRecord = session.submissions[detail.id];
    if (!prevRecord || nextRecord.score >= prevRecord.score) {
      session.submissions[detail.id] = nextRecord;
    }

    this.recomputeTotals(session, blueprint);
    await this.saveSessionAtomic(session);

    return summary;
  }

  async finishExam(sessionId: string): Promise<ExamSession> {
    const session = await this.loadSessionById(sessionId);
    if (!session) {
      throw new Error(`未找到考试会话: ${sessionId}`);
    }

    const blueprint = await this.findBlueprint(session.examId);

    if (session.status === 'running') {
      const nowMs = Date.now();
      const endsAtMs = Date.parse(session.endsAt);
      session.status = Number.isFinite(endsAtMs) && nowMs > endsAtMs ? 'expired' : 'submitted';
      session.finishedAt = new Date(nowMs).toISOString();
    }

    this.recomputeTotals(session, blueprint);
    await this.saveSessionAtomic(session);
    return session;
  }

  private recomputeTotals(session: ExamSession, blueprint: ExamBlueprint | null): void {
    const totalScore = Object.values(session.submissions).reduce((sum, r) => sum + r.score, 0);
    session.totalScore = Math.round(totalScore * 100) / 100;

    if (blueprint) {
      session.maxTotalScore = blueprint.questions.reduce((sum, q) => sum + q.weight, 0);
    } else if (typeof session.maxTotalScore !== 'number') {
      session.maxTotalScore = Object.values(session.submissions).reduce((sum, r) => sum + r.maxScore, 0);
    }
  }

  private async findBlueprint(examId: string): Promise<ExamBlueprint | null> {
    const exams = await this.listExams();
    return exams.find((e) => e.id === examId) ?? null;
  }

  private getSessionPath(sessionId: string): string {
    return path.join(this.examSessionsDir, `${sanitizeSegment(sessionId)}.json`);
  }

  private async readSessionFile(filePath: string): Promise<ExamSession | null> {
    try {
      const content = await fs.promises.readFile(filePath, 'utf8');
      const parsed = JSON.parse(content) as Partial<ExamSession>;
      if (
        parsed &&
        typeof parsed.sessionId === 'string' &&
        typeof parsed.examId === 'string' &&
        typeof parsed.status === 'string'
      ) {
        return {
          sessionId: parsed.sessionId,
          examId: parsed.examId,
          title: parsed.title || parsed.examId,
          status:
            parsed.status === 'submitted' || parsed.status === 'expired' ? parsed.status : 'running',
          startedAt: parsed.startedAt || new Date(0).toISOString(),
          endsAt: parsed.endsAt || new Date(0).toISOString(),
          finishedAt: parsed.finishedAt,
          workspaceDir: parsed.workspaceDir || '',
          submissions: parsed.submissions ?? {},
          totalScore: parsed.totalScore,
          maxTotalScore: parsed.maxTotalScore,
        };
      }
    } catch {
      // ignore invalid session file
    }
    return null;
  }

  private async loadSessionById(sessionId: string): Promise<ExamSession | null> {
    const direct = await this.readSessionFile(this.getSessionPath(sessionId));
    if (direct) return direct;

    // Fallback: scan directory in case filename differs
    if (!(await isDirectory(this.examSessionsDir))) {
      return null;
    }
    const entries = await fs.promises.readdir(this.examSessionsDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
      const candidate = await this.readSessionFile(path.join(this.examSessionsDir, entry.name));
      if (candidate && candidate.sessionId === sessionId) {
        return candidate;
      }
    }
    return null;
  }

  private async enforceExpirationIfNeeded(session: ExamSession): Promise<ExamSession> {
    if (session.status !== 'running') {
      return session;
    }
    const endsAtMs = Date.parse(session.endsAt);
    if (Number.isFinite(endsAtMs) && Date.now() > endsAtMs) {
      session.status = 'expired';
      session.finishedAt = session.endsAt;
      const blueprint = await this.findBlueprint(session.examId);
      this.recomputeTotals(session, blueprint);
      await this.saveSessionAtomic(session);
    }
    return session;
  }

  private async saveSessionAtomic(session: ExamSession): Promise<void> {
    await fs.promises.mkdir(this.examSessionsDir, { recursive: true });
    const targetPath = this.getSessionPath(session.sessionId);
    const tmpPath = `${targetPath}.tmp.${process.pid}.${Date.now()}`;
    const serialized = JSON.stringify(session, null, 2) + '\n';
    await fs.promises.writeFile(tmpPath, serialized, 'utf8');
    try {
      await fs.promises.rename(tmpPath, targetPath);
    } catch {
      await fs.promises.writeFile(targetPath, serialized, 'utf8');
      await fs.promises.rm(tmpPath, { force: true }).catch(() => undefined);
    }
  }
}
