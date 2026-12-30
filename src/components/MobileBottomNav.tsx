import { Home, Lock, ShoppingBag, Users } from 'lucide-react';
import type { AppView } from '../types';

interface MobileBottomNavProps {
  view: AppView;
  onNavigate: (view: AppView) => void;
  onOpenParentGate: () => void;
}

export function MobileBottomNav({
  view,
  onNavigate,
  onOpenParentGate,
}: MobileBottomNavProps) {
  const isHome =
    view === 'home' || view === 'lesson_select_math' || view === 'lesson_select_vi';

  return (
    <nav
      aria-label="Điều hướng chính"
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
    >
      <div className="grid grid-cols-4 h-16 items-center">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            isHome ? 'text-sky-700 font-bold' : 'text-slate-500 font-medium'
          }`}
        >
          <Home className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] leading-tight">Trang chủ</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('shop')}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            view === 'shop' ? 'text-amber-700 font-bold' : 'text-slate-500 font-medium'
          }`}
        >
          <ShoppingBag className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] leading-tight">Sticker</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('profiles')}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            view === 'profiles' ? 'text-sky-700 font-bold' : 'text-slate-500 font-medium'
          }`}
        >
          <Users className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] leading-tight">Đổi bé</span>
        </button>

        <button
          type="button"
          onClick={onOpenParentGate}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            view === 'parent' ? 'text-slate-900 font-bold' : 'text-slate-500 font-medium'
          }`}
        >
          <Lock className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] leading-tight">Phụ huynh</span>
        </button>
      </div>
    </nav>
  );
}
