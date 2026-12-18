import { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  FileText,
  ShieldCheck,
  Lock,
  Save,
  X,
  Calendar,
  Sparkles,
  KeyRound,
  Wand2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Volume2,
  Square,
  Mic,
  MicOff,
  Undo2,
  ArrowLeft,
} from 'lucide-react';
import { generateContentDraft, getStoredGeminiApiKey } from '../services/geminiApi';
import {
  isTtsSupported,
  isSttSupported,
  speakText,
  stopSpeaking,
  startSpeechRecognition,
} from '../services/speechHelper';

const STATUS_STYLES = {
  아이디어: 'bg-amber-100 text-amber-900 border-amber-300',
  '초고 작성 중': 'bg-slate-900 text-amber-300 border-slate-800',
  '검토 완료': 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const GENERATION_TYPES = [
  '블로그/칼럼 아이디어 3가지',
  '강의안/발표 초고',
  '연구 요약 및 SNS 홍보문',
];

const EMPTY_FORM = {
  title: '',
  category: '신문 칼럼 / 에세이',
  status: '아이디어',
  summary: '',
  body: '',
};

export default function ContentStudio({
  ideas,
  loading,
  isAdmin,
  researchItems,
  hasApiKey,
  onOpenApiKeyModal,
  onAddIdea,
  onUpdateIdea,
  onDeleteIdea,
  onSeedSample,
}) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [previousFormData, setPreviousFormData] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // AI 생성 패널 상태
  const [aiTopic, setAiTopic] = useState('');
  const [selectedResearchId, setSelectedResearchId] = useState('');
  const [generationType, setGenerationType] = useState(GENERATION_TYPES[0]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiSuccess, setAiSuccess] = useState('');

  // TTS / STT 상태
  const [speakingId, setSpeakingId] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [sttLang, setSttLang] = useState('ko-KR');
  const [interimText, setInterimText] = useState('');
  const [sttError, setSttError] = useState('');
  const recognitionRef = useRef(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
      recognitionRef.current?.stop();
    };
  }, []);

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsRecording(false);
    setInterimText('');
  };

  const handleToggleRecording = () => {
    setSttError('');
    if (isRecording) {
      stopRecording();
      return;
    }

    const recognition = startSpeechRecognition({
      lang: sttLang,
      onResult: ({ finalText, interimText: liveText }) => {
        setInterimText(liveText);
        if (finalText) {
          setFormData((prev) => {
            const separator = prev.body && !prev.body.endsWith('\n') && !prev.body.endsWith(' ') ? ' ' : '';
            return {
              ...prev,
              body: `${prev.body}${separator}${finalText.trim()}`,
            };
          });
        }
      },
      onError: (msg) => {
        setSttError(msg);
        setIsRecording(false);
        setInterimText('');
      },
      onEnd: () => {
        setIsRecording(false);
        setInterimText('');
      },
    });

    if (recognition) {
      recognitionRef.current = recognition;
      setIsRecording(true);
    }
  };

  const handleToggleSpeak = (idea) => {
    if (speakingId === idea.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }

    const textToRead = `${idea.title}. ${idea.summary || ''} ${idea.body || ''}`;
    setSpeakingId(idea.id);
    speakText(textToRead, {
      onEnd: () => setSpeakingId(null),
      onError: () => setSpeakingId(null),
    });
  };

  const openCreateForm = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setPreviousFormData(null);
    setAiError('');
    setAiSuccess('');
    setIsFormOpen(true);
  };

  const openEditForm = (idea) => {
    const initial = {
      title: idea.title || '',
      category: idea.category || '신문 칼럼 / 에세이',
      status: idea.status || '아이디어',
      summary: idea.summary || '',
      body: idea.body || '',
    };
    setEditingId(idea.id);
    setFormData(initial);
    setPreviousFormData(initial);
    setAiError('');
    setAiSuccess('');
    setIsFormOpen(true);
  };

  const closeForm = () => {
    stopRecording();
    setIsFormOpen(false);
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setPreviousFormData(null);
    setAiError('');
    setAiSuccess('');
    setSttError('');
  };

  const handleUndoForm = () => {
    if (previousFormData) {
      setFormData(previousFormData);
    } else {
      setFormData(EMPTY_FORM);
    }
    setAiSuccess('');
  };

  const handleGenerateWithAI = async () => {
    setAiError('');
    setAiSuccess('');

    const apiKey = getStoredGeminiApiKey();
    if (!apiKey) {
      setAiError('먼저 [AI 설정(API 키)] 버튼에서 Gemini API 키를 입력해 주세요.');
      onOpenApiKeyModal();
      return;
    }

    const selectedResearch = (researchItems || []).find(
      (item) => item.id === selectedResearchId
    );

    if (!aiTopic.trim() && !selectedResearch) {
      setAiError('주제/키워드를 입력하거나 참고할 기존 연구 자료를 선택해 주세요.');
      return;
    }

    setAiLoading(true);
    try {
      const result = await generateContentDraft({
        apiKey,
        topic: aiTopic.trim(),
        researchItem: selectedResearch,
        generationType,
      });

      setPreviousFormData(formData);
      setFormData((prev) => ({
        ...prev,
        title: result.title || prev.title || `[AI 초고] ${aiTopic.trim() || selectedResearch?.title}`,
        category: result.category || prev.category,
        summary: result.summary || prev.summary,
        body: result.body || prev.body,
      }));
      setAiSuccess('AI가 초고를 생성해 아래 입력칸에 채웠습니다. 내용을 다듬은 뒤 [Firestore에 저장]을 눌러 주세요!');
    } catch (error) {
      setAiError(error.message || 'AI 생성 중 오류가 발생했습니다.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    const today = new Date().toISOString().slice(0, 10);
    setSubmitting(true);
    try {
      if (editingId) {
        await onUpdateIdea(editingId, {
          ...formData,
          updatedAt: today,
        });
      } else {
        await onAddIdea({
          ...formData,
          updatedAt: today,
        });
      }
      closeForm();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* 권한 안내 배너 */}
      {isAdmin ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-slate-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">관리자 로그인 상태 (Firebase 실시간 저장 &amp; AI 보조)</p>
              <p className="mt-0.5 text-xs text-slate-700">
                새 글을 추가하거나 AI로 초고를 생성해 Firebase Firestore에 영구 저장할 수 있습니다.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenApiKeyModal}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-sm transition hover:border-slate-900 sm:self-center"
          >
            <KeyRound className="h-3.5 w-3.5 text-amber-600" />
            <span>AI 설정(API 키)</span>
            {hasApiKey ? (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                API 키 연결됨
              </span>
            ) : (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                미연결
              </span>
            )}
          </button>
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
          <div>
            <p className="font-semibold">공개 열람 전용 모드</p>
            <p className="mt-0.5 text-xs text-slate-500">
              현재는 열람만 가능합니다. 상단 오른쪽의 <strong>관리자 로그인</strong> 버튼으로 지정된 구글 계정에 로그인하면 글을 작성·수정·삭제할 수 있습니다.
            </p>
          </div>
        </div>
      )}

      {/* 상단 바 */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 border-t-4 border-t-slate-900 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-amber-900">
            <FileText className="h-3.5 w-3.5 text-amber-700" />
            Content Ideas &amp; Drafts
          </span>
          <h2 className="mt-2 text-2xl font-bold text-slate-900">콘텐츠 아이디어 / 초고</h2>
          <p className="mt-1 text-sm text-slate-600">
            에세이, 칼럼, 대중 강연, 학회 발표 아이디어를 기록하고 AI 보조 기능으로 초고를 다듬는 작업 공간입니다.
          </p>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSeedSample}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-sm font-semibold text-amber-900 transition hover:bg-amber-100"
            >
              <Sparkles className="h-4 w-4 text-amber-600" />
              <span>기본 샘플 채우기</span>
            </button>
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
            >
              <Plus className="h-4 w-4 text-amber-400" />
              <span>새 아이디어/초고 추가</span>
            </button>
          </div>
        )}
      </div>

      {/* 관리자 전용 작성 / 수정 폼 + AI 생성 패널 */}
      {isAdmin && isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-300 bg-white p-6 shadow-md"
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
                {editingId ? '아이디어/초고 수정하기' : '새 아이디어/초고 작성하기'}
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

          {/* AI 생성 패널 */}
          <div className="space-y-4 rounded-2xl border border-amber-300 bg-gradient-to-br from-slate-900 to-slate-800 p-5 text-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400 text-slate-950">
                  <Wand2 className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">
                    AI 아이디어 / 초고 자동 생성 (gemini-3.5-flash-lite)
                  </h4>
                  <p className="text-[11px] text-amber-200/90">
                    주제와 기존 연구 자료를 고르면 아래 초고 입력칸을 자동으로 채워드립니다.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenApiKeyModal}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-400/50 bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-amber-400 hover:text-slate-950"
              >
                <KeyRound className="h-3 w-3" />
                <span>{hasApiKey ? 'API 키 연결됨' : 'API 키 설정하기'}</span>
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-amber-200">
                  1. 주제 / 키워드 입력
                </label>
                <input
                  type="text"
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  placeholder="예: AI 활용 영어 글쓰기 피드백 수업 사례"
                  className="w-full rounded-xl border border-slate-600 bg-slate-950/60 px-3.5 py-2 text-sm text-white placeholder-slate-400 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-amber-200">
                  2. 기존 연구 자료 참고 (선택)
                </label>
                <select
                  value={selectedResearchId}
                  onChange={(e) => setSelectedResearchId(e.target.value)}
                  className="w-full rounded-xl border border-slate-600 bg-slate-950/60 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                >
                  <option value="">선택 안 함 (주제만 사용)</option>
                  {(researchItems || []).map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-amber-200">
                  3. 생성 유형 선택
                </label>
                <select
                  value={generationType}
                  onChange={(e) => setGenerationType(e.target.value)}
                  className="w-full rounded-xl border border-slate-600 bg-slate-950/60 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                >
                  {GENERATION_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {aiError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-400/50 bg-rose-950/70 px-3.5 py-2.5 text-xs text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                <span>{aiError}</span>
              </div>
            )}

            {aiSuccess && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-400/50 bg-emerald-950/70 px-3.5 py-2.5 text-xs text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                <span>{aiSuccess}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleGenerateWithAI}
                disabled={aiLoading}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-amber-300 disabled:opacity-60"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>AI가 초고를 작성 중입니다...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4" />
                    <span>AI로 생성하기</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 초고 입력칸 */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                제목 *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="예: [에세이] AI 활용 영어 수업에서의 과정 중심 글쓰기"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                콘텐츠 유형
              </label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="예: 신문 칼럼, 대중 강연, 학회 발표"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                진행 상태
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200"
              >
                <option value="아이디어">아이디어</option>
                <option value="초고 작성 중">초고 작성 중</option>
                <option value="검토 완료">검토 완료</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                한 줄 요약
              </label>
              <input
                type="text"
                value={formData.summary}
                onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                placeholder="이 글이나 강연에서 전달하고 싶은 핵심 메시지를 적어주세요."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label className="block text-xs font-semibold text-slate-700">
                  본문 메모 / 목차 초고
                </label>

                {isSttSupported() && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <select
                      value={sttLang}
                      onChange={(e) => setSttLang(e.target.value)}
                      disabled={isRecording}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-slate-900 focus:outline-none disabled:opacity-60"
                      title="음성 인식 언어 선택"
                    >
                      <option value="ko-KR">한국어 (KO)</option>
                      <option value="en-US">영어 (EN)</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleToggleRecording}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition ${
                        isRecording
                          ? 'bg-rose-600 text-white shadow-sm hover:bg-rose-700'
                          : 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                      }`}
                    >
                      {isRecording ? (
                        <>
                          <MicOff className="h-3.5 w-3.5 animate-pulse" />
                          <span>녹음 중지</span>
                        </>
                      ) : (
                        <>
                          <Mic className="h-3.5 w-3.5 text-amber-600" />
                          <span>음성으로 받아적기 (STT)</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {isRecording && (
                <div className="mb-2 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                  <span className="h-2 w-2 animate-ping rounded-full bg-rose-600" />
                  <span>
                    마이크로 말씀하시면 본문에 바로 입력됩니다
                    {interimText ? `: "${interimText}"` : '...'}
                  </span>
                </div>
              )}

              {sttError && (
                <div className="mb-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {sttError}
                </div>
              )}

              <textarea
                rows={7}
                value={formData.body}
                onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                placeholder="구체적인 목차, 인용구, 아이디어 메모를 자유롭게 적거나 [음성으로 받아적기] 버튼을 눌러 말해보세요."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200"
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-amber-300 shadow-sm hover:bg-slate-800 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>{submitting ? '저장 중...' : editingId ? '수정 저장' : 'Firestore에 저장'}</span>
            </button>
          </div>
        </form>
      )}

      {/* 로딩 / 빈 상태 / 목록 */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Firebase에서 콘텐츠 아이디어 목록을 불러오는 중입니다...
        </div>
      ) : ideas.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-700">등록된 아이디어/초고가 없습니다.</p>
          <p className="mt-1 text-sm text-slate-500">
            {isAdmin
              ? '아래 버튼을 눌러 기본 샘플 아이디어 3건을 바로 채우거나, 새 글을 작성해 보세요.'
              : '관리자가 콘텐츠 아이디어를 등록하면 이곳에 표시됩니다.'}
          </p>
          {isAdmin && (
            <button
              type="button"
              onClick={onSeedSample}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-amber-300 shadow-sm transition hover:bg-slate-800"
            >
              <Sparkles className="h-4 w-4" />
              <span>기본 샘플 아이디어 3건 불러오기</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {ideas.map((idea) => {
            const statusClass =
              STATUS_STYLES[idea.status] || 'bg-slate-100 text-slate-700 border-slate-200';
            return (
              <article
                key={idea.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-amber-400"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`rounded-full border px-2.5 py-0.5 font-semibold ${statusClass}`}>
                        {idea.status}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
                        {idea.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Calendar className="h-3.5 w-3.5" />
                        {idea.updatedAt}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{idea.title}</h3>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {isTtsSupported() && (
                      <button
                        type="button"
                        onClick={() => handleToggleSpeak(idea)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                          speakingId === idea.id
                            ? 'border-amber-400 bg-amber-100 text-amber-950'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400 hover:bg-amber-50'
                        }`}
                        title={speakingId === idea.id ? '읽기 중지' : '음성으로 듣기 (TTS)'}
                      >
                        {speakingId === idea.id ? (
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

                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditForm(idea)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-amber-400 hover:bg-amber-50 hover:text-slate-900"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>수정</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteIdea(idea.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:border-rose-300 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>삭제</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {idea.summary && (
                  <p className="mt-3 text-sm font-medium text-slate-700">{idea.summary}</p>
                )}

                {idea.body && (
                  <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 font-sans text-sm leading-relaxed text-slate-600">
                    {idea.body}
                  </pre>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
