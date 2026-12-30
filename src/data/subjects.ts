import type { GradeLevel, SubjectId } from '../types';

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  shortName: string;
  grades: GradeLevel[];
  noteByGrade?: Partial<Record<GradeLevel, string>>;
  description: string;
  bgSoft: string;
  borderColor: string;
  hoverBorder: string;
  textColor: string;
  accentBg: string;
  barColor: string;
  shadowColor: string;
}

export const SUBJECT_LIST: SubjectMeta[] = [
  {
    id: 'tieng_viet',
    name: 'Tiếng Việt',
    shortName: 'Tiếng Việt',
    grades: [1, 2, 3, 4, 5],
    description: 'Đọc hiểu, luyện từ và câu, chính tả, biện pháp tu từ và cảm thụ.',
    bgSoft: 'bg-orange-50',
    borderColor: 'border-orange-200',
    hoverBorder: 'hover:border-orange-400',
    textColor: 'text-orange-800',
    accentBg: 'bg-orange-600',
    barColor: 'bg-orange-500',
    shadowColor: 'shadow-[0_4px_0_#CBD5E1]',
  },
  {
    id: 'toan',
    name: 'Toán',
    shortName: 'Toán',
    grades: [1, 2, 3, 4, 5],
    description: 'Số học, phép tính, hình học, đo lường và giải toán có lời văn.',
    bgSoft: 'bg-sky-50',
    borderColor: 'border-sky-200',
    hoverBorder: 'hover:border-sky-400',
    textColor: 'text-sky-800',
    accentBg: 'bg-sky-600',
    barColor: 'bg-sky-500',
    shadowColor: 'shadow-[0_4px_0_#CBD5E1]',
  },
  {
    id: 'tieng_anh',
    name: 'Tiếng Anh',
    shortName: 'Tiếng Anh',
    grades: [1, 2, 3, 4, 5],
    noteByGrade: {
      1: 'Làm quen',
      2: 'Làm quen',
      3: 'Bắt buộc',
      4: 'Bắt buộc',
      5: 'Bắt buộc',
    },
    description: 'Từ vựng, mẫu câu giao tiếp và ngữ pháp kèm giọng đọc Anh ngữ.',
    bgSoft: 'bg-indigo-50',
    borderColor: 'border-indigo-200',
    hoverBorder: 'hover:border-indigo-400',
    textColor: 'text-indigo-800',
    accentBg: 'bg-indigo-600',
    barColor: 'bg-indigo-500',
    shadowColor: 'shadow-[0_4px_0_#CBD5E1]',
  },
  {
    id: 'tnxh',
    name: 'Tự nhiên và Xã hội',
    shortName: 'TN & XH',
    grades: [1, 2, 3],
    description: 'Gia đình, trường học, cộng đồng, thực vật, động vật và Trái Đất.',
    bgSoft: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    hoverBorder: 'hover:border-emerald-400',
    textColor: 'text-emerald-800',
    accentBg: 'bg-emerald-600',
    barColor: 'bg-emerald-500',
    shadowColor: 'shadow-[0_4px_0_#CBD5E1]',
  },
  {
    id: 'khoa_hoc',
    name: 'Khoa học',
    shortName: 'Khoa học',
    grades: [4, 5],
    description: 'Chất, năng lượng, thực vật, động vật, nấm, vi khuẩn và môi trường.',
    bgSoft: 'bg-teal-50',
    borderColor: 'border-teal-200',
    hoverBorder: 'hover:border-teal-400',
    textColor: 'text-teal-800',
    accentBg: 'bg-teal-600',
    barColor: 'bg-teal-500',
    shadowColor: 'shadow-[0_4px_0_#CBD5E1]',
  },
  {
    id: 'su_dia',
    name: 'Lịch sử và Địa lí',
    shortName: 'Sử & Địa',
    grades: [4, 5],
    description: 'Bản đồ, vùng miền, biển đảo Việt Nam và dấu mốc lịch sử.',
    bgSoft: 'bg-amber-50',
    borderColor: 'border-amber-200',
    hoverBorder: 'hover:border-amber-400',
    textColor: 'text-amber-800',
    accentBg: 'bg-amber-600',
    barColor: 'bg-amber-500',
    shadowColor: 'shadow-[0_4px_0_#CBD5E1]',
  },
  {
    id: 'tin_cong_nghe',
    name: 'Tin học và Công nghệ',
    shortName: 'Tin & CN',
    grades: [3, 4, 5],
    description: 'Máy tính, Internet an toàn, Word/PowerPoint, Scratch và kỹ thuật.',
    bgSoft: 'bg-cyan-50',
    borderColor: 'border-cyan-200',
    hoverBorder: 'hover:border-cyan-400',
    textColor: 'text-cyan-800',
    accentBg: 'bg-cyan-600',
    barColor: 'bg-cyan-500',
    shadowColor: 'shadow-[0_4px_0_#CBD5E1]',
  },
  {
    id: 'dao_duc',
    name: 'Đạo đức',
    shortName: 'Đạo đức',
    grades: [1, 2, 3, 4, 5],
    description: 'Lễ phép, trung thực, yêu thương, giao thông an toàn và ứng xử.',
    bgSoft: 'bg-rose-50',
    borderColor: 'border-rose-200',
    hoverBorder: 'hover:border-rose-400',
    textColor: 'text-rose-800',
    accentBg: 'bg-rose-600',
    barColor: 'bg-rose-500',
    shadowColor: 'shadow-[0_4px_0_#CBD5E1]',
  },
  {
    id: 'am_nhac',
    name: 'Âm nhạc',
    shortName: 'Âm nhạc',
    grades: [1, 2, 3, 4, 5],
    description: 'Nhịp phách, cao độ, 7 nốt nhạc và nhạc cụ dân tộc, phương Tây.',
    bgSoft: 'bg-violet-50',
    borderColor: 'border-violet-200',
    hoverBorder: 'hover:border-violet-400',
    textColor: 'text-violet-800',
    accentBg: 'bg-violet-600',
    barColor: 'bg-violet-500',
    shadowColor: 'shadow-[0_4px_0_#CBD5E1]',
  },
  {
    id: 'mi_thuat',
    name: 'Mĩ thuật',
    shortName: 'Mĩ thuật',
    grades: [1, 2, 3, 4, 5],
    description: 'Màu sắc cơ bản, gam nóng/lạnh, đường nét và hình khối hội họa.',
    bgSoft: 'bg-pink-50',
    borderColor: 'border-pink-200',
    hoverBorder: 'hover:border-pink-400',
    textColor: 'text-pink-800',
    accentBg: 'bg-pink-600',
    barColor: 'bg-pink-500',
    shadowColor: 'shadow-[0_4px_0_#CBD5E1]',
  },
  {
    id: 'hdtn_gdtc',
    name: 'HĐTN & GDTC',
    shortName: 'HĐTN & GDTC',
    grades: [1, 2, 3, 4, 5],
    description: 'Kỹ năng tự phục vụ, an toàn phòng tai nạn và rèn luyện thể chất.',
    bgSoft: 'bg-lime-50',
    borderColor: 'border-lime-300',
    hoverBorder: 'hover:border-lime-500',
    textColor: 'text-lime-800',
    accentBg: 'bg-lime-600',
    barColor: 'bg-lime-500',
    shadowColor: 'shadow-[0_4px_0_#CBD5E1]',
  },
];

export function getSubjectsForGrade(grade: GradeLevel): SubjectMeta[] {
  return SUBJECT_LIST.filter((s) => s.grades.includes(grade));
}

export function getSubjectMeta(id: SubjectId): SubjectMeta {
  return SUBJECT_LIST.find((s) => s.id === id) ?? SUBJECT_LIST[0];
}
