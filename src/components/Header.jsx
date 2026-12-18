import React from 'react';
import {
  BookOpen,
  FileText,
  GraduationCap,
  LogIn,
  LogOut,
  ShieldCheck,
  User,
} from 'lucide-react';

export default function Header({
  activeTab,
  setActiveTab,
  user,
  isAdmin,
  authLoading,
  onLogin,
  onLogout,
  archiveCount,
  ideasCount,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E0D8] bg-[#FAF8F5]/95 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
          {/* Brand */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1B365D] text-[#FAF8F5] shadow-sm">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-editorial text-lg font-bold tracking-tight text-[#1E242B] sm:text-xl">
                  교육학 연구 아카이브 &amp; 아이디어 노트
                </h1>
                <p className="text-xs text-[#64748B]">
                  Pedagogy Research Archive &amp; Editorial Workspace
                </p>
              </div>
            </div>

            {/* Mobile Auth Button */}
            <div className="md:hidden">
              {user ? (
                <button
                  type="button"
                  onClick={onLogout}
                  disabled={authLoading}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D6CFC4] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] hover:border-[#1B365D]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>로그아웃</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onLogin}
                  disabled={authLoading}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#1B365D] bg-[#1B365D] px-3 py-1.5 text-xs font-medium text-white shadow-sm"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Google 로그인</span>
                </button>
              )}
            </div>
          </div>

          {/* Navigation + Desktop Auth Controls */}
          <div className="flex items-center justify-between gap-4">
            <nav
              aria-label="주요 메뉴"
              className="flex w-full rounded-lg border border-[#E5E0D8] bg-[#F2EFE9] p-1 md:w-auto"
            >
              <button
                type="button"
                onClick={() => setActiveTab('archive')}
                className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition md:flex-initial ${
                  activeTab === 'archive'
                    ? 'bg-white text-[#1B365D] shadow-sm'
                    : 'text-[#64748B] hover:text-[#1E242B]'
                }`}
              >
                <BookOpen className="h-4 w-4" />
                <span>연구 아카이브</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                    activeTab === 'archive'
                      ? 'bg-[#E7ECEF] text-[#1B365D]'
                      : 'bg-[#E5E0D8] text-[#475569]'
                  }`}
                >
                  {archiveCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('ideas')}
                className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition md:flex-initial ${
                  activeTab === 'ideas'
                    ? 'bg-white text-[#1B365D] shadow-sm'
                    : 'text-[#64748B] hover:text-[#1E242B]'
                }`}
              >
                <FileText className="h-4 w-4" />
                <span>콘텐츠 아이디어</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                    activeTab === 'ideas'
                      ? 'bg-[#E7ECEF] text-[#1B365D]'
                      : 'bg-[#E5E0D8] text-[#475569]'
                  }`}
                >
                  {ideasCount}
                </span>
              </button>
            </nav>

            {/* Desktop Auth */}
            <div className="hidden items-center gap-2.5 md:flex">
              {user ? (
                <>
                  <div
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                      isAdmin
                        ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                        : 'bg-slate-100 text-slate-700 ring-1 ring-slate-200'
                    }`}
                    title={user.email}
                  >
                    {isAdmin ? (
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <User className="h-3.5 w-3.5 text-slate-500" />
                    )}
                    <span className="max-w-[160px] truncate">{user.email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onLogout}
                    disabled={authLoading}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D6CFC4] bg-white px-3.5 py-2 text-xs font-semibold text-[#475569] transition hover:border-[#1B365D] hover:text-[#1B365D]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>로그아웃</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onLogin}
                  disabled={authLoading}
                  className="inline-flex items-center gap-2 rounded-full border border-[#1B365D] bg-[#1B365D] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#142947] disabled:opacity-60"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>{authLoading ? '로그인 중...' : 'Google 로그인'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
