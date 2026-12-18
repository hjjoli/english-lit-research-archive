export const INITIAL_RESEARCH_ITEMS = [
  {
    id: 'res-1',
    title: 'NotebookLM을 활용한 대학 영어 읽기 및 세미나 수업 설계',
    subtitle: 'Integrating NotebookLM into University English Reading Seminars',
    year: '2026',
    source: 'AI 영어교육 연구 심포지엄',
    type: '학술논문',
    summary:
      '학생들이 전공 영문 아티클과 강의 노트를 NotebookLM에 업로드해 핵심 논점을 구조화하고, 생성된 오디오 오버뷰와 질의응답을 바탕으로 비판적 읽기 능력을 기르는 수업 모델을 제안합니다.',
    tags: ['NotebookLM', 'AI 영어교수법', '비판적 읽기'],
    url: 'https://notebooklm.google.com',
  },
  {
    id: 'res-2',
    title: '생성형 AI 기반 대학생 영어 학술 글쓰기(L2 Writing) 피드백 효과',
    subtitle: 'Effects of Generative AI Feedback on L2 Academic Writing',
    year: '2025',
    source: '멀티미디어언어교육',
    type: '학술논문',
    summary:
      '교수자의 루브릭(Rubric)을 반영한 맞춤형 AI 피드백이 학습자의 문법 정확성, 논리 전개, 자기 수정(Self-revision) 효능감에 미치는 영향을 실증적으로 분석한 연구입니다.',
    tags: ['AI 글쓰기 피드백', 'English Language Teaching', '학술 영작문'],
    url: 'https://scholar.google.com',
  },
  {
    id: 'res-3',
    title: 'EFL 학습자를 위한 프롬프트 리터러시(Prompt Literacy) 교육 프레임워크',
    subtitle: 'A Prompt Literacy Framework for EFL Learners',
    year: '2025',
    source: '한국영어교육학회 학술대회',
    type: '학회발표',
    summary:
      '단순 번역을 넘어 학습자가 자신의 영어 수준과 학습 목표에 맞춰 AI에게 역할·맥락·평가 기준을 지시할 수 있도록 돕는 단계별 프롬프트 설계 교수법을 다룹니다.',
    tags: ['프롬프트 리터러시', 'EFL 교수법', 'AI 리터러시'],
    url: 'https://scholar.google.com',
  },
  {
    id: 'res-4',
    title: '음성 대화형 AI를 활용한 영어 말하기 불안감 감소 및 유창성 향상',
    subtitle: 'Reducing Speaking Anxiety with Conversational Voice AI in EFL',
    year: '2024',
    source: '영어교과교육연구',
    type: '연구자료',
    summary:
      '원어민과 대화할 때 느끼는 학습자의 심리적 부담을 완화하기 위해 음성 AI 롤플레이 과제를 도입하고, 발화량과 유창성 변화를 추적한 수업 사례 연구입니다.',
    tags: ['음성 AI', '영어 말하기', 'AI 영어교수법'],
    url: 'https://scholar.google.com',
  },
  {
    id: 'res-5',
    title: '멀티모달 AI 도구를 활용한 영어 교수자의 맞춤형 수업 자료 제작 워크플로우',
    subtitle: 'Multimodal AI Workflows for English Language Teaching Material Design',
    year: '2026',
    source: '대학영어교육 워크숍 자료집',
    type: '강의자료',
    summary:
      '어휘 수준 조절(Text Leveling), 시각 자료 생성, 형성 평가 문항 자동 출제를 연계하여 영어 교수자가 수업 준비 시간을 단축하고 수준별 개별화 수업을 구현하는 실전 가이드입니다.',
    tags: ['수업 자료 제작', '멀티모달 AI', 'English Language Teaching'],
    url: 'https://scholar.google.com',
  },
];

export const INITIAL_CONTENT_IDEAS = [
  {
    id: 'idea-1',
    title: '[칼럼 초고] AI 번역기 시대, 왜 우리는 여전히 영어를 직접 배우고 가르치는가',
    category: '신문 칼럼 / 에세이',
    status: '초고 작성 중',
    updatedAt: '2026-12-15',
    summary:
      '실시간 통번역 기술이 고도화되는 시대에, AI를 대체재가 아닌 사고 확장 파트너로 삼아 영어 의사소통 역량과 문화적 맥락 이해력을 기르는 새로운 영어교육의 방향을 제안합니다.',
    body: '1. 도입: AI 번역기의 발전과 "영어 공부 무용론"에 대한 질문\n2. 본론 1: 언어를 배운다는 것은 단순 정보 전달이 아닌 사고의 프레임을 넓히는 일\n3. 본론 2: AI를 "대신 써주는 도구"가 아니라 "내 영어 실력을 키워주는 코치"로 쓰는 수업 사례\n4. 결론: AI 시대 영어 교수자의 역할 재정의.',
  },
  {
    id: 'idea-2',
    title: '[교수법 특강 기획] NotebookLM과 생성형 AI로 30분 만에 만드는 맞춤형 영어 수업',
    category: '교수법 워크숍 / 영상',
    status: '아이디어',
    updatedAt: '2026-12-10',
    summary:
      '현직 영어 교사 및 교수자를 대상으로 NotebookLM, 맞춤형 루브릭 프롬프트, 학생 참여형 AI 과제를 한 번에 시연하는 실전 특강 커리큘럼입니다.',
    body: '핵심 구성:\n- 1부: 읽기 자료 3개를 NotebookLM에 넣어 5분 만에 토론 질문과 오디오 브리핑 만들기\n- 2부: 학생 수준(CEFR B1~C1)별 지문 난이도 자동 조절 프롬프트 템플릿\n- 3부: AI 표절 우려를 줄이는 과정 중심(Process-based) 영작문 과제 설계.',
  },
  {
    id: 'idea-3',
    title: '[학회 발표 메모] 대학 교양영어 수업에서의 AI 활용 윤리 및 평가 기준 가이드라인',
    category: '학회 발표',
    status: '검토 완료',
    updatedAt: '2026-12-02',
    summary:
      '학기 초 수업계획서(Syllabus)에 명시할 수 있는 AI 허용 범위 단계별 기준과 학생의 프롬프트 활용 이력 제출 방식에 대한 정리입니다.',
    body: '단계별 기준(안):\n- Level 1 (AI 미사용): 현장 구술 평가 및 교실 내 즉석 에세이\n- Level 2 (아이디어·피드백 보조): 브레인스토밍 및 문법 점검 허용, 프롬프트 로그 첨부\n- Level 3 (협업 제작): AI와 공동 작업 후 비판적 검증 보고서 작성.',
  },
];
