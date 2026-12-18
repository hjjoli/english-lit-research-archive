import { useEffect, useRef, useState } from 'react';
import {
  FileUp,
  Volume2,
  Pause,
  Play,
  Square,
  Globe,
  FileText,
  Sparkles,
  Loader2,
  Trash2,
} from 'lucide-react';
import { extractTextFromPdf } from '../services/pdfReader';
import {
  ENGLISH_ACCENTS,
  findBestVoice,
  isTtsSupported,
  pauseSpeaking,
  resumeSpeaking,
  speakLongText,
  stopSpeaking,
} from '../services/speechHelper';

const SAMPLE_ENGLISH_TEXT = `Artificial intelligence is transforming English language teaching by offering personalized feedback and authentic conversational practice. When learners compare American, British, Australian, and New Zealand accents, they develop stronger listening comprehension for global communication.`;

export default function EnglishPdfReader() {
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState('');
  const [pageCount, setPageCount] = useState(0);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState('');

  const [selectedAccent, setSelectedAccent] = useState('en-US');
  const [rate, setRate] = useState(1.0);
  const [voiceStatus, setVoiceStatus] = useState({ voiceName: '', exactMatch: true });

  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(null);

  const fileInputRef = useRef(null);

  useEffect(() => {
    const updateVoiceInfo = () => {
      const { voice, exactMatch } = findBestVoice(selectedAccent);
      setVoiceStatus({
        voiceName: voice ? `${voice.name} (${voice.lang})` : '',
        exactMatch,
      });
    };

    updateVoiceInfo();
    if (isTtsSupported()) {
      window.speechSynthesis.addEventListener('voiceschanged', updateVoiceInfo);
      return () => {
        window.speechSynthesis.removeEventListener('voiceschanged', updateVoiceInfo);
      };
    }
    return undefined;
  }, [selectedAccent]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    stopSpeaking();
    setIsPlaying(false);
    setIsPaused(false);
    setProgress(null);

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.pdf') && !lowerName.endsWith('.txt')) {
      setError('PDF(.pdf) 또는 텍스트(.txt) 파일만 업로드할 수 있습니다.');
      return;
    }

    setExtracting(true);
    setFileName(file.name);
    setPageCount(0);

    try {
      if (lowerName.endsWith('.txt')) {
        const content = await file.text();
        setText(content.trim());
      } else {
        const result = await extractTextFromPdf(file);
        if (!result.text) {
          setError('이 PDF에서 텍스트를 찾지 못했습니다. 스캔된 이미지 PDF가 아닌 텍스트 PDF인지 확인해 주세요.');
          setText('');
        } else {
          setText(result.text);
          setPageCount(result.numPages);
        }
      }
    } catch (err) {
      console.error('파일 읽기 오류:', err);
      setError('PDF 파일을 읽는 중 오류가 발생했습니다. 다른 PDF 파일로 다시 시도해 주세요.');
    } finally {
      setExtracting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handlePlay = () => {
    setError('');
    if (isPlaying && isPaused) {
      resumeSpeaking();
      setIsPaused(false);
      return;
    }

    setIsPlaying(true);
    setIsPaused(false);
    speakLongText(text, {
      lang: selectedAccent,
      rate,
      onProgress: (info) => setProgress(info),
      onEnd: () => {
        setIsPlaying(false);
        setIsPaused(false);
        setProgress(null);
      },
      onError: (msg) => {
        setError(msg);
        setIsPlaying(false);
        setIsPaused(false);
        setProgress(null);
      },
    });
  };

  const handlePause = () => {
    pauseSpeaking();
    setIsPaused(true);
  };

  const handleStop = () => {
    stopSpeaking();
    setIsPlaying(false);
    setIsPaused(false);
    setProgress(null);
  };

  const handleClear = () => {
    handleStop();
    setText('');
    setFileName('');
    setPageCount(0);
    setError('');
  };

  return (
    <section className="rounded-2xl border border-slate-200 border-t-4 border-t-amber-400 bg-white p-6 shadow-sm">
      {/* 상단 제목 & 파일 업로드 버튼 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-amber-300">
            <Volume2 className="h-3.5 w-3.5" />
            English PDF &amp; Text Reader (4 Accents)
          </span>
          <h2 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">
            영어 원문 PDF 업로드 &amp; 4개국 발음 듣기
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            영어 원문 PDF 또는 텍스트를 올리고 <strong>미국·영국·호주·뉴질랜드</strong> 발음을 골라 바로 들어보세요.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt"
            onChange={handleFileChange}
            className="hidden"
            id="english-pdf-upload"
          />
          <button
            type="button"
            onClick={() => {
              handleStop();
              setFileName('sample-elt-passage.txt');
              setPageCount(0);
              setText(SAMPLE_ENGLISH_TEXT);
              setError('');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            <span>예시 영어 지문 넣기</span>
          </button>
          <label
            htmlFor="english-pdf-upload"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-amber-300 shadow-sm transition hover:bg-slate-800"
          >
            {extracting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>PDF 읽는 중...</span>
              </>
            ) : (
              <>
                <FileUp className="h-4 w-4" />
                <span>영어 PDF / TXT 올리기</span>
              </>
            )}
          </label>
        </div>
      </div>

      {/* 업로드 파일 정보 */}
      {fileName && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-xs text-slate-800">
          <div className="flex items-center gap-2 font-medium">
            <FileText className="h-4 w-4 text-amber-700" />
            <span>{fileName}</span>
            {pageCount > 0 && (
              <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                총 {pageCount}페이지 추출됨
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 text-rose-600 hover:underline"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>비우기</span>
          </button>
        </div>
      )}

      {/* 원문 텍스트 입력/확인 창 */}
      <div className="mt-4">
        <textarea
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="오른쪽 위 [영어 PDF / TXT 올리기] 버튼으로 원문 파일을 업로드하거나, 여기에 영어 원문을 직접 붙여넣으세요..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-800 placeholder-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200"
        />
      </div>

      {/* 발음 선택 & 재생 컨트롤 */}
      <div className="mt-4 flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700">
              <Globe className="h-3.5 w-3.5 text-amber-600" />
              발음 선택:
            </span>
            {ENGLISH_ACCENTS.map((accent) => {
              const isSelected = selectedAccent === accent.code;
              return (
                <button
                  key={accent.code}
                  type="button"
                  onClick={() => {
                    setSelectedAccent(accent.code);
                    if (isPlaying) handleStop();
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    isSelected
                      ? 'bg-slate-900 text-amber-300 shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-amber-400 hover:bg-amber-50'
                  }`}
                >
                  <span>{accent.flag}</span>
                  <span>{accent.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">속도:</span>
            {[0.75, 1.0, 1.25].map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => setRate(speed)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  rate === speed
                    ? 'bg-amber-400 text-slate-950'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>

        {/* 음성 팩 안내 및 재생 버튼 */}
        <div className="flex flex-col gap-3 border-t border-slate-200 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-slate-500">
            {voiceStatus.voiceName ? (
              <span>
                현재 연결된 음성: <strong className="text-slate-700">{voiceStatus.voiceName}</strong>
                {!voiceStatus.exactMatch && (
                  <span className="ml-1 text-amber-700">
                    (PC에 해당 국가 음성 팩이 없어 가장 가까운 영어 음성으로 재생됩니다)
                  </span>
                )}
              </span>
            ) : (
              <span>브라우저 기본 영어 음성 엔진으로 재생됩니다.</span>
            )}
          </div>

          {isTtsSupported() ? (
            <div className="flex flex-wrap items-center gap-2">
              {!isPlaying || isPaused ? (
                <button
                  type="button"
                  onClick={handlePlay}
                  disabled={!text.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-amber-300 shadow-sm transition hover:bg-slate-800 disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>{isPaused ? '계속 읽기' : '원문 읽기 시작'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePause}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-amber-300"
                >
                  <Pause className="h-3.5 w-3.5" />
                  <span>일시정지</span>
                </button>
              )}

              {isPlaying && (
                <button
                  type="button"
                  onClick={handleStop}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Square className="h-3 w-3 fill-current" />
                  <span>중지</span>
                </button>
              )}

              {text.trim() && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>초기화</span>
                </button>
              )}
            </div>
          ) : (
            <span className="text-xs text-rose-600">
              이 브라우저는 음성 읽기를 지원하지 않습니다. Chrome 또는 Edge를 이용해 주세요.
            </span>
          )}
        </div>

        {/* 현재 읽고 있는 문장 진행 표시 */}
        {progress && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-slate-800">
            <p className="font-bold text-amber-900">
              🔊 읽는 중 ({progress.current} / {progress.total} 문장)
            </p>
            <p className="mt-1 italic text-slate-700">&ldquo;{progress.chunkText}&rdquo;</p>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}
      </div>
    </section>
  );
}
