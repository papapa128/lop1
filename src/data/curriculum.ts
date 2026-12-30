import type { Question, QuizOption } from '../types';

export type DynamicLessonKey =
  | 'dem_hinh'
  | 'cong_tru'
  | 'so_sanh'
  | 'toan_tong_hop'
  | 'chu_cai'
  | 'ghep_van'
  | 'tv_tong_hop';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function makeNumericOptions(correct: number, min = 0, max = 10): QuizOption[] {
  const choices = new Set<number>([correct]);
  const offsets = shuffle([-3, -2, -1, 1, 2, 3]);
  for (const offset of offsets) {
    if (choices.size >= 4) break;
    const candidate = correct + offset;
    if (candidate >= min && candidate <= max) {
      choices.add(candidate);
    }
  }
  let fallback = min;
  while (choices.size < 4 && fallback <= max + 5) {
    choices.add(fallback);
    fallback++;
  }
  return shuffle(Array.from(choices)).map((num) => ({
    value: String(num),
    label: String(num),
    speakText: String(num),
  }));
}

const COUNTING_ITEMS = [
  { emoji: '🍎', name: 'quả táo' },
  { emoji: '🦆', name: 'chú vịt' },
  { emoji: '⭐', name: 'ngôi sao' },
  { emoji: '🍉', name: 'miếng dưa hấu' },
  { emoji: '🎈', name: 'quả bóng bay' },
  { emoji: '🐟', name: 'chú cá' },
  { emoji: '🌸', name: 'bông hoa' },
  { emoji: '🚗', name: 'chiếc ô tô' },
  { emoji: '🍓', name: 'quả dâu' },
  { emoji: '🐥', name: 'chú gà con' },
];

function createCountQuestion(index: number): Question {
  const item = pickRandom(COUNTING_ITEMS);
  const count = 2 + Math.floor(Math.random() * 9); // 2..10
  return {
    id: `count_${index}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    subject: 'toan',
    kind: 'count_emoji',
    prompt: `Bé hãy đếm xem có mấy ${item.name}?`,
    speakPrompt: `Bé hãy đếm xem có mấy ${item.name}?`,
    correctAnswer: String(count),
    options: makeNumericOptions(count, 1, 10),
    explanation: `Có tất cả ${count} ${item.name}!`,
    speakExplanation: `Đúng rồi! Có tất cả ${count} ${item.name}.`,
    emoji: item.emoji,
    count,
  };
}

function createAddSubQuestion(index: number): Question {
  const isAdd = Math.random() < 0.55;
  const item = pickRandom(COUNTING_ITEMS);
  let left = 0;
  let right = 0;
  let answer = 0;

  if (isAdd) {
    answer = 2 + Math.floor(Math.random() * 9); // 2..10
    left = 1 + Math.floor(Math.random() * (answer - 1));
    right = answer - left;
  } else {
    left = 2 + Math.floor(Math.random() * 9); // 2..10
    right = 1 + Math.floor(Math.random() * (left - 1));
    answer = left - right;
  }

  const opWord = isAdd ? 'cộng' : 'trừ';
  const symbol = isAdd ? '+' : '-';

  return {
    id: `addsub_${index}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    subject: 'toan',
    kind: 'add_sub',
    prompt: `${left} ${symbol} ${right} bằng mấy?`,
    speakPrompt: `${left} ${opWord} ${right} bằng mấy?`,
    correctAnswer: String(answer),
    options: makeNumericOptions(answer, 0, 10),
    explanation: `${left} ${symbol} ${right} = ${answer}`,
    speakExplanation: `${left} ${opWord} ${right} bằng ${answer}.`,
    emoji: item.emoji,
    leftNum: left,
    rightNum: right,
    operator: symbol,
  };
}

function createCompareQuestion(index: number): Question {
  const item = pickRandom(COUNTING_ITEMS);
  const left = 1 + Math.floor(Math.random() * 9);
  const roll = Math.random();
  let right = left;
  if (roll < 0.35) {
    right = left; // equal
  } else if (roll < 0.68 && left < 10) {
    right = Math.min(10, left + 1 + Math.floor(Math.random() * 4));
  } else {
    right = Math.max(1, left - 1 - Math.floor(Math.random() * 4));
  }

  const correctSymbol = left < right ? '<' : left > right ? '>' : '=';
  const word = left < right ? 'bé hơn' : left > right ? 'lớn hơn' : 'bằng';

  return {
    id: `cmp_${index}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    subject: 'toan',
    kind: 'compare',
    prompt: `Chọn dấu thích hợp: ${left}  ...  ${right}`,
    speakPrompt: `Số ${left} như thế nào với số ${right}? Bé hãy chọn dấu bé hơn, bằng, hoặc lớn hơn.`,
    correctAnswer: correctSymbol,
    options: [
      { value: '<', label: '<', subLabel: 'Bé hơn', speakText: 'Bé hơn' },
      { value: '=', label: '=', subLabel: 'Bằng', speakText: 'Bằng' },
      { value: '>', label: '>', subLabel: 'Lớn hơn', speakText: 'Lớn hơn' },
    ],
    explanation: `${left} ${correctSymbol} ${right} (${left} ${word} ${right})`,
    speakExplanation: `${left} ${word} ${right}.`,
    emoji: item.emoji,
    leftNum: left,
    rightNum: right,
  };
}

interface LetterItem {
  letter: string;
  speakName: string;
  word: string;
  emoji: string;
}

const VIETNAMESE_LETTERS: LetterItem[] = [
  { letter: 'a', speakName: 'a', word: 'quả na', emoji: '🍈' },
  { letter: 'ă', speakName: 'á', word: 'mặt trăng', emoji: '🌙' },
  { letter: 'â', speakName: 'ớ', word: 'con gấu', emoji: '🐻' },
  { letter: 'b', speakName: 'bờ', word: 'con bò', emoji: '🐄' },
  { letter: 'c', speakName: 'cờ', word: 'con cá', emoji: '🐟' },
  { letter: 'd', speakName: 'dờ', word: 'quả dừa', emoji: '🥥' },
  { letter: 'đ', speakName: 'đờ', word: 'cái đèn', emoji: '🏮' },
  { letter: 'e', speakName: 'e', word: 'em bé', emoji: '👶' },
  { letter: 'ê', speakName: 'ê', word: 'con dê', emoji: '🐐' },
  { letter: 'g', speakName: 'gờ', word: 'con gà', emoji: '🐓' },
  { letter: 'h', speakName: 'hờ', word: 'bông hoa', emoji: '🌸' },
  { letter: 'k', speakName: 'ca', word: 'cây kem', emoji: '🍦' },
  { letter: 'l', speakName: 'lờ', word: 'chiếc lá', emoji: '🍃' },
  { letter: 'm', speakName: 'mờ', word: 'con mèo', emoji: '🐱' },
  { letter: 'n', speakName: 'nờ', word: 'cái nón', emoji: '👒' },
  { letter: 'o', speakName: 'o', word: 'con ong', emoji: '🐝' },
  { letter: 'ô', speakName: 'ô', word: 'ô tô', emoji: '🚗' },
  { letter: 'ơ', speakName: 'ơ', word: 'quả bơ', emoji: '🥑' },
  { letter: 'r', speakName: 'rờ', word: 'con rùa', emoji: '🐢' },
  { letter: 's', speakName: 'sờ', word: 'con sóc', emoji: '🐿️' },
  { letter: 't', speakName: 'tờ', word: 'quả táo', emoji: '🍎' },
  { letter: 'u', speakName: 'u', word: 'đu đủ', emoji: '🥭' },
  { letter: 'ư', speakName: 'ư', word: 'sư tử', emoji: '🦁' },
  { letter: 'v', speakName: 'vờ', word: 'con vịt', emoji: '🦆' },
];

function createLetterQuestion(index: number, used: Set<string>): Question {
  const pool = VIETNAMESE_LETTERS.filter((l) => !used.has(l.letter));
  const target = pickRandom(pool.length ? pool : VIETNAMESE_LETTERS);
  used.add(target.letter);

  const distractors = shuffle(
    VIETNAMESE_LETTERS.filter((l) => l.letter !== target.letter)
  ).slice(0, 3);

  const options = shuffle([target, ...distractors]).map((l) => ({
    value: l.letter,
    label: l.letter,
    subLabel: l.letter.toUpperCase(),
    speakText: `chữ ${l.letter}`,
  }));

  return {
    id: `letter_${index}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    subject: 'tieng_viet',
    kind: 'letter_pick',
    prompt: `Đâu là chữ "${target.letter}"?`,
    speakPrompt: `Bé hãy nghe và tìm chữ ${target.letter}, như trong từ ${target.word}.`,
    correctAnswer: target.letter,
    options,
    explanation: `Chữ ${target.letter} (${target.letter.toUpperCase()}) có trong từ "${target.word}"`,
    speakExplanation: `Giỏi lắm! Chữ ${target.letter}, trong từ ${target.word}.`,
    letterDisplay: target.letter,
    exampleWord: target.word,
    exampleEmoji: target.emoji,
  };
}

interface SyllableItem {
  onset: string;
  onsetSpeak: string;
  rhyme: string;
  rhymeSpeak: string;
  result: string;
  meaning: string;
  emoji: string;
  distractors: string[];
}

const SYLLABLES: SyllableItem[] = [
  {
    onset: 'b',
    onsetSpeak: 'bờ',
    rhyme: 'a',
    rhymeSpeak: 'a',
    result: 'ba',
    meaning: 'số 3 / ba của bé',
    emoji: '👨‍👧',
    distractors: ['ca', 'be', 'bo'],
  },
  {
    onset: 'b',
    onsetSpeak: 'bờ',
    rhyme: 'à',
    rhymeSpeak: 'a huyền à',
    result: 'bà',
    meaning: 'bà nội, bà ngoại',
    emoji: '👵',
    distractors: ['cà', 'bá', 'ba'],
  },
  {
    onset: 'c',
    onsetSpeak: 'cờ',
    rhyme: 'á',
    rhymeSpeak: 'a sắc á',
    result: 'cá',
    meaning: 'con cá bơi',
    emoji: '🐟',
    distractors: ['bá', 'cà', 'có'],
  },
  {
    onset: 'g',
    onsetSpeak: 'gờ',
    rhyme: 'à',
    rhymeSpeak: 'a huyền à',
    result: 'gà',
    meaning: 'con gà gáy',
    emoji: '🐓',
    distractors: ['lạ', 'bà', 'ga'],
  },
  {
    onset: 'l',
    onsetSpeak: 'lờ',
    rhyme: 'á',
    rhymeSpeak: 'a sắc á',
    result: 'lá',
    meaning: 'chiếc lá xanh',
    emoji: '🍃',
    distractors: ['na', 'cá', 'lò'],
  },
  {
    onset: 'b',
    onsetSpeak: 'bờ',
    rhyme: 'ò',
    rhymeSpeak: 'o huyền ò',
    result: 'bò',
    meaning: 'con bò sữa',
    emoji: '🐄',
    distractors: ['cò', 'bo', 'bó'],
  },
  {
    onset: 'c',
    onsetSpeak: 'cờ',
    rhyme: 'ò',
    rhymeSpeak: 'o huyền ò',
    result: 'cò',
    meaning: 'con cò trắng',
    emoji: '🦢',
    distractors: ['bò', 'cá', 'co'],
  },
  {
    onset: 'm',
    onsetSpeak: 'mờ',
    rhyme: 'ẹ',
    rhymeSpeak: 'e nặng ẹ',
    result: 'mẹ',
    meaning: 'mẹ yêu thương',
    emoji: '👩',
    distractors: ['me', 'bé', 'lẹ'],
  },
  {
    onset: 'b',
    onsetSpeak: 'bờ',
    rhyme: 'é',
    rhymeSpeak: 'e sắc é',
    result: 'bé',
    meaning: 'em bé ngoan',
    emoji: '👶',
    distractors: ['me', 'ba', 'lê'],
  },
  {
    onset: 'c',
    onsetSpeak: 'cờ',
    rhyme: 'ỏ',
    rhymeSpeak: 'o hỏi ỏ',
    result: 'cỏ',
    meaning: 'đồng cỏ xanh',
    emoji: '🌿',
    distractors: ['cò', 'bò', 'nỏ'],
  },
  {
    onset: 'n',
    onsetSpeak: 'nờ',
    rhyme: 'a',
    rhymeSpeak: 'a',
    result: 'na',
    meaning: 'quả na thơm',
    emoji: '🍈',
    distractors: ['la', 'ba', 'no'],
  },
  {
    onset: 'm',
    onsetSpeak: 'mờ',
    rhyme: 'e',
    rhymeSpeak: 'e',
    result: 'me',
    meaning: 'quả me chua',
    emoji: '🫛',
    distractors: ['mẹ', 'be', 'le'],
  },
  {
    onset: 'v',
    onsetSpeak: 'vờ',
    rhyme: 'e',
    rhymeSpeak: 'e',
    result: 've',
    meaning: 'con ve kêu hè',
    emoji: '🪲',
    distractors: ['be', 'va', 'lê'],
  },
  {
    onset: 'l',
    onsetSpeak: 'lờ',
    rhyme: 'ê',
    rhymeSpeak: 'ê',
    result: 'lê',
    meaning: 'quả lê ngọt',
    emoji: '🍐',
    distractors: ['bê', 'lá', 'me'],
  },
  {
    onset: 'b',
    onsetSpeak: 'bờ',
    rhyme: 'ê',
    rhymeSpeak: 'ê',
    result: 'bê',
    meaning: 'con bê nhỏ',
    emoji: '🐮',
    distractors: ['lê', 'ba', 'bò'],
  },
  {
    onset: 'h',
    onsetSpeak: 'hờ',
    rhyme: 'ổ',
    rhymeSpeak: 'ô hỏi ổ',
    result: 'hổ',
    meaning: 'chúa sơn lâm',
    emoji: '🐯',
    distractors: ['hồ', 'cổ', 'bỏ'],
  },
];

function createSyllableQuestion(index: number, used: Set<string>): Question {
  const pool = SYLLABLES.filter((s) => !used.has(s.result));
  const item = pickRandom(pool.length ? pool : SYLLABLES);
  used.add(item.result);

  const options = shuffle([item.result, ...item.distractors]).map((word) => ({
    value: word,
    label: word,
    speakText: word,
  }));

  return {
    id: `syl_${index}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    subject: 'tieng_viet',
    kind: 'syllable_blend',
    prompt: `${item.onset} + ${item.rhyme} = ?`,
    speakPrompt: `Ghép vần: ${item.onsetSpeak} với ${item.rhymeSpeak} đọc là gì? Gợi ý: ${item.meaning}.`,
    correctAnswer: item.result,
    options,
    explanation: `${item.onset} + ${item.rhyme} = ${item.result} (${item.meaning})`,
    speakExplanation: `${item.onsetSpeak} ${item.rhymeSpeak} ${item.result}. ${item.meaning}.`,
    onset: item.onset,
    onsetSpeak: item.onsetSpeak,
    rhyme: item.rhyme,
    rhymeSpeak: item.rhymeSpeak,
    syllableResult: item.result,
    syllableMeaning: item.meaning,
    syllableEmoji: item.emoji,
  };
}

export function generateLessonQuestions(lessonType: DynamicLessonKey, count = 5): Question[] {
  const questions: Question[] = [];
  const usedLetters = new Set<string>();
  const usedSyllables = new Set<string>();

  for (let i = 0; i < count; i++) {
    switch (lessonType) {
      case 'dem_hinh':
        questions.push(createCountQuestion(i));
        break;
      case 'cong_tru':
        questions.push(createAddSubQuestion(i));
        break;
      case 'so_sanh':
        questions.push(createCompareQuestion(i));
        break;
      case 'toan_tong_hop': {
        const mod = i % 3;
        if (mod === 0) questions.push(createCountQuestion(i));
        else if (mod === 1) questions.push(createAddSubQuestion(i));
        else questions.push(createCompareQuestion(i));
        break;
      }
      case 'chu_cai':
        questions.push(createLetterQuestion(i, usedLetters));
        break;
      case 'ghep_van':
        questions.push(createSyllableQuestion(i, usedSyllables));
        break;
      case 'tv_tong_hop': {
        if (i % 2 === 0) questions.push(createSyllableQuestion(i, usedSyllables));
        else questions.push(createLetterQuestion(i, usedLetters));
        break;
      }
    }
  }

  return questions;
}
