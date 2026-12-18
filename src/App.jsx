import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { auth, googleProvider, db, ADMIN_EMAIL } from './firebase';
import Header from './components/Header';
import ResearchArchiveTab from './components/ResearchArchiveTab';
import ContentIdeasTab from './components/ContentIdeasTab';
import { INITIAL_RESEARCH_ITEMS } from './data/sampleData';

function sortByCreatedAtDesc(docs) {
  return [...docs].sort((a, b) => {
    const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : a.createdAtMs || 0;
    const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : b.createdAtMs || 0;
    return timeB - timeA;
  });
}

export default function App() {
  const [activeTab, setActiveTab] = useState('archive');
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const [researchItems, setResearchItems] = useState([]);
  const [researchLoading, setResearchLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const [ideaItems, setIdeaItems] = useState([]);
  const [ideasLoading, setIdeasLoading] = useState(true);

  const isAdmin = Boolean(
    user?.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Firestore real-time listener: researches
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'researches'),
      (snapshot) => {
        const docs = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setResearchItems(sortByCreatedAtDesc(docs));
        setResearchLoading(false);
      },
      (error) => {
        console.error('Error listening to researches:', error);
        setResearchLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  // Firestore real-time listener: ideas
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'ideas'),
      (snapshot) => {
        const docs = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setIdeaItems(sortByCreatedAtDesc(docs));
        setIdeasLoading(false);
      },
      (error) => {
        console.error('Error listening to ideas:', error);
        setIdeasLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setAuthError('');
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Google sign-in error:', error);
      setAuthError(
        '로그인에 실패했습니다. Firebase 승인된 도메인 설정 또는 팝업 차단을 확인해 주세요.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    setAuthError('');
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Sign-out error:', error);
    }
  };

  // Researches CRUD
  const handleSaveResearch = async (itemData) => {
    if (!isAdmin) return;
    const isExisting = researchItems.some((item) => item.id === itemData.id);
    const payload = {
      title: itemData.title,
      year: itemData.year,
      journal: itemData.journal,
      summary: itemData.summary,
      tags: itemData.tags,
      url: itemData.url,
    };

    try {
      if (isExisting) {
        await updateDoc(doc(db, 'researches', itemData.id), {
          ...payload,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, 'researches'), {
          ...payload,
          createdAt: serverTimestamp(),
          createdAtMs: Date.now(),
        });
      }
    } catch (error) {
      console.error('Error saving research:', error);
      alert('연구 자료 저장 중 오류가 발생했습니다. Firestore 보안 규칙을 확인해 주세요.');
    }
  };

  const handleDeleteResearch = async (id) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'researches', id));
    } catch (error) {
      console.error('Error deleting research:', error);
      alert('연구 자료 삭제 중 오류가 발생했습니다.');
    }
  };

  const handleSeedSampleData = async () => {
    if (!isAdmin || seeding) return;
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      const samples = INITIAL_RESEARCH_ITEMS.slice(0, 3);
      samples.forEach((sample, index) => {
        const ref = doc(collection(db, 'researches'));
        batch.set(ref, {
          title: sample.title,
          year: sample.year,
          journal: sample.journal,
          summary: sample.summary,
          tags: sample.tags,
          url: sample.url,
          createdAt: serverTimestamp(),
          createdAtMs: Date.now() - index * 1000,
        });
      });
      await batch.commit();
    } catch (error) {
      console.error('Error seeding sample data:', error);
      alert('샘플 데이터 저장 중 오류가 발생했습니다. Firestore 규칙을 확인해 주세요.');
    } finally {
      setSeeding(false);
    }
  };

  // Ideas CRUD
  const handleSaveIdea = async (ideaData) => {
    if (!isAdmin) return null;
    const payload = {
      title: ideaData.title,
      category: ideaData.category,
      status: ideaData.status,
      summary: ideaData.summary,
      content: ideaData.content,
      updatedAt: ideaData.updatedAt,
    };

    try {
      if (ideaData.id) {
        await updateDoc(doc(db, 'ideas', ideaData.id), payload);
        return ideaData.id;
      } else {
        const docRef = await addDoc(collection(db, 'ideas'), {
          ...payload,
          createdAt: serverTimestamp(),
          createdAtMs: Date.now(),
        });
        return docRef.id;
      }
    } catch (error) {
      console.error('Error saving idea:', error);
      alert('아이디어 저장 중 오류가 발생했습니다. Firestore 보안 규칙을 확인해 주세요.');
      return null;
    }
  };

  const handleDeleteIdea = async (id) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'ideas', id));
    } catch (error) {
      console.error('Error deleting idea:', error);
      alert('아이디어 삭제 중 오류가 발생했습니다.');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#1E242B]">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        isAdmin={isAdmin}
        authLoading={authLoading}
        onLogin={handleLogin}
        onLogout={handleLogout}
        archiveCount={researchItems.length}
        ideasCount={ideaItems.length}
      />

      {/* Role / Auth Status Banners */}
      {isAdmin && (
        <div className="border-b border-emerald-200 bg-emerald-50/90 px-4 py-2 text-center text-xs font-medium text-emerald-900">
          관리자 모드({user.email})로 로그인되었습니다. 추가·수정·삭제 내역이 Firestore에 실시간 저장됩니다.
        </div>
      )}

      {user && !isAdmin && (
        <div className="border-b border-slate-200 bg-slate-100 px-4 py-2 text-center text-xs font-medium text-slate-700">
          읽기 전용 방문자 모드입니다 (관리자 계정만 편집 가능)
        </div>
      )}

      {authError && (
        <div className="border-b border-rose-200 bg-rose-50 px-4 py-2 text-center text-xs font-medium text-rose-800">
          {authError}
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === 'archive' ? (
          <ResearchArchiveTab
            items={researchItems}
            loading={researchLoading}
            isAdmin={isAdmin}
            onSaveItem={handleSaveResearch}
            onDeleteItem={handleDeleteResearch}
            onSeedSampleData={handleSeedSampleData}
            seeding={seeding}
          />
        ) : (
          <ContentIdeasTab
            items={ideaItems}
            loading={ideasLoading}
            isAdmin={isAdmin}
            onSaveItem={handleSaveIdea}
            onDeleteItem={handleDeleteIdea}
          />
        )}
      </main>

      <footer className="border-t border-[#E5E0D8] bg-[#F2EFE9]/60 py-6 text-center text-xs text-[#64748B]">
        <p className="font-editorial font-medium text-[#475569]">
          교육학 연구 아카이브 &amp; 아이디어 노트
        </p>
        <p className="mt-1">
          Firebase Authentication &amp; Cloud Firestore 실시간 연동 버전
        </p>
      </footer>
    </div>
  );
}
