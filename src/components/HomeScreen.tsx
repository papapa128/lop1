import { useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Calculator,
  Cpu,
  FlaskConical,
  Globe2,
  Heart,
  Languages,
  Leaf,
  Music,
  Palette,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { GRADE_LEVELS, type AppView, type GradeLevel, type StudentProfile, type SubjectId } from '../types';
import { getAvatar, getStickerById, STICKER_CATALOG } from '../data/stickers';
import { getSubjectsForGrade } from '../data/subjects';
import { getSubjectProgressPercent } from '../data/curriculum/index';
import { playTapSound } from '../lib/audio';

const MATH_IMG = '/src/assets/images/hero_math_card_1798599996306.jpg';
const VI_IMG = '/src/assets/images/hero_vietnamese_card_1798599996083.jpg';
const SHOP_IMG = '/src/assets/images/sticker_shop_banner_1798599996549.jpg';

interface HomeScreenProps {
  profile: StudentProfile;
  activeGrade: GradeLevel;
  completedLessonIds: Set<string>;
  onChangeGrade: (grade: GradeLevel) => void;
  onSelectSubject: (subject: SubjectId) => void;
  onNavigate: (view: AppView) => void;
}

function SubjectIcon({ id, className }: { id: SubjectId; className?: string }) {
  switch (id) {
    case 'toan':
      return <Calculator className={className} aria-hidden="true" />;
    case 'tieng_viet':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'tieng_anh':
      return <Languages className={className} aria-hidden="true" />;
    case 'tnxh':
      return <Leaf className={className} aria-hidden="true" />;
    case 'khoa_hoc':
      return <FlaskConical className={className} aria-hidden="true" />;
    case 'su_dia':
      return <Globe2 className={className} aria-hidden="true" />;
    case 'tin_cong_nghe':
      return <Cpu className={className} aria-hidden="true" />;
    case 'dao_duc':
      return <Heart className={className} aria-hidden="true" />;
    case 'am_nhac':
      return <Music className={className} aria-hidden="true" />;
    case 'mi_thuat':
      return <Palette className={className} aria-hidden="true" />;
    case 'hdtn_gdtc':
      return <Activity className={className} aria-hidden="true" />;
  }
}

export function HomeScreen({
  profile,
  activeGrade,
  completedLessonIds,
  onChangeGrade,
  onSelectSubject,
  onNavigate,
}: HomeScreenProps) {
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const avatar = getAvatar(profile.avatar);
  const equipped = getStickerById(profile.equipped_sticker);
  const unlockedCount = profile.unlocked_stickers.length;

  const gradeSubjects = getSubjectsForGrade(activeGrade);
  const primarySubjects = gradeSubjects.filter(
    (s) => s.id === 'tieng_viet' || s.id === 'toan'
  );
  const extraSubjects = gradeSubjects.filter(
    (s) => s.id !== 'toan' && s.id !== 'tieng_viet'
  );

  const totalLessonsInGrade = gradeSubjects.reduce(
    (sum, s) => sum + getSubjectProgressPercent(activeGrade, s.id, completedLessonIds).total,
    0
  );
  const totalCompletedInGrade = gradeSubjects.reduce(
    (sum, s) => sum + getSubjectProgressPercent(activeGrade, s.id, completedLessonIds).completed,
    0
  );
  const gradePercent =
    totalLessonsInGrade > 0
      ? Math.round((totalCompletedInGrade / totalLessonsInGrade) * 100)
      : 0;

  const markErr = (key: string) => {
    setImgErrors((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-9 space-y-7 sm:space-y-8">
      {/* Greeting Banner */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-3xl ${avatar.bgClass} border border-slate-200 flex items-center justify-center text-4xl sm:text-5xl shrink-0`}
          >
            {avatar.emoji}
            {equipped && (
              <span
                title={equipped.name}
                className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-full bg-white border border-amber-300 shadow-sm flex items-center justify-center text-lg"
              >
                {equipped.emoji}
              </span>
            )}
          </div>
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
              Chào {profile.name}!
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-0.5 tabular-nums">
              <span>Lớp {activeGrade}</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>{gradeSubjects.length} môn học</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>{profile.stars} sao</span>
              <span className="mx-2 text-slate-300 hidden sm:inline" aria-hidden="true">·</span>
              <span className="hidden sm:inline font-semibold text-sky-700">
                Hoàn thành {gradePercent}%
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            playTapSound();
            onNavigate('shop');
          }}
          className="tactile-card self-start sm:self-auto min-h-[46px] px-5 py-2 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold text-sm sm:text-base shadow-[0_3px_0_#D97706] flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Star className="w-5 h-5 fill-amber-950/15" aria-hidden="true" />
          Cửa hàng Sticker
        </button>
      </section>

      {/* Quick Grade Switcher Strip (Lớp 1 - Lớp 5) */}
      <section aria-label="Chuyển đổi khối lớp">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
          <h2 className="text-sm font-bold text-slate-700">
            Chương trình GDPT 2018 · Kết nối tri thức với cuộc sống (Lớp 1 – Lớp 5)
          </h2>
          {activeGrade !== profile.grade && (
            <button
              type="button"
              onClick={() => onChangeGrade(profile.grade)}
              className="text-xs font-semibold text-sky-700 hover:underline self-start sm:self-auto cursor-pointer"
            >
              Về lớp của bé (Lớp {profile.grade})
            </button>
          )}
        </div>
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-slate-200/70">
          {GRADE_LEVELS.map((g) => {
            const active = g === activeGrade;
            return (
              <button
                key={g}
                type="button"
                onClick={() => {
                  playTapSound();
                  onChangeGrade(g);
                }}
                className={`min-h-[46px] rounded-xl font-display font-bold text-sm sm:text-base cursor-pointer transition-all whitespace-nowrap ${
                  active
                    ? 'bg-white text-sky-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Lớp {g}
              </button>
            );
          })}
        </div>
      </section>

      {/* Primary Two Subjects (Vietnamese & Math with storybook illustrations) */}
      <section aria-label="Môn Tiếng Việt và Toán" className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        {primarySubjects.map((subj) => {
          const isMath = subj.id === 'toan';
          const progress = getSubjectProgressPercent(activeGrade, subj.id, completedLessonIds);
          return (
            <button
              key={subj.id}
              type="button"
              onClick={() => {
                playTapSound();
                onSelectSubject(subj.id);
              }}
              className={`tactile-card group flex flex-col text-left rounded-3xl bg-white border border-slate-200 shadow-[0_5px_0_#CBD5E1] overflow-hidden cursor-pointer ${subj.hoverBorder}`}
            >
              <div className={`aspect-[16/9] w-full ${subj.bgSoft} overflow-hidden relative`}>
                {!imgErrors[subj.id] ? (
                  <img
                    src={isMath ? MATH_IMG : VI_IMG}
                    alt={isMath ? 'Minh họa học Toán' : 'Minh họa học Tiếng Việt'}
                    referrerPolicy="no-referrer"
                    onError={() => markErr(subj.id)}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className={`w-full h-full flex items-center justify-center ${subj.bgSoft} ${subj.textColor}`}>
                    <SubjectIcon id={subj.id} className="w-16 h-16" />
                  </div>
                )}
              </div>
              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-3.5">
                <div>
                  <h3 className={`font-display text-2xl sm:text-3xl font-extrabold ${subj.textColor}`}>
                    {subj.name} Lớp {activeGrade}
                  </h3>
                  <p className="text-slate-600 text-sm sm:text-base mt-1 leading-relaxed">
                    {subj.description}
                  </p>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-600 tabular-nums">
                    <span>
                      Đã học {progress.completed}/{progress.total} bài
                    </span>
                    <span className={subj.textColor}>{progress.percent}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${subj.barColor}`}
                      style={{ width: `${progress.percent}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
                  <span className="text-xs sm:text-sm font-semibold text-slate-500 tabular-nums">
                    {progress.total} bài học · +1 sao/câu đúng
                  </span>
                  <span className={`inline-flex items-center gap-1.5 font-bold ${subj.textColor}`}>
                    Vào học
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Other Grade-Appropriate Subjects Grid */}
      <section aria-label="Các môn học và hoạt động giáo dục khác">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3.5">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Các môn học &amp; hoạt động Lớp {activeGrade}
          </h2>
          <span className="text-xs sm:text-sm text-slate-500 tabular-nums">
            Tổng {gradeSubjects.length} môn theo quy định Bộ GD&amp;ĐT
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {extraSubjects.map((subj) => {
            const progress = getSubjectProgressPercent(activeGrade, subj.id, completedLessonIds);
            const gradeNote = subj.noteByGrade?.[activeGrade];
            return (
              <button
                key={subj.id}
                type="button"
                onClick={() => {
                  playTapSound();
                  onSelectSubject(subj.id);
                }}
                className={`tactile-card group min-h-[164px] p-5 rounded-3xl bg-white border ${subj.borderColor} ${subj.hoverBorder} ${subj.shadowColor} text-left flex flex-col justify-between gap-3 cursor-pointer`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-12 h-12 rounded-2xl ${subj.accentBg} text-white flex items-center justify-center shrink-0`}
                  >
                    <SubjectIcon id={subj.id} className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <h3 className={`font-display text-xl font-bold leading-tight ${subj.textColor}`}>
                      {subj.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {gradeNote ? `${gradeNote} · ` : ''}
                      {progress.total} bài học
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                  {subj.description}
                </p>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 tabular-nums">
                    <span>
                      {progress.completed}/{progress.total} bài
                    </span>
                    <span className={subj.textColor}>{progress.percent}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${subj.barColor}`}
                      style={{ width: `${progress.percent}%` }}
                    />
                  </div>
                </div>

                <div className={`flex items-center gap-1 text-sm font-bold ${subj.textColor}`}>
                  <span>Chọn bài học</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Sticker Shop Showcase Card */}
      <section>
        <button
          type="button"
          onClick={() => {
            playTapSound();
            onNavigate('shop');
          }}
          className="tactile-card group w-full rounded-3xl bg-white border border-slate-200 shadow-[0_4px_0_#CBD5E1] hover:border-amber-400 overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch text-left cursor-pointer"
        >
          <div className="md:col-span-5 aspect-[16/9] md:aspect-auto bg-sky-50 overflow-hidden">
            {!imgErrors.shop ? (
              <img
                src={SHOP_IMG}
                alt="Kệ huy hiệu sticker động vật và siêu nhân"
                referrerPolicy="no-referrer"
                onError={() => markErr('shop')}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-amber-100 text-amber-700 min-h-[140px]">
                <ShoppingBag className="w-16 h-16" aria-hidden="true" />
              </div>
            )}
          </div>
          <div className="md:col-span-7 p-5 sm:p-7 flex flex-col justify-center">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              Cửa hàng Sticker
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-1.5 max-w-lg leading-relaxed">
              Dùng sao kiếm được từ tất cả các môn học Lớp 1 – Lớp 5 để mở khóa sticker động vật và siêu nhân!
            </p>
            <div className="mt-4 flex items-center gap-2 font-bold text-amber-700 tabular-nums">
              <span>Mở cửa hàng ({unlockedCount}/{STICKER_CATALOG.length})</span>
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </div>
          </div>
        </button>
      </section>
    </div>
  );
}
