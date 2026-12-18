import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ExternalLink,
  Tag,
  BookMarked,
  RotateCcw,
  X,
  Plus,
  Pencil,
  Trash2,
  Save,
  Sparkles,
  Volume2,
  Square,
  Undo2,
  ArrowLeft,
} from 'lucide-react';
import { speakText, stopSpeaking, isTtsSupported } from '../services/speechHelper';

const EMPTY_FORM = {
  title: '',
  subtitle: '',
  year: String(new Date().getFullYear()),
  source: '',
  type: '학술논문',
  summary: '',
  tagsText: '',
  url: '',
};

export default function ResearchArchive({
  items,
  loading,
  isAdmin,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onSeedSample,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('전체');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [initialFormSnapshot, setInitialFormSnapshot] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [speakingId, setSpeakingId] = useState(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const handleToggleSpeak = (item) => {
    if (speakingId === item.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }

    const textToRead = `${item.title}. ${item.summary || ''}`;
    setSpeakingId(item.id);
    speakText(textToRead, {
      onEnd: () => setSpeakingId(null),
      onError: () => setSpeakingId(null),
    });
  };

  const allTags = useMemo(() => {
    const tagSet = new Set();
    items.forEach((item) => {
      (item.tags || []).forEach((tag) => tagSet.add(tag));
    });
    return ['전체', ...Array.from(tagSet)];
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const tags = item.tags || [];
      const matchesTag = selectedTag === '전체' || tags.includes(selectedTag);
      const matchesQuery =
        !query ||
        (item.title || '').toLowerCase().includes(query) ||
        (item.subtitle || '').toLowerCase().includes(query) ||
        (item.summary || '').toLowerCase().includes(query) ||
        (item.source || '').toLowerCase().includes(query) ||
        tags.some((t) => t.toLowerCase().includes(query));

      return matchesTag && matchesQuery;
    });
  }, [items, searchQuery, selectedTag]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedTag('전체');
  };

  const openCreateForm = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setInitialFormSnapshot(EMPTY_FORM);
    setIsFormOpen(true);
  };

  const openEditForm = (item) => {
    const initial = {
      title: item.title || '',
      subtitle: item.subtitle || '',
      year: item.year || String(new Date().getFullYear()),
      source: item.source || '',
      type: item.type || '학술논문',
      summary: item.summary || '',
      tagsText: (item.tags || []).join(', '),
      url: item.url || '',
    };
    setEditingId(item.id);
    setFormData(initial);
    setInitialFormSnapshot(initial);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setInitialFormSnapshot(EMPTY_FORM);
  };

  const handleUndoForm = () => {
    setFormData(initialFormSnapshot);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    const tags = formData.tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title: formData.title.trim(),
      subtitle: formData.subtitle.trim(),
      year: formData.year.trim() || String(new Date().getFullYear()),
      source: formData.source.trim() || '개인 연구 아카이브',
      type: formData.type,
      summary: formData.summary.trim(),
      tags,
      url: formData.url.trim() || 'https://scholar.google.com',
    };

    setSubmitting(true);
    try {
      if (editingId) {
        await onUpdateItem(editingId, payload);
      } else {
        await onAddItem(payload);
      }
      closeForm();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* 섹션 헤더 */}
      <div className="rounded-2xl border border-slate-200 border-t-4 border-t-slate-900 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-amber-900">
              <BookMarked className="h-3.5 w-3.5 text-amber-700" />
              Research Repository
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">연구 아카이브</h2>
            <p className="mt-1 text-sm text-slate-600">
              학술 논문, 학회 발표, 강의 연구 자료를 주제별 태그와 키워드로 빠르게 찾아보세요.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="text-sm font-medium text-slate-600">
              총{' '}
              <span className="rounded-md bg-amber-100 px-2 py-0.5 font-bold text-amber-900">
                {filteredItems.length}
              </span>
              건의 자료
            </div>
            {isAdmin && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onSeedSample}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-sm font-semibold text-amber-900 transition hover:bg-amber-100"
                >
                  <Sparkles className="h-4 w-4 text-amber-600" />
                  <span>기본 샘플 채우기</span>
                </button>
                <button
                  type="button"
                  onClick={openCreateForm}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
                >
                  <Plus className="h-4 w-4 text-amber-400" />
                  <span>새 연구 자료 추가</span>
                </button>
              </div>
            )}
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
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-800 placeholder-slate-400 transition focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200"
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
              <Tag className="h-3.5 w-3.5 text-amber-600" />
              주제 필터:
            </span>
            {allTags.map((tag) => {
              const isSelected = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    isSelected
                      ? 'bg-slate-900 text-amber-300 shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-amber-400 hover:bg-amber-50 hover:text-slate-900'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 관리자 전용 연구 자료 작성/수정 폼 */}
      {isAdmin && isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-indigo-200 bg-white p-6 shadow-md"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={closeForm}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>목록으로</span>
              </button>
              <h3 className="text-lg font-bold text-slate-900">
                {editingId ? '연구 자료 수정하기' : '새 연구 자료 등록하기'}
              </h3>
            </div>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="닫기"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                연구/논문 제목 *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="예: 빅토리아 시대 서간문 문화와 디지털 인문학의 접점"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                영문 부제 (선택)
              </label>
              <input
                type="text"
                value={formData.subtitle}
                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                placeholder="예: Victorian Epistolary Networks & Digital Humanities"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                자료 구분
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              >
                <option value="학술논문">학술논문</option>
                <option value="학회발표">학회발표</option>
                <option value="연구자료">연구자료</option>
                <option value="강의자료">강의자료</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                발표 연도
              </label>
              <input
                type="text"
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                placeholder="2026"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                학회지 / 출처
              </label>
              <input
                type="text"
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                placeholder="예: 영미문학연구 제48권"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                외부 논문 / Google Drive URL
              </label>
              <input
                type="url"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                placeholder="https://drive.google.com/..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                태그 (쉼표 `,`로 구분)
              </label>
              <input
                type="text"
                value={formData.tagsText}
                onChange={(e) => setFormData({ ...formData, tagsText: e.target.value })}
                placeholder="예: 빅토리아 문학, 디지털 인문학, 서간문"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                요약
              </label>
              <textarea
                rows={3}
                value={formData.summary}
                onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                placeholder="연구의 핵심 주제와 의의를 간략히 적어주세요."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleUndoForm}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-100"
            >
              <Undo2 className="h-4 w-4" />
              <span>되돌리기</span>
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>{submitting ? '저장 중...' : editingId ? '수정 저장' : '아카이브 저장'}</span>
            </button>
          </div>
        </form>
      )}

      {/* 로딩 / 빈 상태 / 목록 */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Firebase에서 연구 자료를 불러오는 중입니다...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-700">
            아직 등록된 연구 자료가 없습니다.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {isAdmin
              ? '아래 버튼을 눌러 기본 샘플 연구 자료 5건을 바로 채우거나, 새 자료를 추가해 보세요.'
              : '관리자가 연구 자료를 등록하면 이곳에 표시됩니다.'}
          </p>
          {isAdmin && (
            <button
              type="button"
              onClick={onSeedSample}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Sparkles className="h-4 w-4" />
              <span>기본 샘플 연구 자료 5건 불러오기</span>
            </button>
          )}
        </div>
      ) : filteredItems.length === 0 ? (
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
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-md"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="rounded-md bg-amber-100 px-2.5 py-1 font-bold text-amber-900">
                    {item.type}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500">
                      {item.source} · {item.year}
                    </span>
                    {isAdmin && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditForm(item)}
                          className="rounded-md p-1 text-slate-400 hover:bg-amber-50 hover:text-slate-900"
                          title="수정"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteItem(item.id)}
                          className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="삭제"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <h3 className="mt-3 text-lg font-bold leading-snug text-slate-900">
                  {item.title}
                </h3>
                {item.subtitle && (
                  <p className="mt-1 font-serif text-xs italic text-slate-500">
                    {item.subtitle}
                  </p>
                )}

                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {item.summary}
                </p>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(item.tags || []).map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSelectedTag(tag)}
                        className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-amber-100 hover:text-amber-900"
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    {isTtsSupported() && (
                      <button
                        type="button"
                        onClick={() => handleToggleSpeak(item)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                          speakingId === item.id
                            ? 'border-amber-400 bg-amber-100 text-amber-950'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400 hover:bg-amber-50'
                        }`}
                        title={speakingId === item.id ? '읽기 중지' : '음성으로 듣기 (TTS)'}
                      >
                        {speakingId === item.id ? (
                          <>
                            <Square className="h-3 w-3 fill-current" />
                            <span>중지</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3.5 w-3.5 text-amber-600" />
                            <span>듣기</span>
                          </>
                        )}
                      </button>
                    )}

                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-amber-400 hover:text-slate-950"
                    >
                      <span>원문/자료 링크</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
