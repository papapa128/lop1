export type GradeLevel = 1 | 2 | 3 | 4 | 5;

export const GRADE_LEVELS: GradeLevel[] = [1, 2, 3, 4, 5];

export type SubjectId =
  | 'tieng_viet'
  | 'toan'
  | 'tieng_anh'
  | 'tnxh'
  | 'khoa_hoc'
  | 'su_dia'
  | 'tin_cong_nghe'
  | 'dao_duc'
  | 'am_nhac'
  | 'mi_thuat'
  | 'hdtn_gdtc';

export interface StudentProfile {
  id: string;
  name: string;
  pin: string;
  avatar: string;
  grade: GradeLevel;
  stars: number;
  unlocked_stickers: string[];
  equipped_sticker?: string | null;
  created_at: string;
}

export interface LearningLog {
  id: string;
  profile_id: string;
  subject: SubjectId;
  lesson_type: string;
  grade?: GradeLevel;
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
  speakLang?: 'vi-VN' | 'en-US';
}

export type QuestionKind =
  | 'count_emoji'
  | 'add_sub'
  | 'compare'
  | 'letter_pick'
  | 'syllable_blend'
  | 'multiple_choice'
  | 'true_false'
  | 'fill_blank'
  | 'word_order';

export interface Question {
  id: string;
  subject: SubjectId;
  grade?: GradeLevel;
  kind: QuestionKind;
  prompt: string;
  speakPrompt: string;
  speakLang?: 'vi-VN' | 'en-US';
  audioPhrase?: string;
  audioPhraseLang?: 'vi-VN' | 'en-US';
  correctAnswer: string;
  options: QuizOption[];
  /** Word tokens shuffled for 'word_order' questions */
  words?: string[];
  explanation: string;
  speakExplanation: string;
  displayText?: string;
  sentenceTemplate?: string;
  passage?: string;
  // Optional Grade 1 visual payloads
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

export type CurriculumQuestion = Omit<Question, 'id' | 'subject' | 'grade'>;

export interface CurriculumLesson {
  id: string;
  grade: GradeLevel;
  subject: SubjectId;
  chapter: string;
  weekRange: string;
  title: string;
  description: string;
  preview: string;
  /** Key takeaways / theory shown before starting quiz ("Ghi nhớ") */
  summary: string[];
  /** Dynamic generator key for endless interactive Grade 1 drills */
  generatorKey?: 'dem_hinh' | 'cong_tru_10' | 'so_sanh_10' | 'chu_cai_1' | 'ghep_van_1';
  questions: CurriculumQuestion[];
}

export interface GradeSubjectData {
  subject: SubjectId;
  chapters: {
    title: string;
    lessons: Omit<CurriculumLesson, 'grade' | 'subject' | 'chapter'>[];
  }[];
}

export interface GradeCurriculum {
  grade: GradeLevel;
  subjects: GradeSubjectData[];
}

export type AppView =
  | 'profiles'
  | 'home'
  | 'lesson_select'
  | 'lesson_intro'
  | 'quiz'
  | 'shop'
  | 'parent';

export const SUBJECT_SHORT_LABELS: Record<SubjectId, string> = {
  tieng_viet: 'Tiếng Việt',
  toan: 'Toán',
  tieng_anh: 'Tiếng Anh',
  tnxh: 'Tự nhiên & Xã hội',
  khoa_hoc: 'Khoa học',
  su_dia: 'Lịch sử & Địa lí',
  tin_cong_nghe: 'Tin học & Công nghệ',
  dao_duc: 'Đạo đức',
  am_nhac: 'Âm nhạc',
  mi_thuat: 'Mĩ thuật',
  hdtn_gdtc: 'HĐTN & GDTC',
};
