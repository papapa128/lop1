export type SubjectId = 'toan' | 'tieng_viet';

export type MathLessonType = 'dem_hinh' | 'cong_tru' | 'so_sanh' | 'toan_tong_hop';
export type VietnameseLessonType = 'chu_cai' | 'ghep_van' | 'tv_tong_hop';
export type LessonType = MathLessonType | VietnameseLessonType;

export interface StudentProfile {
  id: string;
  name: string;
  pin: string;
  avatar: string;
  stars: number;
  unlocked_stickers: string[];
  equipped_sticker?: string | null;
  created_at: string;
}

export interface LearningLog {
  id: string;
  profile_id: string;
  subject: SubjectId;
  lesson_type: LessonType;
  score: number;
  total_questions: number;
  stars_earned: number;
  created_at: string;
}

export interface StickerItem {
  id: string;
  name: string;
  category: 'dong_vat' | 'sieu_nhan';
  emoji: string;
  price: number;
  bgClass: string;
  borderClass: string;
}

export interface AvatarOption {
  id: string;
  label: string;
  emoji: string;
  bgClass: string;
}

export interface QuizOption {
  value: string;
  label: string;
  subLabel?: string;
  speakText?: string;
}

export type QuestionKind =
  | 'count_emoji'
  | 'add_sub'
  | 'compare'
  | 'letter_pick'
  | 'syllable_blend';

export interface Question {
  id: string;
  subject: SubjectId;
  kind: QuestionKind;
  prompt: string;
  speakPrompt: string;
  correctAnswer: string;
  options: QuizOption[];
  explanation: string;
  speakExplanation: string;
  // Optional visual payload
  emoji?: string;
  count?: number;
  leftNum?: number;
  rightNum?: number;
  operator?: '+' | '-';
  letterDisplay?: string;
  exampleWord?: string;
  exampleEmoji?: string;
  onset?: string;
  onsetSpeak?: string;
  rhyme?: string;
  rhymeSpeak?: string;
  syllableResult?: string;
  syllableMeaning?: string;
  syllableEmoji?: string;
}

export type AppView =
  | 'profiles'
  | 'home'
  | 'lesson_select_math'
  | 'lesson_select_vi'
  | 'quiz'
  | 'shop'
  | 'parent';

export const LESSON_LABELS: Record<LessonType, string> = {
  dem_hinh: 'Đếm hình',
  cong_tru: 'Cộng trừ phạm vi 10',
  so_sanh: 'So sánh lớn bé bằng',
  toan_tong_hop: 'Toán tổng hợp',
  chu_cai: 'Nhận diện chữ cái',
  ghep_van: 'Ghép vần đơn giản',
  tv_tong_hop: 'Tiếng Việt tổng hợp',
};
