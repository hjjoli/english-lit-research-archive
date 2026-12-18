import { useState } from 'react';
import { KeyRound, X, CheckCircle2, Trash2, ExternalLink } from 'lucide-react';
import {
  getStoredGeminiApiKey,
  saveStoredGeminiApiKey,
  removeStoredGeminiApiKey,
} from '../services/geminiApi';

export default function ApiKeyModal({ isOpen, onClose, onKeyChange }) {
  const [inputKey, setInputKey] = useState(() => getStoredGeminiApiKey());
  const [feedback, setFeedback] = useState('');

  if (!isOpen) return null;

  const hasSavedKey = Boolean(getStoredGeminiApiKey());

  const handleSave = (e) => {
    e.preventDefault();
    if (!inputKey.trim()) {
      setFeedback('API 키를 입력해 주세요.');
      return;
    }
    saveStoredGeminiApiKey(inputKey);
    setFeedback('브라우저(localStorage)에 안전하게 저장되었습니다.');
    onKeyChange(inputKey.trim());
  };

  const handleDelete = () => {
    removeStoredGeminiApiKey();
    setInputKey('');
    setFeedback('저장된 API 키가 삭제되었습니다.');
    onKeyChange('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-900">
              <KeyRound className="h-4 w-4" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">AI 설정 (Gemini API 키)</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 현재 연결 상태 배지 */}
        <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
          <span className="font-medium text-slate-600">현재 연결 상태</span>
          {hasSavedKey ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              API 키 연결됨
            </span>
          ) : (
            <span className="rounded-full bg-slate-200 px-2.5 py-0.5 font-semibold text-slate-700">
              미연결
            </span>
          )}
        </div>

        {/* 3단계 발급 안내 */}
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-slate-700">
          <p className="font-bold text-slate-900">
            🔑 Google AI Studio에서 무료 API 키 발급받는 방법 (3단계)
          </p>
          <ol className="mt-1.5 list-inside list-decimal space-y-1">
            <li>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 font-semibold text-slate-900 underline decoration-amber-500 underline-offset-2 hover:text-amber-800"
              >
                Google AI Studio (aistudio.google.com/apikey)
                <ExternalLink className="h-3 w-3" />
              </a>
              에 구글 계정으로 로그인합니다.
            </li>
            <li>
              오른쪽 위 <strong>Create API key(API 키 만들기)</strong> 버튼을 클릭합니다.
            </li>
            <li>
              생성된 키(<code>AIza...</code>로 시작)를 복사해 아래 입력칸에 붙여넣고 저장하세요.
            </li>
          </ol>
          <p className="mt-2 text-[11px] text-slate-500">
            * 입력하신 키는 서버나 GitHub에 저장되지 않고, 오직 교수님의 현재 브라우저(localStorage)에만 저장됩니다.
          </p>
        </div>

        <form onSubmit={handleSave} className="mt-4 space-y-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Gemini API 키
            </label>
            <input
              type="password"
              value={inputKey}
              onChange={(e) => {
                setInputKey(e.target.value);
                setFeedback('');
              }}
              placeholder="AIzaSy..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-200"
            />
          </div>

          {feedback && (
            <p className="text-xs font-medium text-emerald-700">{feedback}</p>
          )}

          <div className="flex items-center justify-between pt-2">
            {hasSavedKey ? (
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>키 삭제</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                닫기
              </button>
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-amber-300 shadow-sm hover:bg-slate-800"
              >
                브라우저에 저장
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
