import React, { useMemo, useState, useEffect } from 'react';
import {
  Plus,
  Sparkles,
  Pencil,
  Trash2,
  PenTool,
  Calendar,
  Save,
  X,
  Loader2,
} from 'lucide-react';

const CATEGORIES = ['전체', '강의안', '칼럼', '연구 에세이', '발표자료'];
const STATUS_OPTIONS = ['아이디어', '초고 작성중', '퇴고 완료'];

export default function ContentIdeasTab({
  items,
  loading,
  isAdmin,
  onSaveItem,
  onDeleteItem,
}) {
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [selectedId, setSelectedId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const [draftForm, setDraftForm] = useState({
    id: null,
    title: '',
    category: '강의안',
    status: '아이디어',
    summary: '',
    content: '',
  });

  const filteredItems = useMemo(() => {
    if (selectedCategory === '전체') return items;
    return items.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

  const activeItem = useMemo(() => {
    return (
      filteredItems.find((item) => item.id === selectedId) ||
      filteredItems[0] ||
      null
    );
  }, [filteredItems, selectedId]);

  useEffect(() => {
    if (!isAdmin) {
      setIsEditing(false);
    }
  }, [isAdmin]);

  const startNewIdea = () => {
    setDraftForm({
      id: null,
      title: '',
      category: '강의안',
      status: '아이디어',
      summary: '',
      content: '',
    });
    setIsEditing(true);
  };

  const startEditIdea = (item) => {
    setDraftForm({
      id: item.id,
      title: item.title || '',
      category: item.category || '강의안',
      status: item.status || '아이디어',
      summary: item.summary || '',
      content: item.content || '',
    });
    setIsEditing(true);
  };

  const handleSaveIdea = async (e) => {
    e.preventDefault();
    if (!draftForm.title.trim()) return;

    const today = new Date().toISOString().slice(0, 10);
    const savedId = await onSaveItem({
      id: draftForm.id,
      title: draftForm.title.trim(),
      category: draftForm.category,
      status: draftForm.status,
      updatedAt: today,
      summary: draftForm.summary.trim() || '요약이 아직 작성되지 않았습니다.',
      content: draftForm.content.trim() || '본문 초고를 작성해 주세요.',
    });

    if (savedId) {
      setSelectedId(savedId);
    }
    setSelectedCategory('전체');
    setIsEditing(false);
  };

  const handleDeleteIdea = async (id) => {
    if (window.confirm('이 아이디어/초고를 삭제하시겠습니까?')) {
      await onDeleteItem(id);
      if (selectedId === id) {
        setSelectedId(null);
      }
      setIsEditing(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case '퇴고 완료':
        return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200';
      case '초고 작성중':
        return 'bg-amber-50 text-amber-800 ring-1 ring-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 ring-1 ring-slate-200';
    }
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E0D8] pb-5 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
            <PenTool className="h-3.5 w-3.5" />
            Content Ideas &amp; Drafts
          </span>
          <h2 className="font-editorial mt-1 text-2xl font-bold text-[#1E242B]">
            콘텐츠 아이디어 및 초고 노트
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            강의안, 칼럼, 연구 에세이 아이디어를 기록하고 초고를 다듬는 집필 공간입니다.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* 4교시 오픈 예정 비활성화 버튼 */}
          <button
            type="button"
            disabled
            title="4교시 실습에서 AI API 연동 후 활성화됩니다."
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F1F5F9] px-3.5 py-2.5 text-xs font-semibold text-[#64748B] opacity-80"
          >
            <Sparkles className="h-4 w-4 text-[#9A6B2F]" />
            <span>✨ AI 초고 생성 (4교시 오픈 예정)</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={startNewIdea}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#142947]"
            >
              <Plus className="h-4 w-4" />
              <span>새 아이디어 작성</span>
            </button>
          )}
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => {
              setSelectedCategory(category);
              setIsEditing(false);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              selectedCategory === category
                ? 'bg-[#1B365D] text-white shadow-xs'
                : 'border border-[#E5E0D8] bg-white text-[#475569] hover:bg-[#F2EFE9]'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-[#E5E0D8] bg-white/80 py-16 text-sm text-[#64748B]">
          <Loader2 className="h-5 w-5 animate-spin text-[#1B365D]" />
          <span>콘텐츠 아이디어를 불러오는 중입니다...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left List */}
          <div className="space-y-3 lg:col-span-5">
            {filteredItems.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#D6CFC4] bg-white/60 p-8 text-center text-sm text-[#64748B]">
                {items.length === 0
                  ? '아직 등록된 아이디어가 없습니다.'
                  : '해당 분류에 등록된 아이디어가 없습니다.'}
              </div>
            ) : (
              filteredItems.map((item) => {
                const isSelected = !isEditing && activeItem?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(item.id);
                      setIsEditing(false);
                    }}
                    className={`w-full rounded-xl border p-4 text-left transition ${
                      isSelected
                        ? 'border-[#1B365D] bg-white shadow-md ring-1 ring-[#1B365D]/20'
                        : 'border-[#E5E0D8] bg-white hover:border-[#C9C1B4] hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1B365D]">
                        {item.category}
                      </span>
                      {item.status && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${getStatusBadgeClass(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>
                      )}
                    </div>
                    <h3 className="font-editorial mt-2 text-base font-bold text-[#1E242B]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                      {item.summary || item.content}
                    </p>
                    <div className="mt-3 flex items-center gap-1 text-[11px] text-[#94A3B8]">
                      <Calendar className="h-3 w-3" />
                      <span>최근 수정: {item.updatedAt || '-'}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right Detail or Editor */}
          <div className="lg:col-span-7">
            {isEditing ? (
              <form
                onSubmit={handleSaveIdea}
                className="rounded-xl border border-[#E5E0D8] bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between border-b border-[#E5E0D8] pb-4">
                  <h3 className="font-editorial text-lg font-bold text-[#1E242B]">
                    {draftForm.id ? '아이디어 / 초고 수정' : '새 아이디어 / 초고 작성'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F2EFE9]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-4 space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
                      제목 <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={draftForm.title}
                      onChange={(e) =>
                        setDraftForm((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="아이디어 또는 원고 제목을 입력하세요"
                      className="w-full rounded-lg border border-[#D6CFC4] px-3.5 py-2 text-sm text-[#1E242B] focus:border-[#1B365D] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/15"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
                        콘텐츠 분류
                      </label>
                      <select
                        value={draftForm.category}
                        onChange={(e) =>
                          setDraftForm((prev) => ({ ...prev, category: e.target.value }))
                        }
                        className="w-full rounded-lg border border-[#D6CFC4] bg-white px-3.5 py-2 text-sm text-[#1E242B] focus:border-[#1B365D] focus:outline-none"
                      >
                        {CATEGORIES.filter((c) => c !== '전체').map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
                        진행 상태
                      </label>
                      <select
                        value={draftForm.status}
                        onChange={(e) =>
                          setDraftForm((prev) => ({ ...prev, status: e.target.value }))
                        }
                        className="w-full rounded-lg border border-[#D6CFC4] bg-white px-3.5 py-2 text-sm text-[#1E242B] focus:border-[#1B365D] focus:outline-none"
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
                      핵심 메모 / 요약
                    </label>
                    <input
                      type="text"
                      value={draftForm.summary}
                      onChange={(e) =>
                        setDraftForm((prev) => ({ ...prev, summary: e.target.value }))
                      }
                      placeholder="한 줄로 핵심 주제를 요약해 보세요"
                      className="w-full rounded-lg border border-[#D6CFC4] px-3.5 py-2 text-sm text-[#1E242B] focus:border-[#1B365D] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/15"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
                      본문 초고
                    </label>
                    <textarea
                      rows={10}
                      value={draftForm.content}
                      onChange={(e) =>
                        setDraftForm((prev) => ({ ...prev, content: e.target.value }))
                      }
                      placeholder="여기에 강의안 구성이나 에세이 초고를 자유롭게 작성하세요..."
                      className="w-full rounded-lg border border-[#D6CFC4] px-3.5 py-2.5 text-sm leading-relaxed text-[#1E242B] focus:border-[#1B365D] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/15"
                    />
                  </div>

                  <div className="flex justify-end gap-2 border-t border-[#E5E0D8] pt-4">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="rounded-lg border border-[#D6CFC4] bg-white px-4 py-2 text-sm font-medium text-[#475569] hover:bg-[#FAF8F5]"
                    >
                      취소
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B365D] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#142947]"
                    >
                      <Save className="h-4 w-4" />
                      <span>저장하기</span>
                    </button>
                  </div>
                </div>
              </form>
            ) : activeItem ? (
              <article className="rounded-xl border border-[#E5E0D8] bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F2EFE9] pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-md bg-[#E7ECEF] px-2.5 py-1 text-xs font-semibold text-[#1B365D]">
                      {activeItem.category}
                    </span>
                    {activeItem.status && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusBadgeClass(
                          activeItem.status
                        )}`}
                      >
                        {activeItem.status}
                      </span>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEditIdea(activeItem)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#D6CFC4] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#FAF8F5]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>수정</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteIdea(activeItem.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>삭제</span>
                      </button>
                    </div>
                  )}
                </div>

                <h3 className="font-editorial mt-5 text-xl leading-snug font-bold text-[#1E242B] sm:text-2xl">
                  {activeItem.title}
                </h3>

                <p className="mt-2 flex items-center gap-1.5 text-xs text-[#94A3B8]">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>최근 업데이트: {activeItem.updatedAt || '-'}</span>
                </p>

                {activeItem.summary && (
                  <div className="mt-5 rounded-lg border-l-4 border-[#1B365D] bg-[#FAF8F5] px-4 py-3 text-sm leading-relaxed text-[#334155]">
                    {activeItem.summary}
                  </div>
                )}

                <div className="mt-6 whitespace-pre-line text-sm leading-7 text-[#1E242B] sm:text-[15px]">
                  {activeItem.content}
                </div>
              </article>
            ) : (
              <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-[#D6CFC4] bg-white/60 text-sm text-[#64748B]">
                {isAdmin
                  ? '오른쪽 위 [새 아이디어 작성] 버튼을 눌러 첫 아이디어를 기록해 보세요.'
                  : '등록된 콘텐츠 아이디어가 아직 없습니다.'}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
