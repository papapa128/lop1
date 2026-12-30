import type { AvatarOption, StickerItem } from '../types';

export const AVATAR_OPTIONS: AvatarOption[] = [
  { id: 'cat', label: 'Mèo con', emoji: '🐱', bgClass: 'bg-amber-100' },
  { id: 'bunny', label: 'Thỏ trắng', emoji: '🐰', bgClass: 'bg-rose-100' },
  { id: 'bear', label: 'Gấu nâu', emoji: '🐻', bgClass: 'bg-orange-100' },
  { id: 'panda', label: 'Gấu trúc', emoji: '🐼', bgClass: 'bg-slate-100' },
  { id: 'dog', label: 'Cún con', emoji: '🐶', bgClass: 'bg-sky-100' },
  { id: 'chick', label: 'Gà con', emoji: '🐥', bgClass: 'bg-yellow-100' },
];

export function getAvatar(avatarId?: string): AvatarOption {
  return AVATAR_OPTIONS.find((a) => a.id === avatarId) ?? AVATAR_OPTIONS[0];
}

export const STICKER_CATALOG: StickerItem[] = [
  // Động vật
  {
    id: 'cat_cute',
    name: 'Mèo vàng',
    category: 'dong_vat',
    emoji: '🐱',
    price: 3,
    bgClass: 'bg-amber-50',
    borderClass: 'border-amber-200',
  },
  {
    id: 'bunny_happy',
    name: 'Thỏ hồng',
    category: 'dong_vat',
    emoji: '🐰',
    price: 4,
    bgClass: 'bg-rose-50',
    borderClass: 'border-rose-200',
  },
  {
    id: 'fox_smart',
    name: 'Cáo thông minh',
    category: 'dong_vat',
    emoji: '🦊',
    price: 5,
    bgClass: 'bg-orange-50',
    borderClass: 'border-orange-200',
  },
  {
    id: 'panda_chill',
    name: 'Gấu trúc',
    category: 'dong_vat',
    emoji: '🐼',
    price: 6,
    bgClass: 'bg-slate-50',
    borderClass: 'border-slate-300',
  },
  {
    id: 'lion_king',
    name: 'Sư tử dũng cảm',
    category: 'dong_vat',
    emoji: '🦁',
    price: 8,
    bgClass: 'bg-yellow-50',
    borderClass: 'border-yellow-300',
  },
  {
    id: 'dolphin_blue',
    name: 'Cá heo xanh',
    category: 'dong_vat',
    emoji: '🐬',
    price: 8,
    bgClass: 'bg-sky-50',
    borderClass: 'border-sky-200',
  },
  {
    id: 'dino_green',
    name: 'Khủng long nhỏ',
    category: 'dong_vat',
    emoji: '🦖',
    price: 10,
    bgClass: 'bg-emerald-50',
    borderClass: 'border-emerald-200',
  },
  {
    id: 'unicorn_dream',
    name: 'Kỳ lân phép thuật',
    category: 'dong_vat',
    emoji: '🦄',
    price: 12,
    bgClass: 'bg-pink-50',
    borderClass: 'border-pink-200',
  },

  // Siêu nhân
  {
    id: 'hero_red',
    name: 'Siêu nhân Đỏ',
    category: 'sieu_nhan',
    emoji: '🦸',
    price: 6,
    bgClass: 'bg-red-50',
    borderClass: 'border-red-200',
  },
  {
    id: 'hero_woman',
    name: 'Nữ hùng Ánh Sáng',
    category: 'sieu_nhan',
    emoji: '🦸‍♀️',
    price: 6,
    bgClass: 'bg-sky-50',
    borderClass: 'border-sky-200',
  },
  {
    id: 'hero_bolt',
    name: 'Tia chớp Nhanh',
    category: 'sieu_nhan',
    emoji: '⚡',
    price: 8,
    bgClass: 'bg-amber-50',
    borderClass: 'border-amber-300',
  },
  {
    id: 'hero_shield',
    name: 'Khiên Vệ Binh',
    category: 'sieu_nhan',
    emoji: '🛡️',
    price: 10,
    bgClass: 'bg-cyan-50',
    borderClass: 'border-cyan-200',
  },
  {
    id: 'hero_rocket',
    name: 'Phi hành gia Nhí',
    category: 'sieu_nhan',
    emoji: '🚀',
    price: 12,
    bgClass: 'bg-indigo-50',
    borderClass: 'border-indigo-200',
  },
  {
    id: 'hero_robot',
    name: 'Rô-bốt Thông Thái',
    category: 'sieu_nhan',
    emoji: '🤖',
    price: 12,
    bgClass: 'bg-teal-50',
    borderClass: 'border-teal-200',
  },
  {
    id: 'hero_crown',
    name: 'Vương miện Học Giỏi',
    category: 'sieu_nhan',
    emoji: '👑',
    price: 15,
    bgClass: 'bg-yellow-50',
    borderClass: 'border-yellow-300',
  },
  {
    id: 'hero_trophy',
    name: 'Siêu sao Vô Địch',
    category: 'sieu_nhan',
    emoji: '🏆',
    price: 15,
    bgClass: 'bg-amber-50',
    borderClass: 'border-amber-300',
  },
];

export function getStickerById(id?: string | null): StickerItem | undefined {
  if (!id) return undefined;
  return STICKER_CATALOG.find((s) => s.id === id);
}
