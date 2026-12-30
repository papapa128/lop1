import { ArrowLeft, ArrowRight, BookOpenCheck, CheckCircle2 } from 'lucide-react';
import type { CurriculumLesson, GradeLevel, SubjectId } from '../types';
import { getSubjectMeta } from '../data/subjects';
import { getChaptersForGradeAndSubject, getSubjectProgressPercent } from '../data/curriculum/index';
import { playTapSound } from '../lib/audio';

interface LessonSelectScreenProps {
  grade: GradeLevel;
  subject: SubjectId;
  completedLessonIds: Set<string>;
  onBack: () => void;
  onSelectLesson: (lesson: CurriculumLesson) => void;
}

export function LessonSelectScreen({
  grade,
  subject,
  completedLessonIds,
  onBack,
  onSelectLesson,
}: LessonSelectScreenProps) {
  const meta = getSubjectMeta(subject);
  const chapters = getChaptersForGradeAndSubject(grade, subject);
  const progress = getSubjectProgressPercent(grade, subject, completedLessonIds);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      <button
        type="button"
        onClick={() => {
          playTapSound();
          onBack();
        }}
        className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-slate-600 font-semibold hover:bg-slate-200/70 cursor-pointer"
      >
        <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        Về danh sách môn học
      </button>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className={`text-sm font-bold mb-1 ${meta.textColor}`}>
            Lớp {grade} · Kết nối tri thức với cuộc sống
          </p>
          <h1 className={`font-display text-3xl sm:text-4xl font-extrabold ${meta.textColor}`}>
            {meta.name}
          </h1>
          <p className="text-slate-600 text-base mt-1">{meta.description}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3 min-w-[200px] shrink-0">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5 tabular-nums">
            <span>Tiến độ môn học</span>
            <span className={meta.textColor}>{progress.percent}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${meta.barColor}`}
              style={{ width: `${progress.percent}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            Đã hoàn thành {progress.completed}/{progress.total} bài học
          </p>
        </div>
      </div>

      {chapters.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center">
          <p className="font-display text-xl font-bold text-slate-800">
            Môn này chưa có bài học cho Lớp {grade}
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {chapters.map((chapter, chIdx) => (
            <section key={`${chapter.title}_${chIdx}`} className="space-y-3.5">
              <div className="flex items-center gap-2.5 border-b border-slate-200 pb-2">
                <span
                  className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold text-white shrink-0 ${meta.accentBg}`}
                >
                  {chIdx + 1}
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  {chapter.title}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                {chapter.lessons.map((lesson) => {
                  const qCount = lesson.generatorKey ? 5 : lesson.questions.length;
                  const isDone = completedLessonIds.has(lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => {
                        playTapSound();
                        onSelectLesson(lesson);
                      }}
                      className={`tactile-card group min-h-[158px] p-5 sm:p-6 rounded-3xl bg-white border ${
                        isDone ? 'border-emerald-300' : meta.borderColor
                      } ${meta.hoverBorder} ${
                        isDone ? 'shadow-[0_4px_0_#A7F3D0]' : meta.shadowColor
                      } text-left flex flex-col justify-between gap-4 cursor-pointer`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-500 mb-1 tabular-nums flex items-center gap-1.5 flex-wrap">
                            <span>{lesson.weekRange}</span>
                            <span className="text-slate-300" aria-hidden="true">·</span>
                            <span>{qCount} câu hỏi</span>
                            {isDone && (
                              <>
                                <span className="text-slate-300" aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  Đã hoàn thành
                                </span>
                              </>
                            )}
                          </p>
                          <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                            {lesson.title}
                          </h3>
                          <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                            {lesson.description}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 px-3 py-1.5 rounded-xl font-display font-bold text-sm sm:text-base tabular-nums ${meta.bgSoft} ${meta.textColor}`}
                        >
                          {lesson.preview}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                          <BookOpenCheck className="w-4 h-4" aria-hidden="true" />
                          Có tóm tắt Ghi nhớ
                        </span>
                        <span className={`inline-flex items-center gap-1.5 text-sm font-bold ${meta.textColor}`}>
                          <span>{isDone ? 'Ôn lại bài' : 'Xem & học bài'}</span>
                          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
