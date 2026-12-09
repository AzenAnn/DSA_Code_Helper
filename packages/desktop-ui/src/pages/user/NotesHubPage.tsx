import React, { useEffect, useState } from 'react';
import { BookOpen, FileText, Search } from 'lucide-react';
import type { ChapterSummary } from '@dsa/core';
import { MarkdownView } from '../../components/MarkdownView';

interface NotesHubPageProps {
  bankRefreshKey: number;
  initialChapterId?: string | null;
}

export const NotesHubPage: React.FC<NotesHubPageProps> = ({
  bankRefreshKey,
  initialChapterId,
}) => {
  const [chapters, setChapters] = useState<ChapterSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(initialChapterId || null);
  const [noteTitle, setNoteTitle] = useState<string>('');
  const [noteContent, setNoteContent] = useState<string>('');
  const [loadingList, setLoadingList] = useState(true);
  const [loadingNote, setLoadingNote] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    setLoadingList(true);
    window.dsaApi
      .listChapters()
      .then((list) => {
        if (!active) return;
        setChapters(list);
        setLoadingList(false);
        if (list.length > 0) {
          setSelectedId((prev) =>
            prev && list.some((c) => c.id === prev) ? prev : list[0].id
          );
        }
      })
      .catch(() => {
        if (active) setLoadingList(false);
      });
    return () => {
      active = false;
    };
  }, [bankRefreshKey]);

  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    setLoadingNote(true);
    window.dsaApi
      .getChapterNotes(selectedId)
      .then((res) => {
        if (!active) return;
        setNoteTitle(res.title);
        setNoteContent(res.content);
        setLoadingNote(false);
      })
      .catch(() => {
        if (!active) return;
        setNoteTitle('暂无笔记');
        setNoteContent('> 本章节暂未编写模板与考点速查笔记。');
        setLoadingNote(false);
      });
    return () => {
      active = false;
    };
  }, [selectedId, bankRefreshKey]);

  const filteredChapters = chapters.filter((ch) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      ch.title.toLowerCase().includes(q) ||
      ch.description.toLowerCase().includes(q) ||
      ch.id.toLowerCase().includes(q)
    );
  });

  return (
    <div className="h-full flex min-h-0">
      {/* Left Chapter List */}
      <aside className="w-72 shrink-0 border-r border-default bg-surface flex flex-col min-h-0">
        <div className="p-4 border-b border-default space-y-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-primary">模板与考点速查</h2>
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="筛选章节…"
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-subtle border border-default text-xs text-primary placeholder:text-muted focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
          {loadingList ? (
            <div className="py-8 text-center text-xs text-muted">加载章节目录…</div>
          ) : (
            filteredChapters.map((ch) => {
              const active = ch.id === selectedId;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedId(ch.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl transition flex items-start gap-2.5 ${
                    active
                      ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                      : 'text-secondary hover:bg-subtle hover:text-primary border border-transparent'
                  }`}
                >
                  <span
                    className={`mt-0.5 font-mono text-[11px] px-1.5 py-0.5 rounded shrink-0 ${
                      active ? 'bg-blue-500/20 text-blue-300' : 'bg-subtle text-muted'
                    }`}
                  >
                    {String(ch.order).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{ch.title}</div>
                    <div className="text-[11px] text-muted truncate mt-0.5">
                      {ch.problems.length} 道配套题
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Right Rendered Notes */}
      <main className="flex-1 min-w-0 overflow-y-auto bg-app px-8 py-7">
        <div className="max-w-4xl mx-auto">
          {loadingNote ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-secondary text-sm">
              <div className="w-6 h-6 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
              <span>正在渲染章节模板笔记…</span>
            </div>
          ) : !noteContent ? (
            <div className="py-20 text-center text-secondary text-sm">
              <FileText className="w-10 h-10 mx-auto text-muted mb-3" />
              <p>请在左侧选择一个章节查看核心算法模板与易错点速查。</p>
            </div>
          ) : (
            <div className="glass-card rounded-2xl p-7">
              <div className="pb-4 mb-5 border-b border-default flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono text-blue-400">CHAPTER HANDBOOK</span>
                  <h1 className="text-xl font-bold text-primary mt-0.5">{noteTitle}</h1>
                </div>
                <span className="text-xs text-muted">所有代码块均支持一键复制</span>
              </div>
              <MarkdownView content={noteContent} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
