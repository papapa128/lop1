import { useState } from 'react';
import { ArrowRight, BookOpen, Calculator, ShoppingBag, Star } from 'lucide-react';
import type { AppView, StudentProfile } from '../types';
import { getAvatar, getStickerById, STICKER_CATALOG } from '../data/stickers';
import { playTapSound } from '../lib/audio';

const MATH_IMG = '/src/assets/images/hero_math_card_1798599996306.jpg';
const VI_IMG = '/src/assets/images/hero_vietnamese_card_1798599996083.jpg';
const SHOP_IMG = '/src/assets/images/sticker_shop_banner_1798599996549.jpg';

interface HomeScreenProps {
  profile: StudentProfile;
  onNavigate: (view: AppView) => void;
}

export function HomeScreen({ profile, onNavigate }: HomeScreenProps) {
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const avatar = getAvatar(profile.avatar);
  const equipped = getStickerById(profile.equipped_sticker);
  const unlockedCount = profile.unlocked_stickers.length;

  const markErr = (key: string) => {
    setImgErrors((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
      {/* Greeting Banner */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-3xl ${avatar.bgClass} border border-slate-200 flex items-center justify-center text-4xl sm:text-5xl shrink-0`}>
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
              <span>{profile.stars} ngôi sao</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>{unlockedCount}/{STICKER_CATALOG.length} sticker</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            playTapSound();
            onNavigate('shop');
          }}
          className="tactile-card self-start sm:self-auto min-h-[48px] px-5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold text-sm sm:text-base shadow-[0_3px_0_#D97706] flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Star className="w-5 h-5 fill-amber-950/15" aria-hidden="true" />
          Đổi Sticker ngay
        </button>
      </section>

      {/* Two Primary Subject Cards */}
      <section aria-label="Chọn môn học" className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Math Card */}
        <button
          type="button"
          onClick={() => {
            playTapSound();
            onNavigate('lesson_select_math');
          }}
          className="tactile-card group flex flex-col text-left rounded-3xl bg-white border border-slate-200 shadow-[0_5px_0_#CBD5E1] hover:border-sky-400 overflow-hidden cursor-pointer"
        >
          <div className="aspect-[4/3] w-full bg-sky-50 overflow-hidden relative">
            {!imgErrors.math ? (
              <img
                src={MATH_IMG}
                alt="Minh họa bàn tính và khối gỗ học Toán"
                referrerPolicy="no-referrer"
                onError={() => markErr('math')}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-sky-100 text-sky-600">
                <Calculator className="w-20 h-20" aria-hidden="true" />
              </div>
            )}
          </div>
          <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-sky-800">
                Môn Toán
              </h2>
              <p className="text-slate-600 text-sm sm:text-base mt-1 leading-relaxed">
                Đếm hình vui nhộn, cộng trừ phạm vi 10 và so sánh lớn, bé, bằng.
              </p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-sm font-semibold text-slate-500">5 câu mỗi bài · +1 sao/câu</span>
              <span className="inline-flex items-center gap-1.5 font-bold text-sky-700">
                Vào học
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </div>
          </div>
        </button>

        {/* Vietnamese Card */}
        <button
          type="button"
          onClick={() => {
            playTapSound();
            onNavigate('lesson_select_vi');
          }}
          className="tactile-card group flex flex-col text-left rounded-3xl bg-white border border-slate-200 shadow-[0_5px_0_#CBD5E1] hover:border-orange-400 overflow-hidden cursor-pointer"
        >
          <div className="aspect-[4/3] w-full bg-orange-50 overflow-hidden relative">
            {!imgErrors.vi ? (
              <img
                src={VI_IMG}
                alt="Minh họa sách tranh, bút chì và hoa sen học Tiếng Việt"
                referrerPolicy="no-referrer"
                onError={() => markErr('vi')}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-orange-100 text-orange-600">
                <BookOpen className="w-20 h-20" aria-hidden="true" />
              </div>
            )}
          </div>
          <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-orange-700">
                Môn Tiếng Việt
              </h2>
              <p className="text-slate-600 text-sm sm:text-base mt-1 leading-relaxed">
                Nhận diện chữ cái và ghép vần đơn giản có hình ảnh kèm giọng đọc.
              </p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-sm font-semibold text-slate-500">Có giọng đọc tiếng Việt</span>
              <span className="inline-flex items-center gap-1.5 font-bold text-orange-700">
                Vào học
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </div>
          </div>
        </button>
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
              Dùng sao kiếm được sau mỗi bài học để mở khóa mèo vàng, khủng long nhỏ, siêu nhân và vương miện học giỏi!
            </p>
            <div className="mt-4 flex items-center gap-2 font-bold text-amber-700">
              <span>Mở cửa hàng ({unlockedCount}/{STICKER_CATALOG.length})</span>
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </div>
          </div>
        </button>
      </section>
    </div>
  );
}
