export const ENGLISH_ACCENTS = [
  { code: 'en-US', label: '미국 발음', shortLabel: 'US', flag: '🇺🇸' },
  { code: 'en-GB', label: '영국 발음', shortLabel: 'UK', flag: '🇬🇧' },
  { code: 'en-AU', label: '호주 발음', shortLabel: 'AU', flag: '🇦🇺' },
  { code: 'en-NZ', label: '뉴질랜드 발음', shortLabel: 'NZ', flag: '🇳🇿' },
];

let activeSessionId = 0;

export function isTtsSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isSttSupported() {
  return (
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
  );
}

export function getVoices() {
  if (!isTtsSupported()) return [];
  return window.speechSynthesis.getVoices() || [];
}

export function findBestVoice(targetLang) {
  const voices = getVoices();
  if (voices.length === 0) return { voice: null, exactMatch: false };

  const normalized = targetLang.toLowerCase();
  const exact = voices.find((v) => v.lang.toLowerCase() === normalized);
  if (exact) return { voice: exact, exactMatch: true };

  const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(normalized));
  if (prefix) return { voice: prefix, exactMatch: true };

  // 뉴질랜드(en-NZ) 음성이 OS에 없을 경우 가장 가까운 호주/영국 영어 순으로 대체
  const fallbacks =
    normalized === 'en-nz'
      ? ['en-au', 'en-gb', 'en-us', 'en']
      : ['en-gb', 'en-us', 'en'];

  for (const fb of fallbacks) {
    const found = voices.find((v) => v.lang.toLowerCase().startsWith(fb));
    if (found) return { voice: found, exactMatch: false };
  }

  return { voice: null, exactMatch: false };
}

export function stopSpeaking() {
  activeSessionId += 1;
  if (!isTtsSupported()) return;
  window.speechSynthesis.cancel();
}

export function pauseSpeaking() {
  if (!isTtsSupported()) return;
  window.speechSynthesis.pause();
}

export function resumeSpeaking() {
  if (!isTtsSupported()) return;
  window.speechSynthesis.resume();
}

export function speakText(text, { lang, rate = 1.0, onEnd, onError } = {}) {
  if (!isTtsSupported()) {
    onError?.('이 브라우저는 음성 읽기(TTS)를 지원하지 않습니다.');
    return;
  }

  const trimmed = (text || '').trim();
  if (!trimmed) return;

  activeSessionId += 1;
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(trimmed);
  const hasHangul = /[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(trimmed);
  const targetLang = lang || (hasHangul ? 'ko-KR' : 'en-US');
  utterance.lang = targetLang;
  utterance.rate = rate;

  if (targetLang.toLowerCase().startsWith('en')) {
    const { voice } = findBestVoice(targetLang);
    if (voice) utterance.voice = voice;
  }

  utterance.onend = () => {
    onEnd?.();
  };
  utterance.onerror = () => {
    onError?.('음성 재생 중 문제가 발생했습니다.');
  };

  window.speechSynthesis.speak(utterance);
}

function splitIntoChunks(text, maxLength = 220) {
  const sentences = text
    .replace(/\r\n/g, '\n')
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks = [];
  let current = '';

  for (const sentence of sentences) {
    if (sentence.length > maxLength) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      const words = sentence.split(/\s+/);
      let part = '';
      for (const word of words) {
        if ((part + ' ' + word).trim().length > maxLength) {
          if (part) chunks.push(part);
          part = word;
        } else {
          part = (part + ' ' + word).trim();
        }
      }
      if (part) chunks.push(part);
    } else if ((current + ' ' + sentence).trim().length > maxLength) {
      if (current) chunks.push(current);
      current = sentence;
    } else {
      current = (current + ' ' + sentence).trim();
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

export function speakLongText(text, { lang = 'en-US', rate = 1.0, onProgress, onEnd, onError } = {}) {
  if (!isTtsSupported()) {
    onError?.('이 브라우저는 음성 읽기(TTS)를 지원하지 않습니다.');
    return;
  }

  const trimmed = (text || '').trim();
  if (!trimmed) {
    onError?.('읽을 영어 원문 텍스트를 먼저 입력하거나 PDF를 업로드해 주세요.');
    return;
  }

  activeSessionId += 1;
  const currentSession = activeSessionId;
  window.speechSynthesis.cancel();

  const chunks = splitIntoChunks(trimmed);
  if (chunks.length === 0) return;

  const { voice } = findBestVoice(lang);
  let index = 0;

  const speakNext = () => {
    if (currentSession !== activeSessionId) return;
    if (index >= chunks.length) {
      onEnd?.();
      return;
    }

    onProgress?.({ current: index + 1, total: chunks.length, chunkText: chunks[index] });

    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    utterance.lang = lang;
    utterance.rate = rate;
    if (voice) utterance.voice = voice;

    utterance.onend = () => {
      if (currentSession !== activeSessionId) return;
      index += 1;
      speakNext();
    };

    utterance.onerror = (event) => {
      if (currentSession !== activeSessionId) return;
      if (event.error === 'interrupted' || event.error === 'canceled') return;
      onError?.('음성 재생 중 오류가 발생했습니다.');
    };

    window.speechSynthesis.speak(utterance);
  };

  speakNext();
}

export function startSpeechRecognition({ lang = 'ko-KR', onResult, onError, onEnd }) {
  if (!isSttSupported()) {
    onError?.('이 브라우저는 음성 인식(STT)을 지원하지 않습니다. Chrome 또는 Edge 브라우저를 이용해 주세요.');
    return null;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();
  recognition.lang = lang;
  recognition.continuous = true;
  recognition.interimResults = true;

  recognition.onresult = (event) => {
    let finalChunk = '';
    let interimChunk = '';

    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalChunk += transcript;
      } else {
        interimChunk += transcript;
      }
    }

    onResult?.({ finalText: finalChunk, interimText: interimChunk });
  };

  recognition.onerror = (event) => {
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      onError?.('마이크 권한이 차단되어 있습니다. 브라우저 주소창 왼쪽의 마이크 권한을 허용해 주세요.');
    } else if (event.error === 'no-speech') {
      onError?.('음성이 감지되지 않았습니다. 마이크에 대고 다시 말씀해 주세요.');
    } else if (event.error !== 'aborted') {
      onError?.('음성 인식 중 오류가 발생했습니다. 다시 시도해 주세요.');
    }
  };

  recognition.onend = () => {
    onEnd?.();
  };

  recognition.start();
  return recognition;
}
