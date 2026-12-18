import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import Header from './components/Header';
import EnglishPdfReader from './components/EnglishPdfReader';
import ResearchArchive from './components/ResearchArchive';
import ContentStudio from './components/ContentStudio';
import ApiKeyModal from './components/ApiKeyModal';
import { auth, db, googleProvider, ADMIN_EMAIL } from './firebase';
import { INITIAL_RESEARCH_ITEMS, INITIAL_CONTENT_IDEAS } from './data/sampleData';
import { getStoredGeminiApiKey } from './services/geminiApi';

const LEGACY_LIT_RESEARCH_TITLES = new Set([
  '빅토리아 시대 서간문 문화와 디지털 인문학의 접점',
  '버지니아 울프의 『댈러웨이 부인』에 나타난 시간성과 도시 공간',
  '셰익스피어 비극 독백의 인지시학적 접근',
  '현대 영미권 탈식민 서사에 나타난 이중언어와 정체성',
  '학부 영문학 세미나에서의 AI 보조 정독(Close Reading) 교수법',
]);

const LEGACY_LIT_IDEA_TITLES = new Set([
  '[칼럼 초고] AI 시대에 왜 우리는 여전히 19세기 영국 소설을 읽는가',
  '[유튜브/특강 기획] 15분 만에 이해하는 『프랑켄슈타인』과 현대 과학 윤리',
  '[학회 발표 메모] 디지털 아카이브 기반 한국 내 영문학 번역사 정리',
]);

export default function App() {
  const [activeTab, setActiveTab] = useState('archive');
  const [tabHistory, setTabHistory] = useState([]);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [researchItems, setResearchItems] = useState([]);
  const [researchLoading, setResearchLoading] = useState(true);

  const [ideas, setIdeas] = useState([]);
  const [ideasLoading, setIdeasLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState(() => getStoredGeminiApiKey());
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);

  const handleChangeTab = (nextTab) => {
    if (nextTab === activeTab) return;
    setTabHistory((prev) => [...prev, activeTab]);
    setActiveTab(nextTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    if (activeTab !== 'archive') {
      setTabHistory((prev) => [...prev, activeTab]);
      setActiveTab('archive');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoBack = () => {
    if (tabHistory.length === 0) return;
    const prevTab = tabHistory[tabHistory.length - 1];
    setTabHistory((prev) => prev.slice(0, -1));
    setActiveTab(prevTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isAdmin = Boolean(
    user?.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubResearch = onSnapshot(
      collection(db, 'researchItems'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => Number(b.year || 0) - Number(a.year || 0));
        setResearchItems(list);
        setResearchLoading(false);
      },
      (error) => {
        console.error('연구 자료 불러오기 오류:', error);
        setErrorMessage('데이터를 불러오지 못했습니다. Firebase Firestore 보안 규칙을 확인해 주세요.');
        setResearchLoading(false);
      }
    );

    const unsubIdeas = onSnapshot(
      collection(db, 'contentIdeas'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
        setIdeas(list);
        setIdeasLoading(false);
      },
      (error) => {
        console.error('아이디어 불러오기 오류:', error);
        setIdeasLoading(false);
      }
    );

    return () => {
      unsubResearch();
      unsubIdeas();
    };
  }, []);

  const handleLogin = async () => {
    setErrorMessage('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('로그인 오류:', error);
      setErrorMessage('구글 로그인 중 문제가 발생했습니다. 팝업 차단 해제 및 승인된 도메인을 확인해 주세요.');
    }
  };

  const handleLogout = async () => {
    setErrorMessage('');
    await signOut(auth);
  };

  const handleAddResearch = async (payload) => {
    setErrorMessage('');
    try {
      await addDoc(collection(db, 'researchItems'), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('연구 자료 저장 오류:', error);
      setErrorMessage('저장 권한이 없습니다. 관리자 계정 및 Firestore 보안 규칙을 확인해 주세요.');
      throw error;
    }
  };

  const handleUpdateResearch = async (id, payload) => {
    setErrorMessage('');
    try {
      await updateDoc(doc(db, 'researchItems', id), payload);
    } catch (error) {
      console.error('연구 자료 수정 오류:', error);
      setErrorMessage('수정 권한이 없습니다. 관리자 계정 및 Firestore 보안 규칙을 확인해 주세요.');
      throw error;
    }
  };

  const handleDeleteResearch = async (id) => {
    setErrorMessage('');
    try {
      await deleteDoc(doc(db, 'researchItems', id));
    } catch (error) {
      console.error('연구 자료 삭제 오류:', error);
      setErrorMessage('삭제 권한이 없습니다. 관리자 계정 및 Firestore 보안 규칙을 확인해 주세요.');
    }
  };

  const handleSeedResearch = async () => {
    setErrorMessage('');
    try {
      const batch = writeBatch(db);
      let hasChanges = false;

      researchItems.forEach((item) => {
        if (LEGACY_LIT_RESEARCH_TITLES.has(item.title)) {
          batch.delete(doc(db, 'researchItems', item.id));
          hasChanges = true;
        }
      });

      const existingTitles = new Set(researchItems.map((item) => item.title));
      INITIAL_RESEARCH_ITEMS.forEach((item) => {
        if (!existingTitles.has(item.title)) {
          const { id, ...rest } = item;
          const ref = doc(collection(db, 'researchItems'));
          batch.set(ref, { ...rest, createdAt: serverTimestamp() });
          hasChanges = true;
        }
      });

      if (hasChanges) {
        await batch.commit();
      }
    } catch (error) {
      console.error('샘플 연구 자료 등록 오류:', error);
      setErrorMessage('샘플 자료를 저장하지 못했습니다. Firestore 보안 규칙을 확인해 주세요.');
    }
  };

  const handleAddIdea = async (payload) => {
    setErrorMessage('');
    try {
      await addDoc(collection(db, 'contentIdeas'), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('아이디어 저장 오류:', error);
      setErrorMessage('저장 권한이 없습니다. 관리자 계정 및 Firestore 보안 규칙을 확인해 주세요.');
      throw error;
    }
  };

  const handleUpdateIdea = async (id, payload) => {
    setErrorMessage('');
    try {
      await updateDoc(doc(db, 'contentIdeas', id), payload);
    } catch (error) {
      console.error('아이디어 수정 오류:', error);
      setErrorMessage('수정 권한이 없습니다. 관리자 계정 및 Firestore 보안 규칙을 확인해 주세요.');
      throw error;
    }
  };

  const handleDeleteIdea = async (id) => {
    setErrorMessage('');
    try {
      await deleteDoc(doc(db, 'contentIdeas', id));
    } catch (error) {
      console.error('아이디어 삭제 오류:', error);
      setErrorMessage('삭제 권한이 없습니다. 관리자 계정 및 Firestore 보안 규칙을 확인해 주세요.');
    }
  };

  const handleSeedIdeas = async () => {
    setErrorMessage('');
    try {
      const batch = writeBatch(db);
      let hasChanges = false;

      ideas.forEach((item) => {
        if (LEGACY_LIT_IDEA_TITLES.has(item.title)) {
          batch.delete(doc(db, 'contentIdeas', item.id));
          hasChanges = true;
        }
      });

      const existingTitles = new Set(ideas.map((item) => item.title));
      INITIAL_CONTENT_IDEAS.forEach((item) => {
        if (!existingTitles.has(item.title)) {
          const { id, ...rest } = item;
          const ref = doc(collection(db, 'contentIdeas'));
          batch.set(ref, { ...rest, createdAt: serverTimestamp() });
          hasChanges = true;
        }
      });

      if (hasChanges) {
        await batch.commit();
      }
    } catch (error) {
      console.error('샘플 아이디어 등록 오류:', error);
      setErrorMessage('샘플 아이디어를 저장하지 못했습니다. Firestore 보안 규칙을 확인해 주세요.');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800">
      <Header
        activeTab={activeTab}
        onChangeTab={handleChangeTab}
        onGoHome={handleGoHome}
        onGoBack={handleGoBack}
        canGoBack={tabHistory.length > 0}
        user={user}
        isAdmin={isAdmin}
        authLoading={authLoading}
        onLogin={handleLogin}
        onLogout={handleLogout}
        hasApiKey={Boolean(geminiApiKey)}
        onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {errorMessage && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}

        {activeTab === 'archive' ? (
          <div className="space-y-8">
            <EnglishPdfReader />
            <ResearchArchive
              items={researchItems}
              loading={researchLoading}
              isAdmin={isAdmin}
              onAddItem={handleAddResearch}
              onUpdateItem={handleUpdateResearch}
              onDeleteItem={handleDeleteResearch}
              onSeedSample={handleSeedResearch}
            />
          </div>
        ) : (
          <ContentStudio
            ideas={ideas}
            loading={ideasLoading}
            isAdmin={isAdmin}
            researchItems={researchItems}
            hasApiKey={Boolean(geminiApiKey)}
            onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
            onAddIdea={handleAddIdea}
            onUpdateIdea={handleUpdateIdea}
            onDeleteIdea={handleDeleteIdea}
            onSeedSample={handleSeedIdeas}
          />
        )}
      </main>

      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
        onKeyChange={setGeminiApiKey}
      />

      <footer className="border-t-4 border-amber-400 bg-slate-900 py-6 text-center text-xs text-slate-300">
        <p>
          © 2026{' '}
          <span className="font-semibold text-amber-300">
            Prof. Ashley&apos;s AI &amp; English Language Teaching Archive
          </span>{' '}
          · AI &amp; AI-Assisted English Language Teaching
        </p>
      </footer>
    </div>
  );
}
