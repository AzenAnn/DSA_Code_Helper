import * as fs from 'fs';
import * as path from 'path';
import {
  IProblemRepository,
  IProgressStore,
  JudgeSummary,
  KnowledgeMastery,
  ProblemProgressEntry,
  ProblemSummary,
  UserProgress,
} from './types';

export class ProgressStore implements IProgressStore {
  private readonly progressPath: string;

  constructor(
    private readonly rootDir: string,
    private readonly repo: IProblemRepository
  ) {
    this.progressPath = path.join(rootDir, '.ds-judge', 'progress.json');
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

  async recordSubmission(summary: JudgeSummary): Promise<void> {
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

  private async saveAtomic(progress: UserProgress): Promise<void> {
    const dir = path.dirname(this.progressPath);
    await fs.promises.mkdir(dir, { recursive: true });
    const serialized = JSON.stringify(progress, null, 2) + '\n';
    const tmpPath = `${this.progressPath}.tmp.${process.pid}.${Date.now()}`;
    await fs.promises.writeFile(tmpPath, serialized, 'utf8');
    try {
      await fs.promises.rename(tmpPath, this.progressPath);
    } catch {
      await fs.promises.writeFile(this.progressPath, serialized, 'utf8');
      await fs.promises.rm(tmpPath, { force: true }).catch(() => undefined);
    }
  }
}
