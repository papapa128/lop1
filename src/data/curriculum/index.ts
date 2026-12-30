import type {
  CurriculumLesson,
  GradeCurriculum,
  GradeLevel,
  Question,
  SubjectId,
} from '../../types';
import { GRADE_1_CURRICULUM } from './grade1';
import { GRADE_2_CURRICULUM } from './grade2';
import { GRADE_3_CURRICULUM } from './grade3';
import { GRADE_4_CURRICULUM } from './grade4';
import { GRADE_5_CURRICULUM } from './grade5';
import { generateLessonQuestions } from '../curriculum';

export const ALL_GRADE_CURRICULA: Record<GradeLevel, GradeCurriculum> = {
  1: GRADE_1_CURRICULUM,
  2: GRADE_2_CURRICULUM,
  3: GRADE_3_CURRICULUM,
  4: GRADE_4_CURRICULUM,
  5: GRADE_5_CURRICULUM,
};

export interface ChapterGroup {
  title: string;
  lessons: CurriculumLesson[];
}

export function getChaptersForGradeAndSubject(
  grade: GradeLevel,
  subject: SubjectId
): ChapterGroup[] {
  const gradeData = ALL_GRADE_CURRICULA[grade];
  const subjectData = gradeData.subjects.find((s) => s.subject === subject);
  if (!subjectData) return [];

  return subjectData.chapters.map((ch) => ({
    title: ch.title,
    lessons: ch.lessons.map((lesson) => ({
      ...lesson,
      grade,
      subject,
      chapter: ch.title,
    })),
  }));
}

export function getLessonsForGradeAndSubject(
  grade: GradeLevel,
  subject: SubjectId
): CurriculumLesson[] {
  return getChaptersForGradeAndSubject(grade, subject).flatMap((ch) => ch.lessons);
}

export function getSubjectProgressPercent(
  grade: GradeLevel,
  subject: SubjectId,
  completedLessonIds: Set<string>
): { completed: number; total: number; percent: number } {
  const lessons = getLessonsForGradeAndSubject(grade, subject);
  const total = lessons.length;
  if (total === 0) return { completed: 0, total: 0, percent: 0 };
  const completed = lessons.filter((l) => completedLessonIds.has(l.id)).length;
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildQuestionsForLesson(lesson: CurriculumLesson): Question[] {
  if (lesson.generatorKey) {
    const mapKey =
      lesson.generatorKey === 'dem_hinh'
        ? 'dem_hinh'
        : lesson.generatorKey === 'cong_tru_10'
        ? 'cong_tru'
        : lesson.generatorKey === 'so_sanh_10'
        ? 'so_sanh'
        : lesson.generatorKey === 'chu_cai_1'
        ? 'chu_cai'
        : 'ghep_van';
    return generateLessonQuestions(mapKey, 5);
  }

  return lesson.questions.map((q, idx) => ({
    ...q,
    id: `${lesson.id}_q${idx}_${Date.now()}`,
    subject: lesson.subject,
    grade: lesson.grade,
    words: q.words ? shuffle(q.words) : undefined,
    options:
      q.kind === 'true_false' || q.kind === 'word_order'
        ? q.options
        : shuffle(q.options),
  }));
}
