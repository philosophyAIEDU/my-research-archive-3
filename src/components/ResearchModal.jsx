import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export default function ResearchModal({ isOpen, onClose, onSave, initialData }) {
  const [title, setTitle] = useState('');
  const [year, setYear] = useState('2026');
  const [journal, setJournal] = useState('');
  const [summary, setSummary] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [url, setUrl] = useState('');

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setYear(initialData.year || '2026');
      setJournal(initialData.journal || '');
      setSummary(initialData.summary || '');
      setTagsInput((initialData.tags || []).join(', '));
      setUrl(initialData.url || '');
    } else {
      setTitle('');
      setYear(String(new Date().getFullYear()));
      setJournal('');
      setSummary('');
      setTagsInput('');
      setUrl('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onSave({
      id: initialData?.id || `res-${Date.now()}`,
      title: title.trim(),
      year: year.trim() || String(new Date().getFullYear()),
      journal: journal.trim() || '연구 자료',
      summary: summary.trim(),
      tags: tags.length > 0 ? tags : ['교육학'],
      url: url.trim() || 'https://scholar.google.com',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-lg rounded-xl border border-[#E5E0D8] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E5E0D8] px-6 py-4">
          <h3 className="font-editorial text-lg font-bold text-[#1E242B]">
            {initialData ? '연구 자료 수정' : '새 연구 자료 추가'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F2EFE9] hover:text-[#1E242B]"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
              논문 / 자료 제목 <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 생성형 AI 기반 형성평가 피드백 모델 연구"
              className="w-full rounded-lg border border-[#D6CFC4] px-3.5 py-2 text-sm text-[#1E242B] focus:border-[#1B365D] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/15"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
                발행연도
              </label>
              <input
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="2026"
                className="w-full rounded-lg border border-[#D6CFC4] px-3.5 py-2 text-sm text-[#1E242B] focus:border-[#1B365D] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/15"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
                학술지 또는 분류
              </label>
              <input
                type="text"
                value={journal}
                onChange={(e) => setJournal(e.target.value)}
                placeholder="예: 한국교육학연구"
                className="w-full rounded-lg border border-[#D6CFC4] px-3.5 py-2 text-sm text-[#1E242B] focus:border-[#1B365D] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/15"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
              핵심 요약 <span className="text-rose-600">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="연구의 목적, 방법, 주요 시사점을 간략히 정리하세요."
              className="w-full rounded-lg border border-[#D6CFC4] px-3.5 py-2 text-sm leading-relaxed text-[#1E242B] focus:border-[#1B365D] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/15"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
              키워드 태그 (쉼표로 구분)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="예: 에듀테크, 형성평가, 학습자주도성"
              className="w-full rounded-lg border border-[#D6CFC4] px-3.5 py-2 text-sm text-[#1E242B] focus:border-[#1B365D] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/15"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
              외부 논문 / Google Drive 링크 URL
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://drive.google.com/..."
              className="w-full rounded-lg border border-[#D6CFC4] px-3.5 py-2 text-sm text-[#1E242B] focus:border-[#1B365D] focus:outline-none focus:ring-2 focus:ring-[#1B365D]/15"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-[#E5E0D8] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#D6CFC4] bg-white px-4 py-2 text-sm font-medium text-[#475569] hover:bg-[#FAF8F5]"
            >
              취소
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1B365D] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#142947]"
            >
              {initialData ? '수정 저장' : '자료 등록'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
