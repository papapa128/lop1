import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { LessonType, SubjectId } from '../types';
import { playTapSound } from '../lib/audio';

interface LessonOption {
  type: LessonType;
  title: string;
  description: string;
  preview: string;
}

const MATH_LESSONS: LessonOption[] = [
  {
    type: 'dem_hinh',
    title: 'Đếm hình vui nhộn',
    description: 'Chạm vào từng hình để đếm to từ 1 đến 10.',
    preview: '🍎🍎🍎',
  },
  {
    type: 'cong_tru',
    title: 'Cộng trừ phạm vi 10',
    description: 'Tập cộng và trừ có hình minh họa dễ hiểu.',
    preview: '3 + 4 = ?',
  },
  {
    type: 'so_sanh',
    title: 'So sánh lớn, bé, bằng',
    description: 'Chọn đúng dấu <, = hoặc > giữa hai số.',
    preview: '5  ?  3',
  },
  {
    type: 'toan_tong_hop',
    title: 'Thử thách tổng hợp',
    description: 'Kết hợp cả đếm hình, cộng trừ và so sánh.',
    preview: '⭐ 5 câu',
  },
];

const VI_LESSONS: LessonOption[] = [
  {
    type: 'chu_cai',
    title: 'Nhận diện chữ cái',
    description: 'Nghe phát âm và chọn đúng chữ cái tiếng Việt.',
    preview: 'a · ă · â',
  },
  {
    type: 'ghep_van',
    title: 'Ghép vần đơn giản',
    description: 'Đánh vần vui như b + a = ba, có hình minh họa.',
    preview: 'b + a = ba',
  },
  {
    type: 'tv_tong_hop',
    title: 'Tiếng Việt tổng hợp',
    description: 'Vừa tìm chữ cái vừa ghép vần trong 1 bài.',
    preview: '📚 5 câu',
  },
];

interface LessonSelectScreenProps {
  subject: SubjectId;
  onBack: () => void;
  onStartLesson: (lessonType: LessonType) => void;
}

export function LessonSelectScreen({ subject, onBack, onStartLesson }: LessonSelectScreenProps) {
  const isMath = subject === 'toan';
  const lessons = isMath ? MATH_LESSONS : VI_LESSONS;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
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

      <div className="mb-7">
        <h1 className={`font-display text-3xl sm:text-4xl font-extrabold ${isMath ? 'text-sky-800' : 'text-orange-700'}`}>
          {isMath ? 'Chọn bài học Toán' : 'Chọn bài học Tiếng Việt'}
        </h1>
        <p className="text-slate-600 text-base mt-1">
          Mỗi bài gồm 5 câu hỏi · Trả lời đúng được cộng ngay 1 ngôi sao!
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
        {lessons.map((item) => (
          <button
            key={item.type}
            type="button"
            onClick={() => {
              playTapSound();
              onStartLesson(item.type);
            }}
            className={`tactile-card group min-h-[140px] p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-[0_4px_0_#CBD5E1] text-left flex flex-col justify-between gap-4 cursor-pointer ${
              isMath ? 'hover:border-sky-400 hover:bg-sky-50/40' : 'hover:border-orange-400 hover:bg-orange-50/40'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  {item.title}
                </h2>
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                  {item.description}
                </p>
              </div>
              <span
                className={`shrink-0 px-3 py-1.5 rounded-xl font-display font-bold text-base tabular-nums ${
                  isMath ? 'bg-sky-50 text-sky-800' : 'bg-orange-50 text-orange-800'
                }`}
              >
                {item.preview}
              </span>
            </div>

            <div className={`flex items-center gap-1.5 text-sm font-bold ${isMath ? 'text-sky-700' : 'text-orange-700'}`}>
              <span>Bắt đầu bài học</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
