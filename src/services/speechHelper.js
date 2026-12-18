export function isTtsSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isSttSupported() {
  return (
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
  );
}

export function stopSpeaking() {
  if (!isTtsSupported()) return;
  window.speechSynthesis.cancel();
}

export function speakText(text, { lang, onEnd, onError } = {}) {
  if (!isTtsSupported()) {
    onError?.('이 브라우저는 음성 읽기(TTS)를 지원하지 않습니다.');
    return;
  }

  const trimmed = (text || '').trim();
  if (!trimmed) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(trimmed);
  const hasHangul = /[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(trimmed);
  utterance.lang = lang || (hasHangul ? 'ko-KR' : 'en-US');
  utterance.rate = 1.0;

  utterance.onend = () => {
    onEnd?.();
  };
  utterance.onerror = () => {
    onError?.('음성 재생 중 문제가 발생했습니다.');
  };

  window.speechSynthesis.speak(utterance);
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
