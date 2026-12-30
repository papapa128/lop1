import { Lock, Star, Volume2, VolumeX } from 'lucide-react';
import type { AppView, StudentProfile } from '../types';
import { getAvatar, getStickerById } from '../data/stickers';

interface TopBarProps {
  profile: StudentProfile | null;
  view: AppView;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onNavigate: (view: AppView) => void;
  onOpenParentGate: () => void;
}

export function TopBar({
  profile,
  view,
  soundEnabled,
  onToggleSound,
  onNavigate,
  onOpenParentGate,
}: TopBarProps) {
  const avatar = profile ? getAvatar(profile.avatar) : null;
  const equipped = profile ? getStickerById(profile.equipped_sticker) : undefined;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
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
                view === 'home' || view === 'lesson_select_math' || view === 'lesson_select_vi'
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

        {/* Zone 3: Single compact action/status area */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {profile && (
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              aria-label={`Bé có ${profile.stars} ngôi sao`}
              className="flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-bold text-sm sm:text-base tabular-nums whitespace-nowrap shrink-0 cursor-pointer hover:bg-amber-100 transition-colors"
            >
              <Star className="w-4 h-4 sm:w-5 sm:h-5 fill-amber-400 text-amber-500" aria-hidden="true" />
              <span>{profile.stars}</span>
              <span className="hidden sm:inline text-xs text-slate-500 font-medium pl-1 border-l border-amber-200">
                {equipped ? equipped.emoji : avatar?.emoji} {profile.name}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer transition-colors"
          >
            {soundEnabled ? (
              <Volume2 className="w-5 h-5 text-sky-600" aria-hidden="true" />
            ) : (
              <VolumeX className="w-5 h-5 text-slate-400" aria-hidden="true" />
            )}
          </button>

          {!profile && (
            <button
              type="button"
              onClick={onOpenParentGate}
              className="flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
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
