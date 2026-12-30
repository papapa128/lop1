import { useCallback, useEffect, useState } from 'react';
import type { AppView, LessonType, StickerItem, StudentProfile, SubjectId } from './types';
import {
  getSavedActiveProfileId,
  listProfiles,
  saveLearningLog,
  setEquippedSticker,
  setSavedActiveProfileId,
  unlockProfileSticker,
  updateProfileStars,
} from './lib/supabase';
import { getSoundEnabled, setSoundEnabled, stopSpeech } from './lib/audio';
import { TopBar } from './components/TopBar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ProfileSelectScreen } from './components/ProfileSelectScreen';
import { HomeScreen } from './components/HomeScreen';
import { LessonSelectScreen } from './components/LessonSelectScreen';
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
  const [view, setView] = useState<AppView>('profiles');
  const [activeSubject, setActiveSubject] = useState<SubjectId>('toan');
  const [activeLessonType, setActiveLessonType] = useState<LessonType>('dem_hinh');
  const [parentGateOpen, setParentGateOpen] = useState(false);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => getSoundEnabled());

  const activeProfile = profiles.find((p) => p.id === activeProfileId) ?? null;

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
        if (savedId && list.some((p) => p.id === savedId)) {
          setActiveProfileId(savedId);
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
    setProfiles((prev) =>
      prev.some((p) => p.id === profile.id)
        ? prev.map((p) => (p.id === profile.id ? profile : p))
        : [...prev, profile]
    );
    setView('home');
  };

  const handleStartLesson = (subject: SubjectId, lessonType: LessonType) => {
    setActiveSubject(subject);
    setActiveLessonType(lessonType);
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
    subject: SubjectId;
    lesson_type: LessonType;
    score: number;
    total_questions: number;
    stars_earned: number;
  }) => {
    if (!activeProfile) return;
    await saveLearningLog({
      profile_id: activeProfile.id,
      ...result,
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
        view={view}
        soundEnabled={soundEnabled}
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
          <HomeScreen profile={activeProfile} onNavigate={handleNavigate} />
        )}

        {view === 'lesson_select_math' && activeProfile && (
          <LessonSelectScreen
            subject="toan"
            onBack={() => handleNavigate('home')}
            onStartLesson={(lessonType) => handleStartLesson('toan', lessonType)}
          />
        )}

        {view === 'lesson_select_vi' && activeProfile && (
          <LessonSelectScreen
            subject="tieng_viet"
            onBack={() => handleNavigate('home')}
            onStartLesson={(lessonType) => handleStartLesson('tieng_viet', lessonType)}
          />
        )}

        {view === 'quiz' && activeProfile && (
          <QuizScreen
            key={`${activeSubject}_${activeLessonType}`}
            subject={activeSubject}
            lessonType={activeLessonType}
            childName={activeProfile.name}
            onCorrectAnswer={handleCorrectAnswer}
            onLessonComplete={handleLessonComplete}
            onExit={() => handleNavigate('home')}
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
