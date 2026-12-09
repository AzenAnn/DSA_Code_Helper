import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import {
  CampusBankRelease,
  CampusExamDetail,
  CampusExamQuestionConfig,
  CampusExamStatus,
  CampusExamSubmission,
  CampusExamSummary,
  CampusLeaderboardQuestionCell,
  CampusLeaderboardRow,
  CampusNotice,
  CampusStudent,
  LanguageId,
} from '@dsa/core';

export interface StoredStudent extends CampusStudent {
  token: string;
}

export interface StoredExam extends CampusExamDetail {
  passcode?: string;
  manuallyEnded?: boolean;
  joinedStudentIds?: string[];
}

export interface StoredBankRelease extends CampusBankRelease {
  zipFilename: string;
}

interface CampusDbSchema {
  version: number;
  serverId: string;
  adminSecret: string;
  students: StoredStudent[];
  exams: StoredExam[];
  submissions: CampusExamSubmission[];
  notices: CampusNotice[];
  bankReleases: StoredBankRelease[];
}

const MAX_NOTICES = 100;

export function computeExamStatus(exam: StoredExam, nowMs: number = Date.now()): CampusExamStatus {
  if (exam.manuallyEnded) {
    return 'ended';
  }
  const startMs = Date.parse(exam.startAt);
  const endMs = Date.parse(exam.endAt);
  if (Number.isFinite(endMs) && nowMs >= endMs) {
    return 'ended';
  }
  if (Number.isFinite(startMs) && nowMs >= startMs) {
    return 'running';
  }
  return 'scheduled';
}

export function toPublicExamSummary(exam: StoredExam, nowMs: number = Date.now()): CampusExamSummary {
  const status = computeExamStatus(exam, nowMs);
  return {
    id: exam.id,
    title: exam.title,
    description: exam.description,
    status,
    startAt: exam.startAt,
    endAt: exam.endAt,
    durationMinutes: exam.durationMinutes,
    mode: 'ioi',
    hasPasscode: Boolean(exam.passcode && exam.passcode.length > 0),
    showLeaderboard: exam.showLeaderboard,
    allowedLanguages: [...exam.allowedLanguages],
    questionCount: exam.questions.length,
    totalPoints: exam.questions.reduce((sum, q) => sum + q.weight, 0),
    createdAt: exam.createdAt,
  };
}

export function toPublicExamDetail(exam: StoredExam, nowMs: number = Date.now()): CampusExamDetail {
  const summary = toPublicExamSummary(exam, nowMs);
  const sortedQuestions = [...exam.questions].sort((a, b) => a.order - b.order);
  return {
    ...summary,
    questions: sortedQuestions.map((q) => ({ ...q })),
  };
}

export function toPublicStudent(student: StoredStudent, online?: boolean): CampusStudent {
  return {
    id: student.id,
    studentNo: student.studentNo,
    name: student.name,
    className: student.className,
    joinedAt: student.joinedAt,
    lastSeenAt: student.lastSeenAt,
    online,
  };
}

export function toPublicBankRelease(release: StoredBankRelease): CampusBankRelease {
  return {
    version: release.version,
    changelog: release.changelog,
    publishedAt: release.publishedAt,
    problemCount: release.problemCount,
    chapterCount: release.chapterCount,
    zipSizeBytes: release.zipSizeBytes,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export class CampusDb {
  private readonly dbPath: string;
  private serverId: string;
  private adminSecret: string;
  private studentsByNo = new Map<string, StoredStudent>();
  private studentsById = new Map<string, StoredStudent>();
  private studentNoByToken = new Map<string, string>();
  private exams = new Map<string, StoredExam>();
  private submissions: CampusExamSubmission[] = [];
  private submissionsById = new Map<string, CampusExamSubmission>();
  private notices: CampusNotice[] = [];
  private bankReleases: StoredBankRelease[] = [];

  private dirty = false;
  private flushTimer: NodeJS.Timeout | null = null;
  private saveChain: Promise<void> = Promise.resolve();

  constructor(private readonly dataDir: string) {
    this.dbPath = path.join(dataDir, 'campus_hub_db.json');
    this.serverId = `srv_${crypto.randomBytes(6).toString('hex')}`;
    this.adminSecret = crypto.randomBytes(16).toString('hex');
  }

  async load(): Promise<void> {
    await fs.promises.mkdir(this.dataDir, { recursive: true });
    let raw: string;
    try {
      raw = await fs.promises.readFile(this.dbPath, 'utf8');
    } catch {
      await this.flushNow();
      return;
    }

    try {
      const parsed = JSON.parse(raw) as Partial<CampusDbSchema>;
      if (typeof parsed.serverId === 'string' && parsed.serverId.trim()) {
        this.serverId = parsed.serverId.trim();
      }
      if (typeof parsed.adminSecret === 'string' && parsed.adminSecret.trim()) {
        this.adminSecret = parsed.adminSecret.trim();
      }

      this.studentsByNo.clear();
      this.studentsById.clear();
      this.studentNoByToken.clear();
      if (Array.isArray(parsed.students)) {
        for (const s of parsed.students) {
          if (!s || typeof s.studentNo !== 'string' || typeof s.token !== 'string') continue;
          const stored: StoredStudent = {
            id: typeof s.id === 'string' && s.id ? s.id : `stu_${crypto.randomBytes(6).toString('hex')}`,
            studentNo: s.studentNo,
            name: typeof s.name === 'string' ? s.name : s.studentNo,
            className: typeof s.className === 'string' && s.className ? s.className : undefined,
            joinedAt: typeof s.joinedAt === 'string' ? s.joinedAt : new Date().toISOString(),
            lastSeenAt: typeof s.lastSeenAt === 'string' ? s.lastSeenAt : new Date().toISOString(),
            token: s.token,
          };
          this.studentsByNo.set(stored.studentNo, stored);
          this.studentsById.set(stored.id, stored);
          this.studentNoByToken.set(stored.token, stored.studentNo);
        }
      }

      this.exams.clear();
      if (Array.isArray(parsed.exams)) {
        for (const e of parsed.exams) {
          if (!e || typeof e.id !== 'string') continue;
          const stored: StoredExam = {
            ...e,
            mode: 'ioi',
            questions: Array.isArray(e.questions) ? e.questions : [],
            allowedLanguages: Array.isArray(e.allowedLanguages) && e.allowedLanguages.length > 0
              ? e.allowedLanguages
              : ['cpp', 'c', 'py'],
            joinedStudentIds: Array.isArray(e.joinedStudentIds) ? e.joinedStudentIds : [],
          };
          this.exams.set(stored.id, stored);
        }
      }

      this.submissions = [];
      this.submissionsById.clear();
      if (Array.isArray(parsed.submissions)) {
        for (const sub of parsed.submissions) {
          if (!sub || typeof sub.id !== 'string') continue;
          // Any submission interrupted mid-judge before crash should not hang forever
          const recovered: CampusExamSubmission =
            sub.status === 'finished'
              ? sub
              : {
                  ...sub,
                  status: 'finished',
                  verdict: sub.verdict ?? 'SE',
                  compileOutput: sub.compileOutput || '服务器重启导致评测中断，请重新提交',
                  finishedAt: sub.finishedAt || new Date().toISOString(),
                };
          this.submissions.push(recovered);
          this.submissionsById.set(recovered.id, recovered);
        }
      }

      this.notices = Array.isArray(parsed.notices) ? parsed.notices.slice(0, MAX_NOTICES) : [];
      this.bankReleases = Array.isArray(parsed.bankReleases) ? parsed.bankReleases : [];
    } catch {
      // Malformed JSON -> preserve backup and start fresh
      const backupPath = `${this.dbPath}.corrupt.${Date.now()}`;
      await fs.promises.copyFile(this.dbPath, backupPath).catch(() => undefined);
      await this.flushNow();
    }
  }

  getServerId(): string {
    return this.serverId;
  }

  getAdminSecret(): string {
    return this.adminSecret;
  }

  setAdminSecret(secret: string): void {
    const trimmed = secret.trim();
    if (trimmed && trimmed !== this.adminSecret) {
      this.adminSecret = trimmed;
      this.scheduleSave();
    }
  }

  // ---- Students ----

  upsertStudent(input: { studentNo: string; name: string; className?: string }): {
    student: CampusStudent;
    token: string;
  } {
    const studentNo = input.studentNo.trim();
    const name = input.name.trim();
    const className = input.className?.trim() || undefined;
    const now = new Date().toISOString();

    const existing = this.studentsByNo.get(studentNo);
    if (existing) {
      existing.name = name;
      if (className !== undefined) {
        existing.className = className;
      }
      existing.lastSeenAt = now;
      this.scheduleSave();
      return { student: toPublicStudent(existing), token: existing.token };
    }

    const stored: StoredStudent = {
      id: `stu_${crypto.randomBytes(6).toString('hex')}`,
      studentNo,
      name,
      className,
      joinedAt: now,
      lastSeenAt: now,
      token: crypto.randomBytes(24).toString('hex'),
    };
    this.studentsByNo.set(studentNo, stored);
    this.studentsById.set(stored.id, stored);
    this.studentNoByToken.set(stored.token, studentNo);
    this.scheduleSave(true);
    return { student: toPublicStudent(stored), token: stored.token };
  }

  getStudentByToken(token: string): StoredStudent | null {
    const studentNo = this.studentNoByToken.get(token);
    if (!studentNo) return null;
    return this.studentsByNo.get(studentNo) ?? null;
  }

  getStudentById(studentId: string): StoredStudent | null {
    return this.studentsById.get(studentId) ?? null;
  }

  touchStudent(studentId: string): void {
    const student = this.studentsById.get(studentId);
    if (student) {
      student.lastSeenAt = new Date().toISOString();
      this.scheduleSave();
    }
  }

  listStudents(onlineIds?: Set<string>): CampusStudent[] {
    const list = Array.from(this.studentsByNo.values()).map((s) =>
      toPublicStudent(s, onlineIds ? onlineIds.has(s.id) : false)
    );
    list.sort((a, b) => a.studentNo.localeCompare(b.studentNo));
    return list;
  }

  getStudentCount(): number {
    return this.studentsByNo.size;
  }

  // ---- Exams ----

  createExam(params: {
    title: string;
    description: string;
    startAt: string;
    endAt: string;
    durationMinutes: number;
    passcode?: string;
    showLeaderboard: boolean;
    allowedLanguages: LanguageId[];
    questions: CampusExamQuestionConfig[];
  }): StoredExam {
    const now = new Date().toISOString();
    const id = `exam_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const sortedQuestions = [...params.questions].sort((a, b) => a.order - b.order);
    const passcode = params.passcode?.trim() || undefined;

    const stored: StoredExam = {
      id,
      title: params.title.trim(),
      description: params.description.trim(),
      status: 'scheduled',
      startAt: params.startAt,
      endAt: params.endAt,
      durationMinutes: params.durationMinutes,
      mode: 'ioi',
      hasPasscode: Boolean(passcode),
      passcode,
      showLeaderboard: params.showLeaderboard,
      allowedLanguages: params.allowedLanguages,
      questionCount: sortedQuestions.length,
      totalPoints: sortedQuestions.reduce((sum, q) => sum + q.weight, 0),
      createdAt: now,
      questions: sortedQuestions,
      manuallyEnded: false,
      joinedStudentIds: [],
    };
    stored.status = computeExamStatus(stored);

    this.exams.set(stored.id, stored);
    this.scheduleSave(true);
    return stored;
  }

  getStoredExam(examId: string): StoredExam | null {
    return this.exams.get(examId) ?? null;
  }

  listStoredExams(): StoredExam[] {
    return Array.from(this.exams.values());
  }

  listExams(): CampusExamDetail[] {
    const nowMs = Date.now();
    const list = Array.from(this.exams.values()).map((e) => toPublicExamDetail(e, nowMs));
    list.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    return list;
  }

  saveExam(exam: StoredExam): void {
    exam.questionCount = exam.questions.length;
    exam.totalPoints = exam.questions.reduce((sum, q) => sum + q.weight, 0);
    exam.hasPasscode = Boolean(exam.passcode && exam.passcode.length > 0);
    exam.status = computeExamStatus(exam);
    this.exams.set(exam.id, exam);
    this.scheduleSave(true);
  }

  deleteExam(examId: string): boolean {
    const deleted = this.exams.delete(examId);
    if (deleted) {
      this.scheduleSave(true);
    }
    return deleted;
  }

  recordExamParticipant(examId: string, studentId: string): void {
    const exam = this.exams.get(examId);
    if (!exam) return;
    if (!exam.joinedStudentIds) {
      exam.joinedStudentIds = [];
    }
    if (!exam.joinedStudentIds.includes(studentId)) {
      exam.joinedStudentIds.push(studentId);
      this.scheduleSave();
    }
  }

  // ---- Submissions ----

  addSubmission(submission: CampusExamSubmission): void {
    this.submissions.push(submission);
    this.submissionsById.set(submission.id, submission);
    this.scheduleSave();
  }

  updateSubmission(submission: CampusExamSubmission): void {
    const existing = this.submissionsById.get(submission.id);
    if (existing) {
      Object.assign(existing, submission);
    } else {
      this.submissions.push(submission);
      this.submissionsById.set(submission.id, submission);
    }
    this.scheduleSave(submission.status === 'finished');
  }

  getSubmission(submissionId: string): CampusExamSubmission | null {
    return this.submissionsById.get(submissionId) ?? null;
  }

  listExamSubmissions(examId: string): CampusExamSubmission[] {
    return this.submissions
      .filter((s) => s.examId === examId)
      .sort((a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt));
  }

  listStudentExamSubmissions(
    examId: string,
    studentId: string,
    problemId?: string
  ): CampusExamSubmission[] {
    return this.submissions
      .filter(
        (s) =>
          s.examId === examId &&
          s.studentId === studentId &&
          (!problemId || s.problemId === problemId)
      )
      .sort((a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt));
  }

  // ---- Leaderboard & CSV ----

  computeLeaderboard(examId: string): CampusLeaderboardRow[] {
    const exam = this.exams.get(examId);
    if (!exam) {
      return [];
    }

    const sortedQuestions = [...exam.questions].sort((a, b) => a.order - b.order);
    const questionWeightMap = new Map<string, number>();
    let maxTotalScore = 0;
    for (const q of sortedQuestions) {
      questionWeightMap.set(q.problemId, q.weight);
      maxTotalScore += q.weight;
    }

    const examSubs = this.submissions
      .filter((s) => s.examId === examId)
      .sort((a, b) => Date.parse(a.submittedAt) - Date.parse(b.submittedAt));

    interface StudentAccum {
      studentId: string;
      studentNo: string;
      studentName: string;
      lastSubmitAt?: string;
      questions: Record<string, CampusLeaderboardQuestionCell>;
    }

    const rowsMap = new Map<string, StudentAccum>();

    const ensureStudentRow = (studentId: string, fallbackNo?: string, fallbackName?: string): StudentAccum => {
      let row = rowsMap.get(studentId);
      if (row) return row;

      const stu = this.studentsById.get(studentId);
      const questions: Record<string, CampusLeaderboardQuestionCell> = {};
      for (const q of sortedQuestions) {
        questions[q.problemId] = {
          problemId: q.problemId,
          bestScore: 0,
          maxScore: q.weight,
          attempts: 0,
        };
      }

      row = {
        studentId,
        studentNo: stu?.studentNo ?? fallbackNo ?? studentId,
        studentName: stu?.name ?? fallbackName ?? studentId,
        questions,
      };
      rowsMap.set(studentId, row);
      return row;
    };

    for (const studentId of exam.joinedStudentIds ?? []) {
      ensureStudentRow(studentId);
    }

    for (const sub of examSubs) {
      const row = ensureStudentRow(sub.studentId, sub.studentNo, sub.studentName);
      const cell = row.questions[sub.problemId];
      if (!cell) continue;

      cell.attempts += 1;
      if (!row.lastSubmitAt || Date.parse(sub.submittedAt) >= Date.parse(row.lastSubmitAt)) {
        row.lastSubmitAt = sub.submittedAt;
      }

      if (sub.status === 'finished' || sub.verdict !== undefined) {
        const weight = questionWeightMap.get(sub.problemId) ?? cell.maxScore;
        const scaledScore =
          sub.maxScore > 0
            ? Math.round((sub.score / sub.maxScore) * weight)
            : sub.verdict === 'AC'
              ? weight
              : 0;

        if (sub.verdict === 'AC') {
          if (cell.verdict !== 'AC') {
            cell.verdict = 'AC';
            cell.acceptedAt = sub.finishedAt || sub.submittedAt;
          }
          if (scaledScore > cell.bestScore) {
            cell.bestScore = scaledScore;
          }
        } else {
          if (scaledScore > cell.bestScore) {
            cell.bestScore = scaledScore;
            if (cell.verdict !== 'AC') {
              cell.verdict = sub.verdict;
            }
          } else if (cell.verdict === undefined && sub.verdict !== undefined) {
            cell.verdict = sub.verdict;
          }
        }
      }
    }

    const rows: CampusLeaderboardRow[] = Array.from(rowsMap.values()).map((acc) => {
      const cells = Object.values(acc.questions);
      const totalScore = cells.reduce((sum, c) => sum + c.bestScore, 0);
      const solvedCount = cells.filter((c) => c.verdict === 'AC').length;
      return {
        rank: 0,
        studentId: acc.studentId,
        studentNo: acc.studentNo,
        studentName: acc.studentName,
        totalScore,
        maxTotalScore,
        solvedCount,
        totalQuestions: sortedQuestions.length,
        lastSubmitAt: acc.lastSubmitAt,
        questions: acc.questions,
      };
    });

    rows.sort((a, b) => {
      if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
      if (b.solvedCount !== a.solvedCount) return b.solvedCount - a.solvedCount;
      const timeA = a.lastSubmitAt ? Date.parse(a.lastSubmitAt) : Number.POSITIVE_INFINITY;
      const timeB = b.lastSubmitAt ? Date.parse(b.lastSubmitAt) : Number.POSITIVE_INFINITY;
      if (timeA !== timeB) return timeA - timeB;
      return a.studentNo.localeCompare(b.studentNo);
    });

    for (let i = 0; i < rows.length; i++) {
      rows[i].rank = i + 1;
    }

    return rows;
  }

  exportExamCsv(examId: string): { csv: string; rowCount: number } {
    const exam = this.exams.get(examId);
    if (!exam) {
      throw new Error(`未找到考试: ${examId}`);
    }

    const sortedQuestions = [...exam.questions].sort((a, b) => a.order - b.order);
    const rows = this.computeLeaderboard(examId);

    const header = [
      '排名',
      '学号',
      '姓名',
      '总分',
      '满分',
      '通过题数',
      ...sortedQuestions.map((q) => `${q.code} ${q.title} (${q.weight}分)`),
      '最后提交时间',
    ];

    const lines: string[] = [header.map(escapeCsvCell).join(',')];

    for (const row of rows) {
      const cells: Array<string | number> = [
        row.rank,
        row.studentNo,
        row.studentName,
        row.totalScore,
        row.maxTotalScore,
        row.solvedCount,
        ...sortedQuestions.map((q) => row.questions[q.problemId]?.bestScore ?? 0),
        row.lastSubmitAt ?? '',
      ];
      lines.push(cells.map(escapeCsvCell).join(','));
    }

    return {
      csv: '\uFEFF' + lines.join('\r\n') + '\r\n',
      rowCount: rows.length,
    };
  }

  // ---- Notices ----

  addNotice(input: {
    type: CampusNotice['type'];
    title: string;
    message: string;
    examId?: string;
  }): CampusNotice {
    const notice: CampusNotice = {
      id: `ntc_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      type: input.type,
      title: input.title,
      message: input.message,
      examId: input.examId,
      createdAt: new Date().toISOString(),
    };
    this.notices = [notice, ...this.notices].slice(0, MAX_NOTICES);
    this.scheduleSave();
    return notice;
  }

  listNotices(limit = 50): CampusNotice[] {
    return this.notices.slice(0, Math.max(0, limit));
  }

  // ---- Bank Releases ----

  addBankRelease(release: CampusBankRelease, zipFilename: string): StoredBankRelease {
    const stored: StoredBankRelease = {
      ...release,
      zipFilename,
    };
    // Deduplicate same version by placing newest first
    this.bankReleases = [
      stored,
      ...this.bankReleases.filter((r) => r.version !== stored.version),
    ];
    this.scheduleSave(true);
    return stored;
  }

  getLatestBankRelease(): StoredBankRelease | null {
    return this.bankReleases[0] ?? null;
  }

  listBankReleases(): CampusBankRelease[] {
    return this.bankReleases.map(toPublicBankRelease);
  }

  // ---- Atomic Persistence ----

  private scheduleSave(immediate = false): void {
    this.dirty = true;
    if (immediate) {
      if (this.flushTimer) {
        clearTimeout(this.flushTimer);
        this.flushTimer = null;
      }
      void this.flushNow();
      return;
    }
    if (!this.flushTimer) {
      this.flushTimer = setTimeout(() => {
        this.flushTimer = null;
        void this.flushNow();
      }, 150);
    }
  }

  async flush(): Promise<void> {
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }
    if (this.dirty) {
      await this.flushNow();
    } else {
      await this.saveChain;
    }
  }

  private flushNow(): Promise<void> {
    this.dirty = false;
    const snapshot: CampusDbSchema = {
      version: 1,
      serverId: this.serverId,
      adminSecret: this.adminSecret,
      students: Array.from(this.studentsByNo.values()),
      exams: Array.from(this.exams.values()),
      submissions: this.submissions,
      notices: this.notices,
      bankReleases: this.bankReleases,
    };
    const serialized = JSON.stringify(snapshot, null, 2) + '\n';

    this.saveChain = this.saveChain
      .catch(() => undefined)
      .then(async () => {
        await fs.promises.mkdir(this.dataDir, { recursive: true });
        const tmpPath = `${this.dbPath}.tmp.${process.pid}.${Date.now()}.${crypto.randomBytes(3).toString('hex')}`;
        await fs.promises.writeFile(tmpPath, serialized, 'utf8');
        try {
          await fs.promises.rename(tmpPath, this.dbPath);
        } catch {
          await fs.promises.writeFile(this.dbPath, serialized, 'utf8');
          await fs.promises.rm(tmpPath, { force: true }).catch(() => undefined);
        }
      });

    return this.saveChain;
  }
}
