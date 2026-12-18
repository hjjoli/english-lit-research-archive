import { BookOpen, PenTool, GraduationCap, LogIn, LogOut, ShieldCheck, User } from 'lucide-react';

export default function Header({
  activeTab,
  onChangeTab,
  user,
  isAdmin,
  authLoading,
  onLogin,
  onLogout,
}) {
  const navItems = [
    { id: 'archive', label: '연구 아카이브', icon: BookOpen },
    { id: 'studio', label: '콘텐츠 아이디어/초고', icon: PenTool },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        {/* 사이트 제목 */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              Prof. Ashley&apos;s AI &amp; English Language Teaching Archive
            </h1>
            <p className="text-xs text-slate-500">
              AI 및 AI 활용 영어교수법 연구 아카이브 &amp; 콘텐츠 스튜디오
            </p>
          </div>
        </div>

        {/* 메뉴 탭 & 우측 로그인/권한 영역 */}
        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
          <nav className="flex items-center gap-1 rounded-xl bg-slate-100 p-1" aria-label="주요 메뉴">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-white text-indigo-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {authLoading ? (
            <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500">
              로그인 확인 중...
            </div>
          ) : user ? (
            <div className="flex items-center gap-2">
              <div
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${
                  isAdmin
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-slate-100 text-slate-700'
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
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>로그아웃</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onLogin}
              className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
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
