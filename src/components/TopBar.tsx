import { Lock, Star, Volume2, VolumeX } from 'lucide-react';
import { GRADE_LEVELS, type AppView, type GradeLevel, type StudentProfile } from '../types';
import { getAvatar, getStickerById } from '../data/stickers';

interface TopBarProps {
  profile: StudentProfile | null;
  activeGrade: GradeLevel;
  view: AppView;
  soundEnabled: boolean;
  onChangeGrade: (grade: GradeLevel) => void;
  onToggleSound: () => void;
  onNavigate: (view: AppView) => void;
  onOpenParentGate: () => void;
}

export function TopBar({
  profile,
  activeGrade,
  view,
  soundEnabled,
  onChangeGrade,
  onToggleSound,
  onNavigate,
  onOpenParentGate,
}: TopBarProps) {
  const avatar = profile ? getAvatar(profile.avatar) : null;
  const equipped = profile ? getStickerById(profile.equipped_sticker) : undefined;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-6">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate(profile ? 'home' : 'profiles')}
          className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-sky-700 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-500 rounded-lg"
        >
          Bé Học Vui
        </button>

        {/* Zone 2: Clean navigation links (desktop) */}
        {profile && (
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-slate-900 ${
                view === 'home' || view === 'lesson_select' || view === 'lesson_intro'
                  ? 'text-sky-700 underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              Trang chủ
            </button>
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-slate-900 ${
                view === 'shop' ? 'text-amber-700 underline underline-offset-8 decoration-2' : ''
              }`}
            >
              Cửa hàng Sticker
            </button>
            <button
              type="button"
              onClick={() => onNavigate('profiles')}
              className="whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-slate-900"
            >
              Đổi bé
            </button>
            <button
              type="button"
              onClick={onOpenParentGate}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-slate-900 ${
                view === 'parent' ? 'text-slate-900 underline underline-offset-8 decoration-2' : ''
              }`}
            >
              Góc Phụ huynh
            </button>
          </nav>
        )}

        {/* Zone 3: Quick grade selector + stars + sound */}
        <div className="flex items-center gap-2 shrink-0">
          {profile && (
            <label className="relative flex items-center shrink-0">
              <span className="sr-only">Chọn khối lớp</span>
              <select
                value={activeGrade}
                onChange={(e) => onChangeGrade(Number(e.target.value) as GradeLevel)}
                className="min-h-[38px] pl-2.5 pr-6 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 font-bold text-xs sm:text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-400"
              >
                {GRADE_LEVELS.map((g) => (
                  <option key={g} value={g}>
                    Lớp {g}
                  </option>
                ))}
              </select>
            </label>
          )}

          {profile && (
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              aria-label={`Bé có ${profile.stars} ngôi sao`}
              className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 min-h-[38px] rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-bold text-xs sm:text-sm tabular-nums whitespace-nowrap shrink-0 cursor-pointer hover:bg-amber-100 transition-colors"
            >
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" aria-hidden="true" />
              <span>{profile.stars}</span>
              <span className="hidden lg:inline text-xs text-slate-600 font-medium pl-1.5 border-l border-amber-200">
                {equipped ? equipped.emoji : avatar?.emoji} {profile.name}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer transition-colors"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-sky-600" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400" aria-hidden="true" />
            )}
          </button>

          {!profile && (
            <button
              type="button"
              onClick={onOpenParentGate}
              className="flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl border border-slate-200 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Góc Phụ huynh</span>
              <span className="sm:hidden">Phụ huynh</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
