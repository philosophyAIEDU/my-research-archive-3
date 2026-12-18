import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ResearchArchiveTab from './components/ResearchArchiveTab';
import ContentIdeasTab from './components/ContentIdeasTab';
import { INITIAL_RESEARCH_ITEMS, INITIAL_IDEA_ITEMS } from './data/sampleData';

const STORAGE_KEYS = {
  ARCHIVE: 'pedagogy_archive_items_v1',
  IDEAS: 'pedagogy_idea_items_v1',
};

function loadInitialState(key, fallback) {
  try {
    const saved = window.localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to initial sample data if localStorage is unavailable
  }
  return fallback;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('archive');
  const [isAdmin, setIsAdmin] = useState(false);

  const [researchItems, setResearchItems] = useState(() =>
    loadInitialState(STORAGE_KEYS.ARCHIVE, INITIAL_RESEARCH_ITEMS)
  );
  const [ideaItems, setIdeaItems] = useState(() =>
    loadInitialState(STORAGE_KEYS.IDEAS, INITIAL_IDEA_ITEMS)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.ARCHIVE,
        JSON.stringify(researchItems)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [researchItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.IDEAS, JSON.stringify(ideaItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [ideaItems]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#1E242B]">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isAdmin={isAdmin}
        setIsAdmin={setIsAdmin}
        archiveCount={researchItems.length}
        ideasCount={ideaItems.length}
      />

      {isAdmin && (
        <div className="border-b border-amber-200 bg-amber-50/90 px-4 py-2 text-center text-xs font-medium text-amber-900">
          데모 관리자 모드가 활성화되었습니다. 자료를 추가·수정·삭제하면 현재 브라우저(localStorage)에 자동 저장됩니다.
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === 'archive' ? (
          <ResearchArchiveTab
            items={researchItems}
            setItems={setResearchItems}
            isAdmin={isAdmin}
          />
        ) : (
          <ContentIdeasTab
            items={ideaItems}
            setItems={setIdeaItems}
            isAdmin={isAdmin}
          />
        )}
      </main>

      <footer className="border-t border-[#E5E0D8] bg-[#F2EFE9]/60 py-6 text-center text-xs text-[#64748B]">
        <p className="font-editorial font-medium text-[#475569]">
          교육학 연구 아카이브 &amp; 아이디어 노트
        </p>
        <p className="mt-1">
          샘플 데이터 기반 데모 버전 · 변경사항은 현재 브라우저에 저장됩니다.
        </p>
      </footer>
    </div>
  );
}
