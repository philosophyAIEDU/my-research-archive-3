import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  ExternalLink,
  Pencil,
  Trash2,
  Tag,
  BookMarked,
  Database,
  Loader2,
} from 'lucide-react';
import ResearchModal from './ResearchModal';

export default function ResearchArchiveTab({
  items,
  loading,
  isAdmin,
  onSaveItem,
  onDeleteItem,
  onSeedSampleData,
  seeding,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('전체');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const allTags = useMemo(() => {
    const tagSet = new Set();
    items.forEach((item) => {
      (item.tags || []).forEach((tag) => tagSet.add(tag));
    });
    return ['전체', ...Array.from(tagSet)];
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesTag =
        selectedTag === '전체' || (item.tags || []).includes(selectedTag);
      if (!matchesTag) return false;

      if (!query) return true;
      return (
        (item.title || '').toLowerCase().includes(query) ||
        (item.summary || '').toLowerCase().includes(query) ||
        (item.journal || '').toLowerCase().includes(query) ||
        (item.tags || []).some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [items, searchQuery, selectedTag]);

  const handleSave = async (savedItem) => {
    await onSaveItem(savedItem);
  };

  const handleDelete = async (id) => {
    if (window.confirm('이 연구 자료를 아카이브에서 삭제하시겠습니까?')) {
      await onDeleteItem(id);
    }
  };

  const openAddModal = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  return (
    <section className="space-y-6">
      {/* Intro & Action Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E0D8] pb-5 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9A6B2F]">
            <BookMarked className="h-3.5 w-3.5" />
            Research Archive
          </span>
          <h2 className="font-editorial mt-1 text-2xl font-bold text-[#1E242B]">
            교육학 문헌 및 연구 아카이브
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            핵심 논문 요약과 키워드를 체계적으로 정리하고 원문 링크를 보관합니다.
          </p>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            {items.length === 0 && (
              <button
                type="button"
                onClick={onSeedSampleData}
                disabled={seeding}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[#9A6B2F] bg-[#FFFBEB] px-4 py-2.5 text-sm font-semibold text-[#92400E] shadow-xs transition hover:bg-[#FEF3C7] disabled:opacity-60"
              >
                {seeding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Database className="h-4 w-4" />
                )}
                <span>샘플 연구 데이터 3개 한 번에 채우기</span>
              </button>
            )}

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#142947]"
            >
              <Plus className="h-4 w-4" />
              <span>새 연구 자료 추가</span>
            </button>
          </div>
        )}
      </div>

      {/* Search & Tag Filter */}
      <div className="space-y-3 rounded-xl border border-[#E5E0D8] bg-white p-4 shadow-xs">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="논문 제목, 요약, 학술지 또는 키워드로 검색하세요..."
            className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] py-2.5 pr-4 pl-10 text-sm text-[#1E242B] placeholder:text-[#94A3B8] focus:border-[#1B365D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B365D]/15"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-[#64748B]">
            <Tag className="h-3.5 w-3.5" />
            주제 필터:
          </span>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                selectedTag === tag
                  ? 'bg-[#1B365D] text-white shadow-xs'
                  : 'bg-[#F2EFE9] text-[#475569] hover:bg-[#E5E0D8] hover:text-[#1E242B]'
              }`}
            >
              {tag === '전체' ? '전체' : `#${tag}`}
            </button>
          ))}
        </div>
      </div>

      {/* Loading / Empty / Research Cards */}
      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-[#E5E0D8] bg-white/80 py-16 text-sm text-[#64748B]">
          <Loader2 className="h-5 w-5 animate-spin text-[#1B365D]" />
          <span>연구 자료를 불러오는 중입니다...</span>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D6CFC4] bg-white/60 py-16 text-center">
          <p className="font-editorial text-base font-medium text-[#475569]">
            아직 등록된 연구 자료가 없습니다.
          </p>
          <p className="mt-1 text-sm text-[#94A3B8]">
            {isAdmin
              ? '상단의 [샘플 연구 데이터 3개 한 번에 채우기] 또는 [새 연구 자료 추가] 버튼을 눌러 시작해 보세요.'
              : '관리자가 연구 자료를 등록하면 이곳에 실시간으로 표시됩니다.'}
          </p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D6CFC4] bg-white/60 py-16 text-center">
          <p className="font-editorial text-base font-medium text-[#475569]">
            조건에 맞는 연구 자료가 없습니다.
          </p>
          <p className="mt-1 text-sm text-[#94A3B8]">
            검색어를 바꾸거나 다른 주제 태그를 선택해 보세요.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-[#E5E0D8] bg-white p-6 shadow-xs transition hover:border-[#C9C1B4] hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-md bg-[#F2EFE9] px-2.5 py-1 text-xs font-semibold text-[#1B365D]">
                    {item.year ? `${item.year} · ` : ''}
                    {item.journal}
                  </span>

                  {isAdmin && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="rounded-md p-1.5 text-[#64748B] transition hover:bg-[#F2EFE9] hover:text-[#1B365D]"
                        title="수정"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="rounded-md p-1.5 text-[#64748B] transition hover:bg-rose-50 hover:text-rose-600"
                        title="삭제"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                <h3 className="font-editorial mt-3 text-lg leading-snug font-bold text-[#1E242B]">
                  {item.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                  {item.summary}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F2EFE9] pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {(item.tags || []).map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedTag(tag)}
                      className="rounded-md bg-[#FAF8F5] px-2 py-0.5 text-xs font-medium text-[#64748B] ring-1 ring-[#E5E0D8] transition hover:bg-[#E7ECEF] hover:text-[#1B365D]"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B365D] hover:underline"
                >
                  <span>원문 / 자료 보기</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      <ResearchModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        initialData={editingItem}
      />
    </section>
  );
}
