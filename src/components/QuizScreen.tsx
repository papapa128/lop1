import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Home,
  RotateCcw,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import { LESSON_LABELS, type LessonType, type Question, type SubjectId } from '../types';
import { generateLessonQuestions } from '../data/curriculum';
import {
  playCorrectSound,
  playFanfareSound,
  playTapSound,
  playWrongSound,
  speakVietnamese,
  stopSpeech,
} from '../lib/audio';

interface QuizScreenProps {
  subject: SubjectId;
  lessonType: LessonType;
  childName: string;
  onCorrectAnswer: () => Promise<void>;
  onLessonComplete: (result: {
    subject: SubjectId;
    lesson_type: LessonType;
    score: number;
    total_questions: number;
    stars_earned: number;
  }) => Promise<void>;
  onExit: () => void;
  onGoShop: () => void;
}

const TOTAL_QUESTIONS = 5;

const CONFETTI_COLORS = ['#0284C7', '#EA580C', '#F59E0B', '#059669', '#EC4899', '#6366F1'];

export function QuizScreen({
  subject,
  lessonType,
  childName,
  onCorrectAnswer,
  onLessonComplete,
  onExit,
  onGoShop,
}: QuizScreenProps) {
  const [questions, setQuestions] = useState<Question[]>(() =>
    generateLessonQuestions(lessonType, TOTAL_QUESTIONS)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedValue, setSelectedValue] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [savingLog, setSavingLog] = useState(false);
  const [tappedCountIndices, setTappedCountIndices] = useState<number[]>([]);
  const [shakingOption, setShakingOption] = useState<string | null>(null);

  const isMath = subject === 'toan';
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

  // Auto-read question in Vietnamese when advancing
  useEffect(() => {
    if (!finished && currentQ) {
      setTappedCountIndices([]);
      const timer = window.setTimeout(() => {
        speakVietnamese(currentQ.speakPrompt);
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

  const handleSelectOption = async (value: string, speakLabel?: string) => {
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
      const wrongHint = speakLabel ? `Bé vừa chọn ${speakLabel}. ` : '';
      speakVietnamese(`${wrongHint}Chưa đúng rồi. ${currentQ.speakExplanation}`);
    }
  };

  const handleNext = async () => {
    playTapSound();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedValue(null);
      setIsCorrect(null);
    } else {
      setFinished(true);
      playFanfareSound();
      speakVietnamese(
        score >= 4
          ? `Xuất sắc quá ${childName} ơi! Bé đạt ${score} trên ${questions.length} điểm và nhận được ${score} ngôi sao!`
          : `Chúc mừng ${childName} đã hoàn thành bài học! Bé nhận được ${score} ngôi sao!`
      );
      setSavingLog(true);
      try {
        await onLessonComplete({
          subject,
          lesson_type: lessonType,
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
    setQuestions(generateLessonQuestions(lessonType, TOTAL_QUESTIONS));
    setCurrentIndex(0);
    setSelectedValue(null);
    setIsCorrect(null);
    setScore(0);
    setFinished(false);
    setTappedCountIndices([]);
  };

  if (finished) {
    const praise =
      score === questions.length
        ? 'Tuyệt đỉnh! Đúng tất cả!'
        : score >= 4
        ? 'Bé làm giỏi lắm!'
        : score >= 2
        ? 'Cố gắng rất tốt!'
        : 'Cùng luyện thêm nhé!';

    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="relative overflow-hidden bg-white rounded-3xl border border-slate-200 shadow-sm p-7 sm:p-10 text-center animate-pop-in">
          {/* Confetti celebration */}
          {score >= 3 && (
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
            <div className="flex justify-center gap-1.5 mb-4">
              {Array.from({ length: questions.length }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-10 h-10 sm:w-12 sm:h-12 transition-transform ${
                    i < score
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
              {LESSON_LABELS[lessonType]}
              {savingLog ? ' · Đang lưu kết quả...' : ' · Đã lưu vào lịch sử học tập'}
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className={`tactile-card min-h-[54px] rounded-2xl font-bold text-white shadow-[0_4px_0_rgba(0,0,0,0.2)] flex items-center justify-center gap-2 cursor-pointer ${
                  isMath ? 'bg-sky-600 hover:bg-sky-700' : 'bg-orange-600 hover:bg-orange-700'
                }`}
              >
                <RotateCcw className="w-5 h-5" aria-hidden="true" />
                Làm bài mới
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
              Về trang chủ
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
      {/* Top Progress Strip */}
      <div className="flex items-center gap-3 mb-5">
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
                  ? isMath
                    ? 'bg-sky-500'
                    : 'bg-orange-500'
                  : 'bg-slate-200'
              }`}
            />
          ))}
        </div>

        <span className="text-sm font-bold text-slate-600 tabular-nums whitespace-nowrap shrink-0">
          {currentIndex + 1}/{questions.length}
        </span>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8 animate-pop-in">
        {/* Prompt + Big Speaker Button */}
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            <p className={`text-xs font-bold mb-1 ${isMath ? 'text-sky-700' : 'text-orange-700'}`}>
              {LESSON_LABELS[lessonType]}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
              {currentQ.prompt}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => speakVietnamese(currentQ.speakPrompt, { force: true })}
            aria-label="Nghe đọc câu hỏi"
            className={`tactile-card min-h-[48px] px-3.5 sm:px-4 rounded-2xl border-2 font-bold text-sm flex items-center gap-1.5 shrink-0 cursor-pointer ${
              isMath
                ? 'bg-sky-50 border-sky-200 text-sky-800 hover:bg-sky-100'
                : 'bg-orange-50 border-orange-200 text-orange-800 hover:bg-orange-100'
            }`}
          >
            <Volume2 className="w-5 h-5" aria-hidden="true" />
            <span className="hidden sm:inline">Nghe</span>
          </button>
        </div>

        {/* Interactive Visual Stage */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 sm:p-6 mb-6 min-h-[156px] flex flex-col items-center justify-center">
          {/* 1. Count Emojis (tappable to count aloud!) */}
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
              <p className="text-xs text-slate-500 mt-4">
                Mẹo: Bé chạm vào từng hình để đếm to lên nhé!
              </p>
            </div>
          )}

          {/* 2. Add / Subtract with visual helper */}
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

          {/* 3. Compare numbers with visual groups */}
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

          {/* 4. Vietnamese Letter Recognition */}
          {currentQ.kind === 'letter_pick' && (
            <div className="flex flex-col items-center gap-3 text-center">
              <button
                type="button"
                onClick={() => speakVietnamese(currentQ.speakPrompt, { force: true })}
                className="tactile-card min-h-[76px] px-7 rounded-3xl bg-orange-500 hover:bg-orange-600 text-white shadow-[0_4px_0_#C2410C] flex items-center gap-3 font-bold text-lg cursor-pointer"
              >
                <Volume2 className="w-7 h-7" aria-hidden="true" />
                Bấm để nghe phát âm
              </button>
              <div className="flex items-center gap-2 text-slate-700 mt-1">
                <span className="text-3xl">{currentQ.exampleEmoji}</span>
                <span className="text-sm sm:text-base font-medium">
                  Có trong từ <strong>&ldquo;{currentQ.exampleWord}&rdquo;</strong>
                </span>
              </div>
            </div>
          )}

          {/* 5. Vietnamese Syllable Blending */}
          {currentQ.kind === 'syllable_blend' && (
            <div className="flex flex-col items-center gap-4 w-full">
              <div className="flex items-center justify-center gap-2 sm:gap-4 flex-wrap">
                <button
                  type="button"
                  onClick={() => speakVietnamese(currentQ.onsetSpeak || currentQ.onset || '', { force: true })}
                  className="tactile-card min-w-[72px] h-20 sm:min-w-[84px] sm:h-24 rounded-2xl bg-sky-100 border-2 border-sky-300 text-sky-900 font-display text-4xl sm:text-5xl font-extrabold flex items-center justify-center cursor-pointer"
                  title="Bấm để nghe âm đầu"
                >
                  {currentQ.onset}
                </button>
                <span className="font-display text-3xl sm:text-4xl font-bold text-slate-400">+</span>
                <button
                  type="button"
                  onClick={() => speakVietnamese(currentQ.rhymeSpeak || currentQ.rhyme || '', { force: true })}
                  className="tactile-card min-w-[72px] h-20 sm:min-w-[84px] sm:h-24 rounded-2xl bg-orange-100 border-2 border-orange-300 text-orange-900 font-display text-4xl sm:text-5xl font-extrabold flex items-center justify-center cursor-pointer"
                  title="Bấm để nghe vần"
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
              <p className="text-xs text-slate-500">
                Chạm vào từng ô chữ để nghe đánh vần từng âm
              </p>
            </div>
          )}
        </div>

        {/* Answer Options */}
        <div
          className={`grid gap-3 sm:gap-4 ${
            currentQ.options.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
          }`}
        >
          {currentQ.options.map((opt) => {
            const isPicked = selectedValue === opt.value;
            const isRightAnswer = opt.value === currentQ.correctAnswer;

            let btnStyle =
              'bg-white border-slate-200 text-slate-900 shadow-[0_4px_0_#CBD5E1] hover:border-sky-400 hover:bg-sky-50/50';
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

            return (
              <button
                key={opt.value}
                type="button"
                disabled={selectedValue !== null}
                onClick={() => handleSelectOption(opt.value, opt.speakText || opt.label)}
                className={`tactile-card min-h-[76px] sm:min-h-[88px] px-3 py-3 rounded-2xl border-2 flex flex-col items-center justify-center cursor-pointer transition-colors disabled:cursor-default ${btnStyle} ${
                  shakingOption === opt.value ? 'animate-shake' : ''
                }`}
              >
                <span className="font-display text-3xl sm:text-4xl font-extrabold leading-none tabular-nums">
                  {opt.label}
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

        {/* Feedback Banner & Next Button */}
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
                  {isCorrect ? 'Chính xác! +1 sao ⭐' : 'Chưa đúng rồi, xem đáp án nhé!'}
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
