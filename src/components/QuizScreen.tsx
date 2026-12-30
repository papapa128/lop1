import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Home,
  Lightbulb,
  RotateCcw,
  Star,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import type { CurriculumLesson, GradeLevel, Question, SubjectId } from '../types';
import { buildQuestionsForLesson } from '../data/curriculum/index';
import { getSubjectMeta } from '../data/subjects';
import {
  playCorrectSound,
  playFanfareSound,
  playTapSound,
  playWrongSound,
  speakText,
  speakVietnamese,
  stopSpeech,
} from '../lib/audio';

interface QuizScreenProps {
  lesson: CurriculumLesson;
  childName: string;
  onCorrectAnswer: () => Promise<void>;
  onLessonComplete: (result: {
    lessonId: string;
    subject: SubjectId;
    lesson_type: string;
    grade: GradeLevel;
    score: number;
    total_questions: number;
    stars_earned: number;
  }) => Promise<void>;
  onExit: () => void;
  onGoShop: () => void;
}

const CONFETTI_COLORS = ['#0284C7', '#EA580C', '#F59E0B', '#059669', '#EC4899', '#6366F1'];

function normalizeSentence(str: string): string {
  return str
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1');
}

export function QuizScreen({
  lesson,
  childName,
  onCorrectAnswer,
  onLessonComplete,
  onExit,
  onGoShop,
}: QuizScreenProps) {
  const [questions, setQuestions] = useState<Question[]>(() => buildQuestionsForLesson(lesson));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedValue, setSelectedValue] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [savingLog, setSavingLog] = useState(false);
  const [tappedCountIndices, setTappedCountIndices] = useState<number[]>([]);
  const [shakingOption, setShakingOption] = useState<string | null>(null);
  const [showHintSummary, setShowHintSummary] = useState(false);

  // Word-order interactive state: indices into currentQ.words
  const [orderedIndices, setOrderedIndices] = useState<number[]>([]);

  const meta = getSubjectMeta(lesson.subject);
  const currentQ = questions[currentIndex];

  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${6 + ((i * 5.2) % 88)}%`,
        delay: `${(i % 6) * 0.1}s`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        size: i % 2 === 0 ? 10 : 8,
      })),
    []
  );

  // Auto-read prompt on advance & reset question-level interactive states
  useEffect(() => {
    if (!finished && currentQ) {
      setTappedCountIndices([]);
      setOrderedIndices([]);
      const timer = window.setTimeout(() => {
        speakText(currentQ.speakPrompt, { lang: currentQ.speakLang ?? 'vi-VN' });
      }, 220);
      return () => {
        window.clearTimeout(timer);
        stopSpeech();
      };
    }
  }, [currentQ, finished]);

  const handleTapCountItem = (idx: number) => {
    setTappedCountIndices((prev) => {
      if (prev.includes(idx)) return prev;
      const next = [...prev, idx];
      speakVietnamese(String(next.length), { rate: 1.0, force: true });
      return next;
    });
  };

  const handleSelectOption = async (
    value: string,
    speakLabel?: string,
    speakLang?: 'vi-VN' | 'en-US'
  ) => {
    if (selectedValue !== null || !currentQ) return;

    const correct = value === currentQ.correctAnswer;
    setSelectedValue(value);
    setIsCorrect(correct);

    if (correct) {
      setScore((prev) => prev + 1);
      playCorrectSound();
      speakVietnamese(`Đúng rồi! ${currentQ.speakExplanation}`);
      await onCorrectAnswer();
    } else {
      playWrongSound();
      setShakingOption(value);
      window.setTimeout(() => setShakingOption(null), 400);
      if (speakLang === 'en-US' && speakLabel) {
        speakVietnamese(`Chưa đúng rồi. ${currentQ.speakExplanation}`);
      } else {
        speakVietnamese(`Chưa đúng rồi. ${currentQ.speakExplanation}`);
      }
    }
  };

  const handlePickWordToken = (wordIdx: number) => {
    if (selectedValue !== null) return;
    playTapSound();
    setOrderedIndices((prev) => (prev.includes(wordIdx) ? prev : [...prev, wordIdx]));
  };

  const handleRemoveOrderedToken = (positionIdx: number) => {
    if (selectedValue !== null) return;
    playTapSound();
    setOrderedIndices((prev) => prev.filter((_, i) => i !== positionIdx));
  };

  const handleSubmitWordOrder = async () => {
    if (selectedValue !== null || !currentQ || !currentQ.words) return;
    const joined = normalizeSentence(
      orderedIndices.map((idx) => currentQ.words![idx]).join(' ')
    );
    const target = normalizeSentence(currentQ.correctAnswer);
    const correct = joined.toLowerCase() === target.toLowerCase();

    setSelectedValue(joined);
    setIsCorrect(correct);

    if (correct) {
      setScore((prev) => prev + 1);
      playCorrectSound();
      speakVietnamese(`Đúng rồi! ${currentQ.speakExplanation}`);
      await onCorrectAnswer();
    } else {
      playWrongSound();
      speakVietnamese(`Chưa đúng rồi. ${currentQ.speakExplanation}`);
    }
  };

  const handleNext = async () => {
    playTapSound();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedValue(null);
      setIsCorrect(null);
      setOrderedIndices([]);
    } else {
      setFinished(true);
      playFanfareSound();
      speakVietnamese(
        score >= Math.ceil(questions.length * 0.8)
          ? `Xuất sắc quá ${childName} ơi! Đạt ${score} trên ${questions.length} điểm và nhận ${score} ngôi sao!`
          : `Chúc mừng ${childName} hoàn thành bài học! Nhận được ${score} ngôi sao!`
      );
      setSavingLog(true);
      try {
        await onLessonComplete({
          lessonId: lesson.id,
          subject: lesson.subject,
          lesson_type: lesson.title,
          grade: lesson.grade,
          score,
          total_questions: questions.length,
          stars_earned: score,
        });
      } finally {
        setSavingLog(false);
      }
    }
  };

  const handleRestart = () => {
    playTapSound();
    setQuestions(buildQuestionsForLesson(lesson));
    setCurrentIndex(0);
    setSelectedValue(null);
    setIsCorrect(null);
    setOrderedIndices([]);
    setScore(0);
    setFinished(false);
    setTappedCountIndices([]);
  };

  if (finished) {
    const ratio = score / Math.max(1, questions.length);
    const praise =
      ratio === 1
        ? 'Tuyệt đỉnh! Đúng tất cả!'
        : ratio >= 0.8
        ? 'Làm bài xuất sắc lắm!'
        : ratio >= 0.5
        ? 'Cố gắng rất tốt!'
        : 'Cùng ôn lại nhé!';

    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="relative overflow-hidden bg-white rounded-3xl border border-slate-200 shadow-sm p-7 sm:p-10 text-center animate-pop-in">
          {ratio >= 0.6 && (
            <div className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden" aria-hidden="true">
              {confettiPieces.map((c) => (
                <span
                  key={c.id}
                  className="animate-confetti absolute top-0 rounded-sm"
                  style={{
                    left: c.left,
                    width: c.size,
                    height: c.size,
                    backgroundColor: c.color,
                    animationDelay: c.delay,
                  }}
                />
              ))}
            </div>
          )}

          <div className="relative">
            <div className="flex flex-wrap justify-center gap-1.5 mb-4">
              {Array.from({ length: Math.min(questions.length, 6) }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-10 h-10 sm:w-11 sm:h-11 ${
                    i < Math.round(ratio * Math.min(questions.length, 6))
                      ? 'fill-amber-400 text-amber-500 scale-105'
                      : 'fill-slate-100 text-slate-300'
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              {praise}
            </h1>
            <p className="text-slate-600 text-base sm:text-lg mt-2 tabular-nums">
              {childName} trả lời đúng <strong className="text-slate-900">{score}/{questions.length}</strong> câu
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <strong className="text-amber-700">+{score} sao</strong>
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Lớp {lesson.grade} · {meta.name} · {lesson.title}
              {savingLog ? ' · Đang lưu...' : ' · Đã lưu tiến độ'}
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className={`tactile-card min-h-[54px] rounded-2xl font-bold text-white shadow-[0_4px_0_rgba(0,0,0,0.2)] flex items-center justify-center gap-2 cursor-pointer ${meta.accentBg}`}
              >
                <RotateCcw className="w-5 h-5" aria-hidden="true" />
                Làm bài lại
              </button>
              <button
                type="button"
                onClick={() => {
                  playTapSound();
                  onGoShop();
                }}
                className="tactile-card min-h-[54px] rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold shadow-[0_4px_0_#D97706] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Star className="w-5 h-5 fill-amber-950/20" aria-hidden="true" />
                Đổi Sticker
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                playTapSound();
                onExit();
              }}
              className="mt-4 inline-flex items-center gap-2 min-h-[44px] px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              Về danh sách bài học
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Decide option grid columns cleanly for long Vietnamese sentences
  const maxOptLen = currentQ.options.reduce((m, o) => Math.max(m, o.label.length), 0);
  const gridColsClass =
    currentQ.kind === 'true_false'
      ? 'grid-cols-2'
      : currentQ.options.length === 3
      ? 'grid-cols-3'
      : maxOptLen > 24
      ? 'grid-cols-1 sm:grid-cols-2'
      : 'grid-cols-2';

  const hasVisualStage =
    currentQ.kind === 'count_emoji' ||
    currentQ.kind === 'add_sub' ||
    currentQ.kind === 'compare' ||
    currentQ.kind === 'letter_pick' ||
    currentQ.kind === 'syllable_blend' ||
    Boolean(currentQ.displayText) ||
    Boolean(currentQ.sentenceTemplate) ||
    Boolean(currentQ.passage) ||
    Boolean(currentQ.audioPhrase);

  const isWordOrder = currentQ.kind === 'word_order' && Array.isArray(currentQ.words);
  const allWordsPlaced =
    isWordOrder && orderedIndices.length === (currentQ.words?.length ?? 0);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
      {/* Progress Bar */}
      <div className="flex items-center gap-3 mb-4">
        <button
          type="button"
          onClick={() => {
            stopSpeech();
            playTapSound();
            onExit();
          }}
          aria-label="Thoát bài học"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="flex-1 flex items-center gap-1.5" aria-label={`Câu ${currentIndex + 1} trên ${questions.length}`}>
          {questions.map((q, idx) => (
            <div
              key={q.id}
              className={`h-3 flex-1 rounded-full transition-colors ${
                idx < currentIndex
                  ? 'bg-emerald-500'
                  : idx === currentIndex
                  ? meta.accentBg
                  : 'bg-slate-200'
              }`}
            />
          ))}
        </div>

        <span className="text-sm font-bold text-slate-600 tabular-nums whitespace-nowrap shrink-0">
          {currentIndex + 1}/{questions.length}
        </span>
      </div>

      {/* Collapsible Ghi nhớ Peek */}
      {lesson.summary.length > 0 && (
        <div className="mb-4">
          <button
            type="button"
            onClick={() => {
              playTapSound();
              setShowHintSummary((v) => !v);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer transition-colors ${meta.bgSoft} ${meta.borderColor} ${meta.textColor}`}
          >
            <Lightbulb className="w-4 h-4" aria-hidden="true" />
            <span>Xem lại Ghi nhớ</span>
            {showHintSummary ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          {showHintSummary && (
            <div className={`mt-2 rounded-2xl border ${meta.borderColor} bg-white p-4 space-y-2 animate-pop-in`}>
              {lesson.summary.map((point, i) => (
                <p key={i} className="text-xs sm:text-sm text-slate-700 leading-relaxed flex gap-2">
                  <span className={`font-bold ${meta.textColor} tabular-nums`}>{i + 1}.</span>
                  <span>{point}</span>
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Question Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8 animate-pop-in">
        {/* Prompt + Speaker */}
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            <p className={`text-xs font-bold mb-1 ${meta.textColor}`}>
              Lớp {lesson.grade} · {meta.name} · {lesson.title}
            </p>
            <h1 className="font-display text-xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
              {currentQ.prompt}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => speakText(currentQ.speakPrompt, { lang: currentQ.speakLang ?? 'vi-VN', force: true })}
            aria-label="Nghe đọc câu hỏi"
            className={`tactile-card min-h-[48px] px-3.5 rounded-2xl border-2 font-bold text-sm flex items-center gap-1.5 shrink-0 cursor-pointer ${meta.bgSoft} ${meta.borderColor} ${meta.textColor}`}
          >
            <Volume2 className="w-5 h-5" aria-hidden="true" />
            <span className="hidden sm:inline">Nghe</span>
          </button>
        </div>

        {/* Interactive Visual Stage */}
        {hasVisualStage && (
          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 sm:p-6 mb-6 flex flex-col items-center justify-center gap-3">
            {/* Optional reading passage */}
            {currentQ.passage && (
              <div className="w-full rounded-2xl bg-white border border-slate-200 p-4 text-slate-800 text-sm sm:text-base leading-relaxed italic">
                &ldquo;{currentQ.passage}&rdquo;
              </div>
            )}

            {/* Grade 1 Count Emojis */}
            {currentQ.kind === 'count_emoji' && currentQ.emoji && currentQ.count && (
              <div className="w-full text-center">
                <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 max-w-md mx-auto">
                  {Array.from({ length: currentQ.count }).map((_, idx) => {
                    const tapOrder = tappedCountIndices.indexOf(idx);
                    const isTapped = tapOrder !== -1;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleTapCountItem(idx)}
                        className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center text-4xl sm:text-5xl transition-transform cursor-pointer select-none ${
                          isTapped
                            ? 'bg-sky-100 border-2 border-sky-400 scale-105'
                            : 'bg-white border border-slate-200 hover:scale-105'
                        }`}
                      >
                        <span>{currentQ.emoji}</span>
                        {isTapped && (
                          <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-sky-600 text-white text-xs font-bold flex items-center justify-center tabular-nums">
                            {tapOrder + 1}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-500 mt-3">
                  Mẹo: Bé chạm vào từng hình để đếm to lên nhé!
                </p>
              </div>
            )}

            {/* Grade 1 Add / Subtract */}
            {currentQ.kind === 'add_sub' &&
              currentQ.leftNum !== undefined &&
              currentQ.rightNum !== undefined &&
              currentQ.operator && (
                <div className="w-full flex flex-col items-center gap-4">
                  <div className="font-display text-4xl sm:text-6xl font-extrabold text-slate-900 tabular-nums tracking-tight">
                    {currentQ.leftNum} {currentQ.operator} {currentQ.rightNum} ={' '}
                    <span className={selectedValue !== null ? 'text-emerald-600' : 'text-sky-600'}>
                      {selectedValue !== null ? currentQ.correctAnswer : '?'}
                    </span>
                  </div>
                  {currentQ.emoji && (
                    <div className="flex flex-wrap items-center justify-center gap-4 text-2xl sm:text-3xl">
                      {currentQ.operator === '+' ? (
                        <>
                          <div className="flex flex-wrap justify-center gap-1 max-w-[190px] bg-white px-3 py-2 rounded-xl border border-slate-200">
                            {Array.from({ length: currentQ.leftNum }).map((_, i) => (
                              <span key={`l${i}`}>{currentQ.emoji}</span>
                            ))}
                          </div>
                          <span className="font-bold text-slate-400">+</span>
                          <div className="flex flex-wrap justify-center gap-1 max-w-[190px] bg-white px-3 py-2 rounded-xl border border-slate-200">
                            {Array.from({ length: currentQ.rightNum }).map((_, i) => (
                              <span key={`r${i}`}>{currentQ.emoji}</span>
                            ))}
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-wrap justify-center gap-1.5 max-w-md bg-white px-4 py-2.5 rounded-xl border border-slate-200">
                          {Array.from({ length: currentQ.leftNum }).map((_, i) => {
                            const removed = i >= currentQ.leftNum! - currentQ.rightNum!;
                            return (
                              <span
                                key={`s${i}`}
                                className={`relative inline-block ${removed ? 'opacity-30 grayscale' : ''}`}
                              >
                                {currentQ.emoji}
                                {removed && (
                                  <span className="absolute inset-0 flex items-center justify-center text-rose-600 font-bold text-2xl">
                                    ✕
                                  </span>
                                )}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

            {/* Grade 1 Compare */}
            {currentQ.kind === 'compare' &&
              currentQ.leftNum !== undefined &&
              currentQ.rightNum !== undefined && (
                <div className="w-full grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-5 max-w-lg">
                  <div className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 text-center">
                    <div className="font-display text-4xl sm:text-5xl font-extrabold text-sky-700 tabular-nums">
                      {currentQ.leftNum}
                    </div>
                    <div className="flex flex-wrap justify-center gap-0.5 mt-2 text-lg sm:text-xl min-h-[28px]">
                      {Array.from({ length: currentQ.leftNum }).map((_, i) => (
                        <span key={i}>{currentQ.emoji}</span>
                      ))}
                    </div>
                  </div>
                  <div
                    className={`w-12 h-12 sm:w-16 sm:h-16 rounded-2xl border-2 border-dashed flex items-center justify-center font-display text-3xl sm:text-4xl font-extrabold ${
                      selectedValue !== null
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                        : 'bg-white border-sky-400 text-sky-500'
                    }`}
                  >
                    {selectedValue !== null ? currentQ.correctAnswer : '?'}
                  </div>
                  <div className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 text-center">
                    <div className="font-display text-4xl sm:text-5xl font-extrabold text-orange-600 tabular-nums">
                      {currentQ.rightNum}
                    </div>
                    <div className="flex flex-wrap justify-center gap-0.5 mt-2 text-lg sm:text-xl min-h-[28px]">
                      {Array.from({ length: currentQ.rightNum }).map((_, i) => (
                        <span key={i}>{currentQ.emoji}</span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

            {/* Grade 1 Letter Recognition */}
            {currentQ.kind === 'letter_pick' && (
              <div className="flex flex-col items-center gap-3 text-center">
                <button
                  type="button"
                  onClick={() => speakVietnamese(currentQ.speakPrompt, { force: true })}
                  className="tactile-card min-h-[70px] px-6 rounded-3xl bg-orange-500 hover:bg-orange-600 text-white shadow-[0_4px_0_#C2410C] flex items-center gap-3 font-bold text-base sm:text-lg cursor-pointer"
                >
                  <Volume2 className="w-6 h-6" aria-hidden="true" />
                  Bấm để nghe phát âm
                </button>
                <div className="flex items-center gap-2 text-slate-700">
                  <span className="text-3xl">{currentQ.exampleEmoji}</span>
                  <span className="text-sm sm:text-base font-medium">
                    Có trong từ <strong>&ldquo;{currentQ.exampleWord}&rdquo;</strong>
                  </span>
                </div>
              </div>
            )}

            {/* Grade 1 Syllable Blending */}
            {currentQ.kind === 'syllable_blend' && (
              <div className="flex flex-col items-center gap-4 w-full">
                <div className="flex items-center justify-center gap-2 sm:gap-4 flex-wrap">
                  <button
                    type="button"
                    onClick={() => speakVietnamese(currentQ.onsetSpeak || currentQ.onset || '', { force: true })}
                    className="tactile-card min-w-[72px] h-20 sm:min-w-[84px] sm:h-24 rounded-2xl bg-sky-100 border-2 border-sky-300 text-sky-900 font-display text-4xl sm:text-5xl font-extrabold flex items-center justify-center cursor-pointer"
                  >
                    {currentQ.onset}
                  </button>
                  <span className="font-display text-3xl sm:text-4xl font-bold text-slate-400">+</span>
                  <button
                    type="button"
                    onClick={() => speakVietnamese(currentQ.rhymeSpeak || currentQ.rhyme || '', { force: true })}
                    className="tactile-card min-w-[72px] h-20 sm:min-w-[84px] sm:h-24 rounded-2xl bg-orange-100 border-2 border-orange-300 text-orange-900 font-display text-4xl sm:text-5xl font-extrabold flex items-center justify-center cursor-pointer"
                  >
                    {currentQ.rhyme}
                  </button>
                  <span className="font-display text-3xl sm:text-4xl font-bold text-slate-400">=</span>
                  <div
                    className={`min-w-[84px] h-20 sm:min-w-[100px] sm:h-24 px-3 rounded-2xl border-2 border-dashed flex items-center justify-center font-display text-4xl sm:text-5xl font-extrabold ${
                      selectedValue !== null
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                        : 'bg-white border-slate-300 text-slate-400'
                    }`}
                  >
                    {selectedValue !== null ? currentQ.syllableResult : '?'}
                  </div>
                </div>
                <div className="flex items-center gap-2.5 bg-white px-4 py-2 rounded-2xl border border-slate-200">
                  <span className="text-3xl">{currentQ.syllableEmoji}</span>
                  <span className="text-sm font-semibold text-slate-700">
                    {currentQ.syllableMeaning}
                  </span>
                </div>
              </div>
            )}

            {/* Display Formula / Text Badge (Grades 1-5) */}
            {currentQ.displayText && (
              <div className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 text-center tabular-nums px-2">
                {currentQ.displayText}
              </div>
            )}

            {/* Fill in the blank sentence card */}
            {currentQ.sentenceTemplate && (
              <div className="bg-white rounded-2xl border-2 border-dashed border-slate-300 px-5 py-4 text-center font-display text-xl sm:text-2xl font-bold text-slate-900 max-w-xl w-full">
                {selectedValue !== null
                  ? currentQ.sentenceTemplate.replace('___', currentQ.correctAnswer)
                  : currentQ.sentenceTemplate}
              </div>
            )}

            {/* English Audio Phrase Button */}
            {currentQ.audioPhrase && (
              <button
                type="button"
                onClick={() =>
                  speakText(currentQ.audioPhrase || '', {
                    lang: currentQ.audioPhraseLang ?? 'en-US',
                    force: true,
                  })
                }
                className="tactile-card min-h-[46px] px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm flex items-center gap-2 shadow-[0_3px_0_#4338CA] cursor-pointer"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                Nghe phát âm tiếng Anh
              </button>
            )}
          </div>
        )}

        {/* Word Order Interactive Builder */}
        {isWordOrder && currentQ.words ? (
          <div className="space-y-5">
            {/* Answer Slot Tray */}
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-500">
                Câu của bé (bấm vào từ đã xếp để bỏ ra):
              </p>
              <div
                className={`min-h-[76px] p-3.5 rounded-2xl border-2 border-dashed flex flex-wrap items-center gap-2 transition-colors ${
                  selectedValue === null
                    ? 'bg-slate-50 border-sky-300'
                    : isCorrect
                    ? 'bg-emerald-50 border-emerald-500'
                    : 'bg-rose-50 border-rose-400'
                }`}
              >
                {orderedIndices.length === 0 ? (
                  <span className="text-sm text-slate-400 px-1">
                    Chạm lần lượt các thẻ từ bên dưới để ghép thành câu đúng...
                  </span>
                ) : (
                  orderedIndices.map((wordIdx, posIdx) => (
                    <button
                      key={`${wordIdx}_${posIdx}`}
                      type="button"
                      disabled={selectedValue !== null}
                      onClick={() => handleRemoveOrderedToken(posIdx)}
                      className={`min-h-[46px] px-4 rounded-xl font-display font-bold text-base sm:text-lg border-2 cursor-pointer transition-all disabled:cursor-default ${
                        selectedValue === null
                          ? 'bg-sky-600 border-sky-700 text-white shadow-[0_3px_0_#0369A1]'
                          : isCorrect
                          ? 'bg-emerald-600 border-emerald-700 text-white'
                          : 'bg-rose-500 border-rose-600 text-white'
                      }`}
                    >
                      {currentQ.words![wordIdx]}
                    </button>
                  ))
                )}
              </div>
              {selectedValue !== null && !isCorrect && (
                <p className="text-sm font-semibold text-emerald-700 pt-1">
                  Đáp án đúng: <span className="underline">{currentQ.correctAnswer}</span>
                </p>
              )}
            </div>

            {/* Shuffled Word Bank */}
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-500">Các thẻ từ:</p>
              <div className="flex flex-wrap gap-2.5">
                {currentQ.words.map((word, idx) => {
                  const used = orderedIndices.includes(idx);
                  return (
                    <button
                      key={`${word}_${idx}`}
                      type="button"
                      disabled={used || selectedValue !== null}
                      onClick={() => handlePickWordToken(idx)}
                      className={`tactile-card min-h-[48px] px-4 rounded-xl font-display font-bold text-base sm:text-lg border-2 transition-all ${
                        used
                          ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-default shadow-none'
                          : 'bg-white border-slate-200 text-slate-900 shadow-[0_3px_0_#CBD5E1] hover:border-sky-400 hover:bg-sky-50/60 cursor-pointer'
                      }`}
                    >
                      {word}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            {selectedValue === null && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  disabled={orderedIndices.length === 0}
                  onClick={() => {
                    playTapSound();
                    setOrderedIndices([]);
                  }}
                  className="min-h-[46px] px-4 rounded-xl border border-slate-200 bg-white text-slate-600 font-semibold text-sm hover:bg-slate-50 disabled:opacity-40 cursor-pointer flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Xóa chọn lại
                </button>

                <button
                  type="button"
                  disabled={!allWordsPlaced}
                  onClick={handleSubmitWordOrder}
                  className={`tactile-card min-h-[50px] px-6 rounded-2xl font-display text-lg font-extrabold text-white shadow-[0_3px_0_rgba(0,0,0,0.2)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${meta.accentBg}`}
                >
                  Kiểm tra đáp án
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Options Grid (Multiple Choice, True/False, Fill Blank, Grade 1 Drills) */
          <div className={`grid gap-3 sm:gap-4 ${gridColsClass}`}>
            {currentQ.options.map((opt) => {
              const isPicked = selectedValue === opt.value;
              const isRightAnswer = opt.value === currentQ.correctAnswer;
              const isTF = currentQ.kind === 'true_false';

              let btnStyle =
                'bg-white border-slate-200 text-slate-900 shadow-[0_4px_0_#CBD5E1] hover:border-sky-400 hover:bg-sky-50/50';
              if (isTF && selectedValue === null) {
                btnStyle =
                  opt.value === 'Đúng'
                    ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900 shadow-[0_4px_0_#A7F3D0] hover:bg-emerald-100/70'
                    : 'bg-rose-50/60 border-rose-200 text-rose-900 shadow-[0_4px_0_#FECDD3] hover:bg-rose-100/70';
              }

              if (selectedValue !== null) {
                if (isRightAnswer) {
                  btnStyle =
                    'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-[0_4px_0_#059669]';
                } else if (isPicked && !isRightAnswer) {
                  btnStyle =
                    'bg-rose-50 border-rose-400 text-rose-800 shadow-[0_4px_0_#E11D48]';
                } else {
                  btnStyle = 'bg-slate-50 border-slate-200 text-slate-400 opacity-70';
                }
              }

              const isShort = opt.label.length <= 10;

              return (
                <button
                  key={opt.value}
                  type="button"
                  disabled={selectedValue !== null}
                  onClick={() => handleSelectOption(opt.value, opt.speakText || opt.label, opt.speakLang)}
                  className={`tactile-card min-h-[72px] sm:min-h-[82px] px-4 py-3 rounded-2xl border-2 flex flex-col items-center justify-center text-center cursor-pointer transition-colors disabled:cursor-default ${btnStyle} ${
                    shakingOption === opt.value ? 'animate-shake' : ''
                  }`}
                >
                  <span
                    className={`font-display font-extrabold leading-snug tabular-nums inline-flex items-center gap-2 ${
                      isShort ? 'text-2xl sm:text-3xl' : 'text-base sm:text-lg'
                    }`}
                  >
                    {isTF && opt.value === 'Đúng' && <Check className="w-6 h-6 shrink-0" aria-hidden="true" />}
                    {isTF && opt.value === 'Sai' && <X className="w-6 h-6 shrink-0" aria-hidden="true" />}
                    <span>{opt.label}</span>
                  </span>
                  {opt.subLabel && (
                    <span className="text-xs sm:text-sm font-semibold mt-1 opacity-80">
                      {opt.subLabel}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Feedback Banner */}
        {selectedValue !== null && (
          <div
            className={`mt-6 p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pop-in ${
              isCorrect
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <div className="flex items-start gap-3">
              {isCorrect ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <XCircle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div>
                <p className="font-display text-xl font-bold leading-tight">
                  {isCorrect ? 'Chính xác! +1 sao ⭐' : 'Chưa đúng rồi, xem giải thích nhé!'}
                </p>
                <p className="text-sm mt-0.5">{currentQ.explanation}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className={`tactile-card min-h-[50px] px-6 rounded-2xl font-bold text-white shadow-[0_3px_0_rgba(0,0,0,0.2)] flex items-center justify-center gap-2 shrink-0 cursor-pointer whitespace-nowrap ${
                isCorrect ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-800 hover:bg-slate-900'
              }`}
            >
              {currentIndex + 1 < questions.length ? 'Câu tiếp theo' : 'Xem kết quả'}
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
