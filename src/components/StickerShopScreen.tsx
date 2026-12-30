import { useState } from 'react';
import { ArrowLeft, Check, Lock, Star } from 'lucide-react';
import type { StickerItem, StudentProfile } from '../types';
import { STICKER_CATALOG } from '../data/stickers';
import { playTapSound, playUnlockSound, playWrongSound, speakVietnamese } from '../lib/audio';

interface StickerShopScreenProps {
  profile: StudentProfile;
  onBack: () => void;
  onBuySticker: (sticker: StickerItem) => Promise<void>;
  onEquipSticker: (stickerId: string | null) => void;
}

type CategoryFilter = 'all' | 'dong_vat' | 'sieu_nhan' | 'owned';

export function StickerShopScreen({
  profile,
  onBack,
  onBuySticker,
  onEquipSticker,
}: StickerShopScreenProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [pendingBuy, setPendingBuy] = useState<StickerItem | null>(null);
  const [buying, setBuying] = useState(false);

  const unlockedSet = new Set(profile.unlocked_stickers);

  const visibleStickers = STICKER_CATALOG.filter((item) => {
    if (filter === 'owned') return unlockedSet.has(item.id);
    if (filter === 'all') return true;
    return item.category === filter;
  });

  const handleStickerClick = (item: StickerItem) => {
    if (unlockedSet.has(item.id)) {
      playTapSound();
      const next = profile.equipped_sticker === item.id ? null : item.id;
      onEquipSticker(next);
      if (next) {
        speakVietnamese(`Bé đã gắn sticker ${item.name}!`);
      }
      return;
    }

    if (profile.stars < item.price) {
      playWrongSound();
      const need = item.price - profile.stars;
      speakVietnamese(`Bé cần thêm ${need} ngôi sao nữa để đổi ${item.name}. Cùng học thêm nhé!`);
      return;
    }

    playTapSound();
    setPendingBuy(item);
  };

  const confirmPurchase = async () => {
    if (!pendingBuy || buying) return;
    setBuying(true);
    try {
      await onBuySticker(pendingBuy);
      playUnlockSound();
      speakVietnamese(`Chúc mừng! Bé đã mở khóa sticker ${pendingBuy.name}!`);
      setPendingBuy(null);
    } finally {
      setBuying(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <button
        type="button"
        onClick={() => {
          playTapSound();
          onBack();
        }}
        className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-slate-600 font-semibold hover:bg-slate-200/70 cursor-pointer mb-5"
      >
        <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        Về trang chủ
      </button>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Cửa hàng Sticker
          </h1>
          <p className="text-slate-600 text-sm sm:text-base mt-1">
            Đã mở khóa {profile.unlocked_stickers.length}/{STICKER_CATALOG.length} sticker · Chạm vào sticker đã có để gắn lên trang chủ
          </p>
        </div>

        <div className="self-start sm:self-auto flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 font-bold text-lg tabular-nums">
          <Star className="w-6 h-6 fill-amber-400 text-amber-500" aria-hidden="true" />
          <span>{profile.stars} sao</span>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-200/70 overflow-x-auto mb-6">
        {(
          [
            { id: 'all', label: 'Tất cả' },
            { id: 'dong_vat', label: 'Động vật' },
            { id: 'sieu_nhan', label: 'Siêu nhân' },
            { id: 'owned', label: `Của bé (${profile.unlocked_stickers.length})` },
          ] as { id: CategoryFilter; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              playTapSound();
              setFilter(tab.id);
            }}
            className={`min-h-[42px] px-4 rounded-xl text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              filter === tab.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {visibleStickers.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center">
          <p className="font-display text-2xl font-bold text-slate-800">
            Bé chưa mở khóa sticker nào
          </p>
          <p className="text-slate-600 text-sm mt-1">
            Làm bài Toán hoặc Tiếng Việt để nhận sao đổi sticker đầu tiên nhé!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {visibleStickers.map((item) => {
            const owned = unlockedSet.has(item.id);
            const isEquipped = profile.equipped_sticker === item.id;
            const canAfford = profile.stars >= item.price;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleStickerClick(item)}
                className={`tactile-card relative p-4 rounded-3xl border-2 flex flex-col items-center text-center gap-2 cursor-pointer transition-all ${
                  owned
                    ? isEquipped
                      ? 'bg-emerald-50 border-emerald-500 shadow-[0_4px_0_#059669]'
                      : `${item.bgClass} ${item.borderClass} shadow-[0_4px_0_rgba(148,163,184,0.35)]`
                    : canAfford
                    ? 'bg-white border-amber-300 shadow-[0_4px_0_#FCD34D] hover:bg-amber-50/40'
                    : 'bg-white border-slate-200 opacity-75'
                }`}
              >
                {owned && isEquipped && (
                  <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center" title="Đang gắn">
                    <Check className="w-4 h-4" aria-hidden="true" />
                  </span>
                )}
                {!owned && !canAfford && (
                  <Lock className="absolute top-3 right-3 w-4 h-4 text-slate-400" aria-hidden="true" />
                )}

                <span
                  className={`text-5xl sm:text-6xl leading-none py-2 transition-transform ${
                    !owned && !canAfford ? 'grayscale-[0.55]' : ''
                  }`}
                >
                  {item.emoji}
                </span>

                <span className="font-display text-lg font-bold text-slate-900 leading-tight">
                  {item.name}
                </span>

                {owned ? (
                  <span className="text-xs font-bold text-emerald-700">
                    {isEquipped ? 'Đang gắn' : 'Đã sở hữu · Chạm gắn'}
                  </span>
                ) : (
                  <span
                    className={`inline-flex items-center gap-1 text-sm font-bold tabular-nums ${
                      canAfford ? 'text-amber-700' : 'text-slate-500'
                    }`}
                  >
                    <Star className={`w-4 h-4 ${canAfford ? 'fill-amber-400 text-amber-500' : 'text-slate-400'}`} aria-hidden="true" />
                    {item.price} sao
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Confirmation Modal */}
      {pendingBuy && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full max-w-sm rounded-3xl border border-slate-200 shadow-xl p-6 text-center animate-pop-in">
            <div className={`w-24 h-24 rounded-3xl ${pendingBuy.bgClass} border-2 ${pendingBuy.borderClass} mx-auto flex items-center justify-center text-6xl mb-4`}>
              {pendingBuy.emoji}
            </div>
            <h2 className="font-display text-2xl font-extrabold text-slate-900">
              Đổi {pendingBuy.name}?
            </h2>
            <p className="text-slate-600 text-sm mt-1 mb-6 tabular-nums">
              Dùng <strong>{pendingBuy.price} sao</strong> (còn lại{' '}
              <strong>{profile.stars - pendingBuy.price} sao</strong>)
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={buying}
                onClick={() => setPendingBuy(null)}
                className="min-h-[50px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                Để sau
              </button>
              <button
                type="button"
                disabled={buying}
                onClick={confirmPurchase}
                className="tactile-card min-h-[50px] rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold shadow-[0_3px_0_#D97706] cursor-pointer"
              >
                {buying ? 'Đang đổi...' : 'Đổi ngay'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
