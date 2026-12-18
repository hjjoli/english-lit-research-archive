import {
  BookOpen,
  PenTool,
  GraduationCap,
  LogIn,
  LogOut,
  ShieldCheck,
  User,
  KeyRound,
  Home,
  ArrowLeft,
} from 'lucide-react';

export default function Header({
  activeTab,
  onChangeTab,
  onGoHome,
  onGoBack,
  canGoBack,
  user,
  isAdmin,
  authLoading,
  onLogin,
  onLogout,
  hasApiKey,
  onOpenApiKeyModal,
}) {
  const navItems = [
    { id: 'archive', label: '연구 아카이브', icon: BookOpen },
    { id: 'studio', label: '콘텐츠 아이디어/초고', icon: PenTool },
  ];

  return (
    <header className="sticky top-0 z-30 border-b-4 border-amber-400 bg-slate-900 text-white shadow-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        {/* 사이트 제목 (클릭 시 메인 화면으로 이동) */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-3 text-left transition hover:opacity-90"
          title="메인 화면으로 돌아가기"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-slate-950 shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">
              Prof. Ashley&apos;s AI &amp; English Language Teaching Archive
            </h1>
            <p className="text-xs text-amber-200/90">
              AI 및 AI 활용 영어교수법 연구 아카이브 &amp; 콘텐츠 스튜디오
            </p>
          </div>
        </button>

        {/* 메뉴 탭 & 우측 로그인/권한 영역 */}
        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
          <div className="flex items-center gap-1.5">
            {canGoBack && (
              <button
                type="button"
                onClick={onGoBack}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-amber-400 hover:text-amber-300"
                title="이전 화면으로 돌아가기"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>이전</span>
              </button>
            )}
            {activeTab !== 'archive' && (
              <button
                type="button"
                onClick={onGoHome}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-amber-300 transition hover:border-amber-400 hover:bg-amber-400 hover:text-slate-950"
                title="메인 화면으로 돌아가기"
              >
                <Home className="h-3.5 w-3.5" />
                <span>메인 화면</span>
              </button>
            )}
          </div>

          <nav
            className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800/90 p-1"
            aria-label="주요 메뉴"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-amber-400 text-slate-950 shadow-sm'
                      : 'text-slate-300 hover:bg-slate-700/60 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {authLoading ? (
            <div className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-300">
              로그인 확인 중...
            </div>
          ) : user ? (
            <div className="flex flex-wrap items-center gap-2">
              {isAdmin && (
                <button
                  type="button"
                  onClick={onOpenApiKeyModal}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/60 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-400 hover:text-slate-950"
                  title="Gemini API 키 설정"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>AI 설정(API 키)</span>
                  {hasApiKey && (
                    <span className="h-2 w-2 rounded-full bg-emerald-400" title="API 키 연결됨" />
                  )}
                </button>
              )}
              <div
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                  isAdmin
                    ? 'border-amber-300 bg-amber-400 text-slate-950'
                    : 'border-slate-600 bg-slate-800 text-slate-200'
                }`}
                title={user.email || ''}
              >
                {isAdmin ? (
                  <ShieldCheck className="h-3.5 w-3.5" />
                ) : (
                  <User className="h-3.5 w-3.5" />
                )}
                <span>{isAdmin ? '관리자 모드' : '일반 방문자'}</span>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1 rounded-full border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-amber-400 hover:text-amber-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>로그아웃</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onLogin}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/70 bg-amber-400/15 px-3.5 py-1.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-400 hover:text-slate-950"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>관리자 로그인</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
