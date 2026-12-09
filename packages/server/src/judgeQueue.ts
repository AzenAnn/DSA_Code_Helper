import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import {
  CampusExamSubmission,
  CaseJudgeResult,
  DsaEngine,
  JudgeEvent,
  defaultFilenameForLanguage,
} from '@dsa/core';

export interface ServerJudgeQueueOptions {
  engine: DsaEngine;
  dataDir: string;
  concurrency?: number;
  onUpdate?: (submission: CampusExamSubmission) => void;
}

interface QueueItem {
  submission: CampusExamSubmission;
  questionWeight: number;
}

function cloneSubmission(sub: CampusExamSubmission): CampusExamSubmission {
  return {
    ...sub,
    cases: sub.cases.map((c) => ({ ...c })),
  };
}

export function defaultJudgeConcurrency(): number {
  const cpus = os.cpus()?.length || 2;
  return Math.max(1, Math.min(4, Math.floor(cpus / 2)));
}

export class ServerJudgeQueue {
  private readonly engine: DsaEngine;
  private readonly dataDir: string;
  private readonly concurrency: number;
  private readonly onUpdate?: (submission: CampusExamSubmission) => void;

  private pending: QueueItem[] = [];
  private activeCount = 0;
  private activeControllers = new Set<AbortController>();
  private stopped = false;

  constructor(options: ServerJudgeQueueOptions) {
    this.engine = options.engine;
    this.dataDir = options.dataDir;
    this.concurrency =
      typeof options.concurrency === 'number' && options.concurrency >= 1
        ? Math.floor(options.concurrency)
        : defaultJudgeConcurrency();
    this.onUpdate = options.onUpdate;
  }

  getPendingCount(): number {
    return this.pending.length;
  }

  getActiveCount(): number {
    return this.activeCount;
  }

  getWorkerConcurrency(): number {
    return this.concurrency;
  }

  start(): void {
    this.stopped = false;
    this.pump();
  }

  enqueue(submission: CampusExamSubmission, questionWeight: number): void {
    if (this.stopped) {
      return;
    }
    this.pending.push({ submission, questionWeight });
    this.pump();
  }

  stop(): void {
    this.stopped = true;
    this.pending = [];
    for (const controller of this.activeControllers) {
      try {
        controller.abort();
      } catch {
        // ignore
      }
    }
    this.activeControllers.clear();
  }

  private emitUpdate(sub: CampusExamSubmission): void {
    if (!this.onUpdate) return;
    try {
      this.onUpdate(cloneSubmission(sub));
    } catch {
      // Never let listener errors crash judge worker
    }
  }

  private pump(): void {
    while (!this.stopped && this.activeCount < this.concurrency && this.pending.length > 0) {
      const next = this.pending.shift();
      if (!next) break;
      this.activeCount += 1;
      void this.executeItem(next).finally(() => {
        this.activeCount = Math.max(0, this.activeCount - 1);
        this.pump();
      });
    }
  }

  private async executeItem(item: QueueItem): Promise<void> {
    const { submission, questionWeight } = item;
    const controller = new AbortController();
    this.activeControllers.add(controller);

    const safeSubId = submission.id.replace(/[^a-zA-Z0-9_-]/g, '_');
    const tmpDir = path.join(this.dataDir, 'exam_judge_tmp', safeSubId);

    try {
      submission.status = 'judging';
      submission.maxScore = questionWeight;
      submission.cases = [];
      submission.passed = 0;
      submission.score = 0;
      submission.maxTimeMs = 0;
      submission.maxMemoryKb = 0;
      this.emitUpdate(submission);

      await fs.promises.rm(tmpDir, { recursive: true, force: true }).catch(() => undefined);
      await fs.promises.mkdir(tmpDir, { recursive: true });

      const filename = defaultFilenameForLanguage(submission.language);
      const sourceFilePath = path.join(tmpDir, filename);
      await fs.promises.writeFile(sourceFilePath, submission.sourceCode, 'utf8');

      let rawProblemMaxScore = 0;
      try {
        const detail = await this.engine.repo.getProblemDetail(submission.problemId);
        const targetCases = detail.cases.length > 0 ? detail.cases : detail.samples;
        rawProblemMaxScore = targetCases.reduce((sum, c) => sum + c.score, 0);
      } catch {
        rawProblemMaxScore = 100;
      }

      const streamedCases: CaseJudgeResult[] = [];
      let rawScoreAccum = 0;

      const onEvent = (event: JudgeEvent) => {
        if (event.type === 'start') {
          submission.total = event.totalCases;
          this.emitUpdate(submission);
        } else if (event.type === 'compiled') {
          if (!event.success && event.output) {
            submission.compileOutput = event.output;
            this.emitUpdate(submission);
          }
        } else if (event.type === 'case_result') {
          const result = event.result;
          streamedCases.push(result);
          submission.cases = [...streamedCases];
          if (result.status === 'AC') {
            submission.passed += 1;
            rawScoreAccum += result.score;
          }
          if (result.timeMs > submission.maxTimeMs) {
            submission.maxTimeMs = result.timeMs;
          }
          if (result.memoryKb > submission.maxMemoryKb) {
            submission.maxMemoryKb = result.memoryKb;
          }
          if (rawProblemMaxScore > 0) {
            submission.score = Math.round((rawScoreAccum / rawProblemMaxScore) * questionWeight);
          }
          this.emitUpdate(submission);
        }
      };

      const summary = await this.engine.judge.judge(
        {
          problemId: submission.problemId,
          sourceFilePath,
          language: submission.language,
          mode: 'all',
          recordProgress: false,
          signal: controller.signal,
        },
        onEvent
      );

      const scaledScore =
        summary.maxScore > 0
          ? Math.round((summary.score / summary.maxScore) * questionWeight)
          : summary.verdict === 'AC'
            ? questionWeight
            : 0;

      submission.status = 'finished';
      submission.verdict = summary.verdict;
      submission.score = scaledScore;
      submission.maxScore = questionWeight;
      submission.passed = summary.passed;
      submission.total = summary.total;
      submission.maxTimeMs = summary.maxTimeMs;
      submission.maxMemoryKb = summary.maxMemoryKb;
      submission.compileOutput = summary.compileOutput;
      submission.cases = summary.cases;
      submission.finishedAt = new Date().toISOString();
      this.emitUpdate(submission);
    } catch (err) {
      submission.status = 'finished';
      submission.verdict = 'SE';
      submission.score = 0;
      submission.maxScore = questionWeight;
      submission.compileOutput = err instanceof Error ? err.message : String(err);
      submission.finishedAt = new Date().toISOString();
      this.emitUpdate(submission);
    } finally {
      this.activeControllers.delete(controller);
      await fs.promises.rm(tmpDir, { recursive: true, force: true }).catch(() => undefined);
    }
  }
}
