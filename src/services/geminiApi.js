const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

export const GEMINI_API_KEY_STORAGE_KEY = 'ashley_archive_gemini_api_key';

export function getStoredGeminiApiKey() {
  try {
    return localStorage.getItem(GEMINI_API_KEY_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveStoredGeminiApiKey(apiKey) {
  localStorage.setItem(GEMINI_API_KEY_STORAGE_KEY, apiKey.trim());
}

export function removeStoredGeminiApiKey() {
  localStorage.removeItem(GEMINI_API_KEY_STORAGE_KEY);
}

function buildPrompt({ topic, researchItem, generationType }) {
  const researchContext = researchItem
    ? `\n[참고할 기존 연구 자료]\n- 제목: ${researchItem.title}\n- 영문 부제: ${researchItem.subtitle || '없음'}\n- 출처/연도: ${researchItem.source || ''} (${researchItem.year || ''})\n- 요약: ${researchItem.summary || ''}\n- 태그: ${(researchItem.tags || []).join(', ')}\n`
    : '';

  return `당신은 AI 및 AI 활용 영어교수법(English Language Teaching)을 연구하는 대학교수의 콘텐츠 기획 어시스턴트입니다.
아래 요청에 맞춰 한국어로 품격 있고 실용적인 초고를 작성해 주세요.

[생성 유형]
${generationType}

[주제/키워드]
${topic || 'AI 활용 영어교수법'}
${researchContext}
반드시 아래 JSON 형식으로만 응답해 주세요 (마크다운 코드블록 없이 순수 JSON만 출력):
{
  "title": "콘텐츠 제목 (간결하고 매력적으로)",
  "category": "유형에 맞는 짧은 카테고리명 (예: 신문 칼럼 / 에세이, 교수법 워크숍 / 강의안, 연구 요약 / SNS 홍보)",
  "summary": "핵심 메시지를 담은 1~2문장 요약",
  "body": "구체적인 아이디어 목록, 목차, 또는 본문 초고 (줄바꿈 포함)"
}`;
}

function parseGeminiJson(rawText) {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    return {
      title: String(parsed.title || '').trim(),
      category: String(parsed.category || '').trim(),
      summary: String(parsed.summary || '').trim(),
      body: String(parsed.body || '').trim(),
    };
  } catch {
    return {
      title: '',
      category: '',
      summary: '',
      body: rawText.trim(),
    };
  }
}

export async function generateContentDraft({ apiKey, topic, researchItem, generationType }) {
  const trimmedKey = (apiKey || '').trim();
  if (!trimmedKey) {
    throw new Error('Gemini API 키가 설정되지 않았습니다. 상단의 [AI 설정(API 키)] 버튼에서 키를 먼저 저장해 주세요.');
  }

  let response;
  try {
    response = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(trimmedKey)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: buildPrompt({ topic, researchItem, generationType }) }],
          },
        ],
        generationConfig: {
          temperature: 0.7,
        },
      }),
    });
  } catch {
    throw new Error('네트워크 연결에 실패했습니다. 인터넷 연결 상태를 확인한 뒤 다시 시도해 주세요.');
  }

  if (!response.ok) {
    let errorDetail = '';
    try {
      const errJson = await response.json();
      errorDetail = errJson?.error?.message || '';
    } catch {
      errorDetail = '';
    }

    if (response.status === 400 || response.status === 401 || response.status === 403) {
      throw new Error(
        `API 키가 올바르지 않거나 권한이 없습니다. [AI 설정(API 키)]에서 키를 다시 확인해 주세요.${errorDetail ? ` (${errorDetail})` : ''}`
      );
    }
    if (response.status === 429) {
      throw new Error(
        '무료 호출 한도(Rate Limit)를 초과했습니다. 잠시(약 1분) 기다린 후 다시 시도해 주세요.'
      );
    }
    if (response.status === 404) {
      throw new Error(
        `요청한 모델(${GEMINI_MODEL})을 찾을 수 없습니다. API 키와 모델 사용 가능 여부를 확인해 주세요.`
      );
    }
    throw new Error(
      `AI 생성 중 오류가 발생했습니다 (오류 코드: ${response.status}).${errorDetail ? ` ${errorDetail}` : ''}`
    );
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('AI가 응답을 생성하지 못했습니다. 주제나 키워드를 조금 다르게 입력해 다시 시도해 주세요.');
  }

  return parseGeminiJson(text);
}
