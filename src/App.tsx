import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  AppView,
  CurriculumLesson,
  GradeLevel,
  StickerItem,
  StudentProfile,
  SubjectId,
} from './types';
import {
  getCompletedLessonIds,
  getSavedActiveProfileId,
  listProfiles,
  markLessonCompleted,
  saveLearningLog,
  setEquippedSticker,
  setSavedActiveProfileId,
  unlockProfileSticker,
  updateProfileGrade,
  updateProfileStars,
} from './lib/supabase';
import { getSubjectsForGrade } from './data/subjects';
import { getSoundEnabled, setSoundEnabled, stopSpeech } from './lib/audio';
import { TopBar } from './components/TopBar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ProfileSelectScreen } from './components/ProfileSelectScreen';
import { HomeScreen } from './components/HomeScreen';
import { LessonSelectScreen } from './components/LessonSelectScreen';
import { LessonIntroScreen } from './components/LessonIntroScreen';
import { QuizScreen } from './components/QuizScreen';
import { StickerShopScreen } from './components/StickerShopScreen';
import { ParentGateModal } from './components/ParentGateModal';
import { ParentCornerScreen } from './components/ParentCornerScreen';

export default function App() {
  const [profiles, setProfiles] = useState<StudentProfile[]>([]);
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(() =>
    getSavedActiveProfileId()
  );
  const [completedList, setCompletedList] = useState<string[]>(() =>
    getCompletedLessonIds(getSavedActiveProfileId())
  );
  const [activeGrade, setActiveGrade] = useState<GradeLevel>(1);
  const [view, setView] = useState<AppView>('profiles');
  const [activeSubject, setActiveSubject] = useState<SubjectId>('tieng_viet');
  const [activeLesson, setActiveLesson] = useState<CurriculumLesson | null>(null);
  const [parentGateOpen, setParentGateOpen] = useState(false);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => getSoundEnabled());

  const activeProfile = profiles.find((p) => p.id === activeProfileId) ?? null;
  const completedLessonIds = useMemo(() => new Set(completedList), [completedList]);

  const refreshProfiles = useCallback(async () => {
    const res = await listProfiles();
    setProfiles(res.data);
    return res.data;
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const list = await refreshProfiles();
        if (!mounted) return;
        const savedId = getSavedActiveProfileId();
        const found = savedId ? list.find((p) => p.id === savedId) : undefined;
        if (found) {
          setActiveProfileId(found.id);
          setActiveGrade(found.grade);
          setCompletedList(getCompletedLessonIds(found.id));
          setView('home');
        } else {
          setView('profiles');
        }
      } finally {
        if (mounted) setLoadingProfiles(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [refreshProfiles]);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabledState(next);
    setSoundEnabled(next);
  };

  const handleNavigate = (target: AppView) => {
    stopSpeech();
    if (!activeProfile && target !== 'profiles' && target !== 'parent') {
      setView('profiles');
      return;
    }
    setView(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProfile = (profile: StudentProfile) => {
    setActiveProfileId(profile.id);
    setSavedActiveProfileId(profile.id);
    setActiveGrade(profile.grade);
    setCompletedList(getCompletedLessonIds(profile.id));
    setProfiles((prev) =>
      prev.some((p) => p.id === profile.id)
        ? prev.map((p) => (p.id === profile.id ? profile : p))
        : [...prev, profile]
    );
    setView('home');
  };

  const handleChangeGrade = async (nextGrade: GradeLevel) => {
    stopSpeech();
    setActiveGrade(nextGrade);

    // If current selected subject isn't taught in the newly chosen grade, return to home
    const validSubjects = getSubjectsForGrade(nextGrade).map((s) => s.id);
    if (view === 'lesson_select' && !validSubjects.includes(activeSubject)) {
      setView('home');
    } else if (view === 'lesson_intro' || view === 'quiz') {
      setView('home');
    }

    if (activeProfile) {
      setProfiles((prev) =>
        prev.map((p) => (p.id === activeProfile.id ? { ...p, grade: nextGrade } : p))
      );
      await updateProfileGrade(activeProfile.id, nextGrade);
    }
  };

  const handleSelectSubject = (subject: SubjectId) => {
    setActiveSubject(subject);
    setView('lesson_select');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectLesson = (lesson: CurriculumLesson) => {
    setActiveLesson(lesson);
    setView('lesson_intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartQuiz = () => {
    if (!activeLesson) return;
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCorrectAnswer = async () => {
    if (!activeProfile) return;
    const nextStars = activeProfile.stars + 1;
    setProfiles((prev) =>
      prev.map((p) => (p.id === activeProfile.id ? { ...p, stars: nextStars } : p))
    );
    await updateProfileStars(activeProfile.id, nextStars);
  };

  const handleLessonComplete = async (result: {
    lessonId: string;
    subject: SubjectId;
    lesson_type: string;
    grade: GradeLevel;
    score: number;
    total_questions: number;
    stars_earned: number;
  }) => {
    if (!activeProfile) return;
    const updatedCompleted = markLessonCompleted(activeProfile.id, result.lessonId);
    setCompletedList(updatedCompleted);

    await saveLearningLog({
      profile_id: activeProfile.id,
      subject: result.subject,
      lesson_type: result.lesson_type,
      grade: result.grade,
      score: result.score,
      total_questions: result.total_questions,
      stars_earned: result.stars_earned,
    });
  };

  const handleBuySticker = async (sticker: StickerItem) => {
    if (!activeProfile) return;
    if (activeProfile.stars < sticker.price) return;
    if (activeProfile.unlocked_stickers.includes(sticker.id)) return;

    const nextStars = activeProfile.stars - sticker.price;
    const nextStickers = [...activeProfile.unlocked_stickers, sticker.id];

    setProfiles((prev) =>
      prev.map((p) =>
        p.id === activeProfile.id
          ? {
              ...p,
              stars: nextStars,
              unlocked_stickers: nextStickers,
              equipped_sticker: sticker.id,
            }
          : p
      )
    );
    setEquippedSticker(activeProfile.id, sticker.id);
    await unlockProfileSticker(activeProfile.id, nextStars, nextStickers);
  };

  const handleEquipSticker = (stickerId: string | null) => {
    if (!activeProfile) return;
    setEquippedSticker(activeProfile.id, stickerId);
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === activeProfile.id ? { ...p, equipped_sticker: stickerId } : p
      )
    );
  };

  const showMobileBottomNav = Boolean(activeProfile) && view !== 'quiz';

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAFC] text-[#1E293B]">
      <TopBar
        profile={activeProfile}
        activeGrade={activeGrade}
        view={view}
        soundEnabled={soundEnabled}
        onChangeGrade={handleChangeGrade}
        onToggleSound={handleToggleSound}
        onNavigate={handleNavigate}
        onOpenParentGate={() => setParentGateOpen(true)}
      />

      <main className={`flex-1 ${showMobileBottomNav ? 'pb-20 md:pb-10' : 'pb-10'}`}>
        {view === 'profiles' && (
          <ProfileSelectScreen
            profiles={profiles}
            loading={loadingProfiles}
            activeProfileId={activeProfileId}
            onSelectSuccess={handleSelectProfile}
            onProfilesChanged={async () => {
              await refreshProfiles();
            }}
          />
        )}

        {view === 'home' && activeProfile && (
          <HomeScreen
            profile={activeProfile}
            activeGrade={activeGrade}
            completedLessonIds={completedLessonIds}
            onChangeGrade={handleChangeGrade}
            onSelectSubject={handleSelectSubject}
            onNavigate={handleNavigate}
          />
        )}

        {view === 'lesson_select' && activeProfile && (
          <LessonSelectScreen
            grade={activeGrade}
            subject={activeSubject}
            completedLessonIds={completedLessonIds}
            onBack={() => handleNavigate('home')}
            onSelectLesson={handleSelectLesson}
          />
        )}

        {view === 'lesson_intro' && activeProfile && activeLesson && (
          <LessonIntroScreen
            lesson={activeLesson}
            isCompleted={completedLessonIds.has(activeLesson.id)}
            onBack={() => handleNavigate('lesson_select')}
            onStartQuiz={handleStartQuiz}
          />
        )}

        {view === 'quiz' && activeProfile && activeLesson && (
          <QuizScreen
            key={activeLesson.id}
            lesson={activeLesson}
            childName={activeProfile.name}
            onCorrectAnswer={handleCorrectAnswer}
            onLessonComplete={handleLessonComplete}
            onExit={() => handleNavigate('lesson_select')}
            onGoShop={() => handleNavigate('shop')}
          />
        )}

        {view === 'shop' && activeProfile && (
          <StickerShopScreen
            profile={activeProfile}
            onBack={() => handleNavigate('home')}
            onBuySticker={handleBuySticker}
            onEquipSticker={handleEquipSticker}
          />
        )}

        {view === 'parent' && (
          <ParentCornerScreen
            profiles={profiles}
            initialProfileId={activeProfileId}
            onBack={() => handleNavigate(activeProfile ? 'home' : 'profiles')}
            onDataChanged={async () => {
              const updated = await refreshProfiles();
              if (activeProfileId && !updated.some((p) => p.id === activeProfileId)) {
                setActiveProfileId(null);
                setSavedActiveProfileId(null);
                setCompletedList([]);
              }
            }}
          />
        )}
      </main>

      {showMobileBottomNav && (
        <MobileBottomNav
          view={view}
          onNavigate={handleNavigate}
          onOpenParentGate={() => setParentGateOpen(true)}
        />
      )}

      <ParentGateModal
        open={parentGateOpen}
        onClose={() => setParentGateOpen(false)}
        onUnlocked={() => {
          setParentGateOpen(false);
          setView('parent');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
