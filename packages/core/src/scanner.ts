import * as fs from 'fs';
import * as path from 'path';
import {
  CaseVisibility,
  ChapterMeta,
  ChapterSummary,
  IProblemRepository,
  ProblemDetail,
  ProblemMeta,
  ProblemSummary,
  Syllabus,
  TestCaseFile,
  TestCaseMeta,
} from './types';

export function normalizePosix(p: string): string {
  return p.replace(/\\/g, '/');
}

export function naturalCompare(a: string, b: string): number {
  const re = /(\d+)/;
  const partsA = a.split(re);
  const partsB = b.split(re);
  const len = Math.max(partsA.length, partsB.length);
  for (let i = 0; i < len; i++) {
    const segA = partsA[i] ?? '';
    const segB = partsB[i] ?? '';
    if (segA === segB) continue;
    const numA = /^\d+$/.test(segA) ? Number(segA) : NaN;
    const numB = /^\d+$/.test(segB) ? Number(segB) : NaN;
    if (!Number.isNaN(numA) && !Number.isNaN(numB)) {
      if (numA !== numB) return numA - numB;
    }
    return segA < segB ? -1 : 1;
  }
  return 0;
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
    const stat = await fs.promises.stat(p);
    return stat.isDirectory();
  } catch {
    return false;
  }
}

async function readJsonFile<T>(filePath: string): Promise<T | null> {
  try {
    const content = await fs.promises.readFile(filePath, 'utf8');
    return JSON.parse(content) as T;
  } catch {
    return null;
  }
}

function extractLeadingOrder(folderName: string): number {
  const match = folderName.match(/^(\d+)/);
  return match ? parseInt(match[1], 10) : 9999;
}

function normalizeForPlatform(p: string): string {
  const resolved = normalizePosix(path.resolve(p));
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
}

export class RepoScanner implements IProblemRepository {
  private readonly bankDir: string;
  private readonly workspaceDir: string;

  constructor(private readonly rootDir: string) {
    this.bankDir = path.join(rootDir, 'bank');
    this.workspaceDir = path.join(rootDir, 'workspace');
  }

  async getSyllabus(): Promise<Syllabus> {
    const syllabusPath = path.join(this.bankDir, 'syllabus.json');
    const data = await readJsonFile<Syllabus>(syllabusPath);
    if (data && Array.isArray(data.knowledge_points)) {
      return data;
    }
    return {
      course: '数据结构与算法',
      version: '1.0.0',
      knowledge_points: [],
    };
  }

  async listChapters(): Promise<ChapterSummary[]> {
    const chaptersRoot = path.join(this.bankDir, 'chapters');
    if (!(await isDirectory(chaptersRoot))) {
      return [];
    }

    const entries = await fs.promises.readdir(chaptersRoot, { withFileTypes: true });
    const chapters: ChapterSummary[] = [];

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      if (entry.name.startsWith('.') || entry.name.startsWith('_')) continue;

      const chapterDir = path.join(chaptersRoot, entry.name);
      const chapterJsonPath = path.join(chapterDir, 'chapter.json');
      const problemsDir = path.join(chapterDir, 'problems');

      const hasChapterJson = await pathExists(chapterJsonPath);
      const hasProblemsDir = await isDirectory(problemsDir);
      if (!hasChapterJson && !hasProblemsDir) continue;

      const meta = await readJsonFile<ChapterMeta>(chapterJsonPath);
      const chapterId = meta?.id || entry.name;
      const order = typeof meta?.order === 'number' ? meta.order : extractLeadingOrder(entry.name);
      const title = meta?.title || entry.name;
      const description = meta?.description || '';
      const knowledgePoints = Array.isArray(meta?.knowledge_points) ? meta.knowledge_points : [];

      const notesCandidate = path.join(chapterDir, 'notes.md');
      const notesPath = (await pathExists(notesCandidate)) ? notesCandidate : null;

      const problems = hasProblemsDir
        ? await this.scanProblemsInChapter(entry.name, problemsDir)
        : [];

      chapters.push({
        id: chapterId,
        order,
        title,
        description,
        notesPath,
        chapterDir,
        knowledgePoints,
        problems,
      });
    }

    chapters.sort((a, b) => {
      if (a.order !== b.order) return a.order - b.order;
      return naturalCompare(a.id, b.id);
    });

    return chapters;
  }

  async listProblems(chapterId?: string): Promise<ProblemSummary[]> {
    const chapters = await this.listChapters();
    if (chapterId) {
      const normalized = normalizePosix(chapterId).replace(/^\/+|\/+$/g, '');
      const chapter = chapters.find(
        (c) => c.id === normalized || path.basename(c.chapterDir) === normalized
      );
      return chapter ? chapter.problems : [];
    }
    const all: ProblemSummary[] = [];
    for (const chapter of chapters) {
      all.push(...chapter.problems);
    }
    return all;
  }

  async getProblemDetail(problemId: string): Promise<ProblemDetail> {
    const normalized = normalizePosix(problemId).replace(/^\/+|\/+$/g, '');
    const allProblems = await this.listProblems();

    const summary =
      allProblems.find((p) => p.id === normalized) ||
      allProblems.find((p) => `${p.chapterId}/${p.folderName}` === normalized) ||
      allProblems.find((p) => p.code.toLowerCase() === normalized.toLowerCase()) ||
      allProblems.find((p) => p.folderName === normalized);

    if (!summary) {
      throw new Error(`未找到题目: ${problemId}`);
    }

    const metaPath = path.join(summary.bankDir, 'problem.json');
    const meta = await readJsonFile<ProblemMeta>(metaPath);
    if (!meta) {
      throw new Error(`题目配置读取失败: ${metaPath}`);
    }

    let readmeContent = '';
    try {
      readmeContent = await fs.promises.readFile(summary.readmePath, 'utf8');
    } catch {
      readmeContent = '';
    }

    const samples = await this.loadTestCases(path.join(summary.bankDir, 'tests', 'samples'), true);
    const cases = await this.loadTestCases(path.join(summary.bankDir, 'tests', 'cases'), false);

    const editorialDir = path.join(summary.bankDir, 'editorial');
    let hasEditorial = false;
    if (await isDirectory(editorialDir)) {
      const edFiles = await fs.promises.readdir(editorialDir);
      hasEditorial = edFiles.length > 0;
    }

    return {
      ...summary,
      meta,
      readmeContent,
      samples,
      cases,
      hasEditorial,
    };
  }

  async resolveProblemByFilePath(filePath: string): Promise<string | null> {
    const resolvedPath = path.resolve(filePath);
    const allProblems = await this.listProblems();

    // 1. Check top 10 lines for `@ds-problem: <id>` annotation
    try {
      const stat = await fs.promises.stat(resolvedPath);
      if (stat.isFile()) {
        const fd = await fs.promises.open(resolvedPath, 'r');
        try {
          const buf = Buffer.alloc(4096);
          const { bytesRead } = await fd.read(buf, 0, buf.length, 0);
          const headText = buf.toString('utf8', 0, bytesRead);
          const lines = headText.split(/\r?\n/).slice(0, 10);
          for (const line of lines) {
            const match = line.match(/^\s*(?:\/\/|#|--|\/\*)\s*@ds-problem:\s*([^\s*]+)/);
            if (match && match[1]) {
              const rawTag = normalizePosix(match[1]).replace(/^\/+|\/+$/g, '');
              const matched =
                allProblems.find((p) => p.id === rawTag) ||
                allProblems.find((p) => `${p.chapterId}/${p.folderName}` === rawTag) ||
                allProblems.find((p) => p.code.toLowerCase() === rawTag.toLowerCase()) ||
                allProblems.find((p) => p.folderName === rawTag);
              if (matched) {
                return matched.id;
              }
            }
          }
        } finally {
          await fd.close();
        }
      }
    } catch {
      // File might not exist yet or not readable; fall through to path matching
    }

    // 2. Match against workspace/<chapter>/<problem>/... or bank/chapters/<chapter>/problems/<problem>/...
    const normTarget = normalizeForPlatform(resolvedPath);

    for (const problem of allProblems) {
      const normWs = normalizeForPlatform(problem.workspaceDir);
      if (normTarget === normWs || normTarget.startsWith(normWs + '/')) {
        return problem.id;
      }
      const normBank = normalizeForPlatform(problem.bankDir);
      if (normTarget === normBank || normTarget.startsWith(normBank + '/')) {
        return problem.id;
      }
    }

    // Fallback: parse relative path segments under workspace/ or bank/chapters/
    const normWsRoot = normalizeForPlatform(this.workspaceDir);
    if (normTarget.startsWith(normWsRoot + '/')) {
      const rel = normTarget.slice(normWsRoot.length + 1).split('/');
      if (rel.length >= 2) {
        const candidate = `${rel[0]}/${rel[1]}`;
        const matched = allProblems.find(
          (p) =>
            p.id.toLowerCase() === candidate.toLowerCase() ||
            `${p.chapterId}/${p.folderName}`.toLowerCase() === candidate.toLowerCase()
        );
        if (matched) return matched.id;
      }
    }

    const normChaptersRoot = normalizeForPlatform(path.join(this.bankDir, 'chapters'));
    if (normTarget.startsWith(normChaptersRoot + '/')) {
      const rel = normTarget.slice(normChaptersRoot.length + 1).split('/');
      if (rel.length >= 3 && rel[1] === 'problems') {
        const candidate = `${rel[0]}/${rel[2]}`;
        const matched = allProblems.find(
          (p) =>
            p.id.toLowerCase() === candidate.toLowerCase() ||
            `${p.chapterId}/${p.folderName}`.toLowerCase() === candidate.toLowerCase()
        );
        if (matched) return matched.id;
      }
    }

    return null;
  }

  private async scanProblemsInChapter(
    chapterFolder: string,
    problemsDir: string
  ): Promise<ProblemSummary[]> {
    const entries = await fs.promises.readdir(problemsDir, { withFileTypes: true });
    const problems: ProblemSummary[] = [];

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      if (entry.name.startsWith('.') || entry.name.startsWith('_')) continue;

      const problemDir = path.join(problemsDir, entry.name);
      const problemJsonPath = path.join(problemDir, 'problem.json');
      const meta = await readJsonFile<ProblemMeta>(problemJsonPath);
      if (!meta) continue;

      const canonicalId = normalizePosix(meta.id || `${chapterFolder}/${entry.name}`);
      const problemWorkspaceDir = path.join(this.workspaceDir, chapterFolder, entry.name);

      problems.push({
        id: canonicalId,
        chapterId: chapterFolder,
        folderName: entry.name,
        code: meta.code || entry.name,
        title: meta.title || entry.name,
        difficulty: meta.difficulty || 'easy',
        examFrequency: meta.exam_frequency || 'medium',
        judgeMode: meta.judge_mode || 'stdio',
        languages: Array.isArray(meta.languages) && meta.languages.length > 0 ? meta.languages : ['cpp'],
        knowledgePoints: Array.isArray(meta.knowledge_points) ? meta.knowledge_points : [],
        bankDir: problemDir,
        workspaceDir: problemWorkspaceDir,
        readmePath: path.join(problemDir, 'README.md'),
      });
    }

    problems.sort((a, b) => {
      const byCode = naturalCompare(a.code, b.code);
      if (byCode !== 0) return byCode;
      return naturalCompare(a.folderName, b.folderName);
    });

    return problems;
  }

  private async loadTestCases(dirPath: string, isSample: boolean): Promise<TestCaseFile[]> {
    if (!(await isDirectory(dirPath))) {
      return [];
    }

    const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });
    const inFiles = entries
      .filter((e) => e.isFile() && e.name.endsWith('.in'))
      .map((e) => e.name.slice(0, -3))
      .sort(naturalCompare);

    const metaMap = new Map<string, TestCaseMeta>();
    if (!isSample) {
      const casesJsonPath = path.join(dirPath, 'cases.json');
      const rawMeta = await readJsonFile<TestCaseMeta[] | { cases?: TestCaseMeta[] }>(casesJsonPath);
      const list = Array.isArray(rawMeta) ? rawMeta : Array.isArray(rawMeta?.cases) ? rawMeta.cases : [];
      for (const item of list) {
        if (item && typeof item.id === 'string') {
          metaMap.set(item.id, item);
        }
      }
    }

    const validIds: string[] = [];
    for (const id of inFiles) {
      const outPath = path.join(dirPath, `${id}.out`);
      if (await pathExists(outPath)) {
        validIds.push(id);
      }
    }

    if (validIds.length === 0) {
      return [];
    }

    const hasExplicitScores = !isSample && validIds.some((id) => metaMap.has(id));
    const baseScore = !isSample && !hasExplicitScores ? Math.floor(100 / validIds.length) : 0;
    const remainder = !isSample && !hasExplicitScores ? 100 - baseScore * validIds.length : 0;

    return validIds.map((id, index) => {
      const inPath = path.join(dirPath, `${id}.in`);
      const outPath = path.join(dirPath, `${id}.out`);
      const meta = metaMap.get(id);

      let score = 0;
      if (!isSample) {
        if (meta && typeof meta.score === 'number') {
          score = meta.score;
        } else if (!hasExplicitScores) {
          score = baseScore + (index >= validIds.length - remainder ? 1 : 0);
        } else {
          score = Math.max(1, Math.floor(100 / validIds.length));
        }
      }

      const visibility: CaseVisibility = isSample
        ? 'full'
        : meta?.visibility ?? 'hint';

      return {
        id,
        inPath,
        outPath,
        isSample,
        score,
        label: meta?.label ?? (isSample ? `样例 ${id}` : `测试点 ${id}`),
        visibility,
      };
    });
  }
}
