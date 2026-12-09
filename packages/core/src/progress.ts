import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { SubmissionHistoryEntry } from './campus-types';
import {
  IProblemRepository,
  IProgressStore,
  JudgeSummary,
  KnowledgeMastery,
  ProblemProgressEntry,
  ProblemSummary,
  UserProgress,
} from './types';

const MAX_HISTORY_ENTRIES = 100;
const MAX_HISTORY_SOURCE_CHARS = 65536;

export class ProgressStore implements IProgressStore {
  private readonly progressPath: string;
  private readonly historyPath: string;

  constructor(
    private readonly rootDir: string,
    private readonly repo: IProblemRepository
  ) {
    this.progressPath = path.join(rootDir, '.ds-judge', 'progress.json');
    this.historyPath = path.join(rootDir, '.ds-judge', 'history.json');
  }

  async getProgress(): Promise<UserProgress> {
    try {
      const content = await fs.promises.readFile(this.progressPath, 'utf8');
      const parsed = JSON.parse(content) as Partial<UserProgress>;
      if (parsed && typeof parsed === 'object' && parsed.problems && typeof parsed.problems === 'object') {
        return {
          updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
          problems: parsed.problems as Record<string, ProblemProgressEntry>,
        };
      }
    } catch {
      // Missing or invalid file -> return empty progress
    }
    return {
      updatedAt: new Date(0).toISOString(),
      problems: {},
    };
  }

  async recordSubmission(summary: JudgeSummary, sourceCode?: string): Promise<void> {
    const progress = await this.getProgress();
    const prev = progress.problems[summary.problemId];
    const isAccepted = summary.verdict === 'AC';

    let nextStatus: 'unattempted' | 'attempted' | 'accepted';
    if (isAccepted) {
      nextStatus = 'accepted';
    } else if (prev?.status === 'accepted' && !prev.needsRejudge) {
      nextStatus = 'accepted';
    } else {
      nextStatus = 'attempted';
    }

    const entry: ProblemProgressEntry = {
      problemId: summary.problemId,
      status: nextStatus,
      lastVerdict: summary.verdict,
      bestScore: Math.max(prev?.bestScore ?? 0, summary.score),
      maxScore: summary.maxScore > 0 ? summary.maxScore : (prev?.maxScore ?? 100),
      attempts: (prev?.attempts ?? 0) + 1,
      lastLanguage: summary.language,
      lastSubmissionAt: summary.timestamp,
      needsRejudge: false,
    };

    progress.problems[summary.problemId] = entry;
    progress.updatedAt = new Date().toISOString();
    await this.saveAtomic(progress);

    await this.appendHistory(summary, sourceCode);
  }

  async getHistory(limit = 50): Promise<SubmissionHistoryEntry[]> {
    const entries = await this.readHistoryAll();
    if (limit <= 0) {
      return [];
    }
    return entries.slice(0, limit);
  }

  async markNeedsRejudge(problemIds: string[]): Promise<void> {
    if (problemIds.length === 0) return;
    const progress = await this.getProgress();
    let changed = false;

    for (const problemId of problemIds) {
      const entry = progress.problems[problemId];
      if (entry && entry.status === 'accepted' && !entry.needsRejudge) {
        entry.needsRejudge = true;
        changed = true;
      }
    }

    if (changed) {
      progress.updatedAt = new Date().toISOString();
      await this.saveAtomic(progress);
    }
  }

  async getWeakKnowledgePoints(): Promise<KnowledgeMastery[]> {
    const [syllabus, problems, progress] = await Promise.all([
      this.repo.getSyllabus(),
      this.repo.listProblems(),
      this.getProgress(),
    ]);

    const problemsByKp = new Map<string, ProblemSummary[]>();
    for (const problem of problems) {
      for (const kpId of problem.knowledgePoints) {
        const list = problemsByKp.get(kpId) ?? [];
        list.push(problem);
        problemsByKp.set(kpId, list);
      }
    }

    const results: KnowledgeMastery[] = [];
    const seenIds = new Set<string>();

    for (const kp of syllabus.knowledge_points) {
      seenIds.add(kp.id);
      const matched = problemsByKp.get(kp.id) ?? [];
      let acceptedProblems = 0;
      let attemptedProblems = 0;

      for (const p of matched) {
        const entry = progress.problems[p.id];
        if (!entry || entry.status === 'unattempted') continue;
        attemptedProblems++;
        if (entry.status === 'accepted' && !entry.needsRejudge) {
          acceptedProblems++;
        }
      }

      const totalProblems = matched.length;
      const masteryRate = totalProblems > 0 ? acceptedProblems / totalProblems : 0;

      results.push({
        id: kp.id,
        chapter: kp.chapter,
        name: kp.name,
        examWeight: kp.exam_weight,
        totalProblems,
        acceptedProblems,
        attemptedProblems,
        masteryRate,
        problemIds: matched.map((p) => p.id),
      });
    }

    // Include any knowledge point referenced by problems that is not yet in syllabus.json
    for (const [kpId, matched] of problemsByKp.entries()) {
      if (seenIds.has(kpId)) continue;
      let acceptedProblems = 0;
      let attemptedProblems = 0;
      for (const p of matched) {
        const entry = progress.problems[p.id];
        if (!entry || entry.status === 'unattempted') continue;
        attemptedProblems++;
        if (entry.status === 'accepted' && !entry.needsRejudge) {
          acceptedProblems++;
        }
      }
      const totalProblems = matched.length;
      results.push({
        id: kpId,
        chapter: matched[0]?.chapterId ?? '',
        name: kpId,
        examWeight: 3,
        totalProblems,
        acceptedProblems,
        attemptedProblems,
        masteryRate: totalProblems > 0 ? acceptedProblems / totalProblems : 0,
        problemIds: matched.map((p) => p.id),
      });
    }

    // Sort by lowest masteryRate first, then highest examWeight, then more problems
    results.sort((a, b) => {
      if (a.masteryRate !== b.masteryRate) {
        return a.masteryRate - b.masteryRate;
      }
      if (a.examWeight !== b.examWeight) {
        return b.examWeight - a.examWeight;
      }
      return b.totalProblems - a.totalProblems;
    });

    return results;
  }

  private async readHistoryAll(): Promise<SubmissionHistoryEntry[]> {
    try {
      const content = await fs.promises.readFile(this.historyPath, 'utf8');
      const parsed = JSON.parse(content) as unknown;
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item): item is SubmissionHistoryEntry =>
            Boolean(item && typeof item === 'object' && typeof (item as SubmissionHistoryEntry).id === 'string')
        );
      }
    } catch {
      // Missing or invalid file -> return empty history
    }
    return [];
  }

  private async appendHistory(summary: JudgeSummary, sourceCode?: string): Promise<void> {
    const existing = await this.readHistoryAll();
    const safeSource =
      typeof sourceCode === 'string'
        ? sourceCode.length <= MAX_HISTORY_SOURCE_CHARS
          ? sourceCode
          : sourceCode.slice(0, MAX_HISTORY_SOURCE_CHARS)
        : '';

    const historyEntry: SubmissionHistoryEntry = {
      id: `hist_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      problemId: summary.problemId,
      code: summary.code,
      title: summary.title,
      language: summary.language,
      verdict: summary.verdict,
      score: summary.score,
      maxScore: summary.maxScore,
      passed: summary.passed,
      total: summary.total,
      maxTimeMs: summary.maxTimeMs,
      maxMemoryKb: summary.maxMemoryKb,
      sourceCode: safeSource,
      timestamp: summary.timestamp || new Date().toISOString(),
    };

    const next = [historyEntry, ...existing].slice(0, MAX_HISTORY_ENTRIES);
    await this.saveJsonAtomic(this.historyPath, next);
  }

  private async saveAtomic(progress: UserProgress): Promise<void> {
    await this.saveJsonAtomic(this.progressPath, progress);
  }

  private async saveJsonAtomic(filePath: string, data: unknown): Promise<void> {
    const dir = path.dirname(filePath);
    await fs.promises.mkdir(dir, { recursive: true });
    const serialized = JSON.stringify(data, null, 2) + '\n';
    const tmpPath = `${filePath}.tmp.${process.pid}.${Date.now()}.${crypto.randomBytes(3).toString('hex')}`;
    await fs.promises.writeFile(tmpPath, serialized, 'utf8');
    try {
      await fs.promises.rename(tmpPath, filePath);
    } catch {
      await fs.promises.writeFile(filePath, serialized, 'utf8');
      await fs.promises.rm(tmpPath, { force: true }).catch(() => undefined);
    }
  }
}
