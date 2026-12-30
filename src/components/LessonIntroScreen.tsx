import { ArrowLeft, ArrowRight, CheckCircle2, Lightbulb, Volume2 } from 'lucide-react';
import type { CurriculumLesson } from '../types';
import { getSubjectMeta } from '../data/subjects';
import { playTapSound, speakVietnamese, stopSpeech } from '../lib/audio';

interface LessonIntroScreenProps {
  lesson: CurriculumLesson;
  isCompleted: boolean;
  onBack: () => void;
  onStartQuiz: () => void;
}

export function LessonIntroScreen({
  lesson,
  isCompleted,
  onBack,
  onStartQuiz,
}: LessonIntroScreenProps) {
  const meta = getSubjectMeta(lesson.subject);
  const qCount = lesson.generatorKey ? 5 : lesson.questions.length;

  const handleReadSummary = () => {
    const text = `Ghi nhớ bài ${lesson.title}. ${lesson.summary.join('. ')}`;
    speakVietnamese(text, { force: true });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6 animate-pop-in">
      <button
        type="button"
        onClick={() => {
          stopSpeech();
          playTapSound();
          onBack();
        }}
        className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-slate-600 font-semibold hover:bg-slate-200/70 cursor-pointer"
      >
        <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        Về danh sách bài học
      </button>

      {/* Lesson Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1.5">
            <p className={`text-xs sm:text-sm font-bold ${meta.textColor}`}>
              Lớp {lesson.grade} · {meta.name} · {lesson.chapter}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
              {lesson.title}
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              {lesson.description}
            </p>
            <p className="text-xs sm:text-sm font-semibold text-slate-500 tabular-nums pt-0.5 flex items-center gap-2 flex-wrap">
              <span>{lesson.weekRange}</span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span>{qCount} câu hỏi thực hành</span>
              {isCompleted && (
                <>
                  <span className="text-slate-300" aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Bé đã hoàn thành bài này
                  </span>
                </>
              )}
            </p>
          </div>
          <span
            className={`shrink-0 px-4 py-2 rounded-2xl font-display text-xl font-extrabold tabular-nums ${meta.bgSoft} ${meta.textColor}`}
          >
            {lesson.preview}
          </span>
        </div>

        {/* Ghi nhớ / Summary Card */}
        <section className={`rounded-2xl border-2 ${meta.borderColor} ${meta.bgSoft} p-5 sm:p-6 space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className={`w-9 h-9 rounded-xl ${meta.accentBg} text-white flex items-center justify-center shrink-0`}>
                <Lightbulb className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className={`font-display text-xl sm:text-2xl font-extrabold ${meta.textColor}`}>
                Ghi nhớ kiến thức trọng tâm
              </h2>
            </div>

            <button
              type="button"
              onClick={handleReadSummary}
              className={`tactile-card min-h-[42px] px-3.5 rounded-xl bg-white border ${meta.borderColor} ${meta.textColor} font-bold text-sm flex items-center gap-1.5 cursor-pointer`}
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              Nghe ghi nhớ
            </button>
          </div>

          <ul className="space-y-2.5">
            {lesson.summary.map((point, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 bg-white/90 rounded-2xl p-3.5 border border-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] text-slate-800 text-sm sm:text-base leading-relaxed"
              >
                <span
                  className={`w-6 h-6 rounded-full ${meta.accentBg} text-white font-display font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums`}
                >
                  {idx + 1}
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Action Row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          <p className="text-xs sm:text-sm text-slate-500">
            Mỗi câu trả lời đúng bé nhận được <strong className="text-amber-700">+1 ngôi sao</strong> ⭐
          </p>
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              playTapSound();
              onStartQuiz();
            }}
            className={`tactile-card min-h-[54px] px-7 rounded-2xl font-display text-lg font-extrabold text-white shadow-[0_4px_0_rgba(0,0,0,0.2)] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${meta.accentBg}`}
          >
            <span>Bắt đầu làm bài ({qCount} câu)</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
