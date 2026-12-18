import { useMemo, useState } from 'react';
import { Search, ExternalLink, Tag, BookMarked, RotateCcw, X } from 'lucide-react';

export default function ResearchArchive({ items }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('전체');

  const allTags = useMemo(() => {
    const tagSet = new Set();
    items.forEach((item) => {
      item.tags.forEach((tag) => tagSet.add(tag));
    });
    return ['전체', ...Array.from(tagSet)];
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesTag = selectedTag === '전체' || item.tags.includes(selectedTag);
      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.subtitle.toLowerCase().includes(query) ||
        item.summary.toLowerCase().includes(query) ||
        item.source.toLowerCase().includes(query) ||
        item.tags.some((t) => t.toLowerCase().includes(query));

      return matchesTag && matchesQuery;
    });
  }, [items, searchQuery, selectedTag]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedTag('전체');
  };

  return (
    <section className="space-y-6">
      {/* 섹션 헤더 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600">
              <BookMarked className="h-3.5 w-3.5" />
              Research Repository
            </span>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">연구 아카이브</h2>
            <p className="mt-1 text-sm text-slate-600">
              학술 논문, 학회 발표, 강의 연구 자료를 주제별 태그와 키워드로 빠르게 찾아보세요.
            </p>
          </div>
          <div className="text-sm font-medium text-slate-500">
            총 <span className="font-bold text-indigo-600">{filteredItems.length}</span>건의 자료
          </div>
        </div>

        {/* 검색창 */}
        <div className="mt-5 flex flex-col gap-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="논문 제목, 영문 부제, 요약, 출처 또는 태그로 검색하세요..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-800 placeholder-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
                aria-label="검색어 지우기"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* 태그 필터 */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
              <Tag className="h-3.5 w-3.5" />
              주제 필터:
            </span>
            {allTags.map((tag) => {
              const isSelected = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 연구 자료 목록 */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-700">
            조건에 맞는 연구 자료가 없습니다.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            검색어를 바꾸거나 태그 필터를 초기화해 보세요.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 transition hover:bg-indigo-100"
          >
            <RotateCcw className="h-4 w-4" />
            필터 초기화
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="rounded-md bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700">
                    {item.type}
                  </span>
                  <span className="text-slate-500">
                    {item.source} · {item.year}
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-bold leading-snug text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1 font-serif text-xs italic text-slate-500">
                  {item.subtitle}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {item.summary}
                </p>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSelectedTag(tag)}
                        className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                  >
                    <span>원문/자료 링크</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
