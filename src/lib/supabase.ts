import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { GradeLevel, LearningLog, StudentProfile, SubjectId } from '../types';

const DEFAULT_SUPABASE_URL = 'https://' + 'declmrzyplwdqchuufcs' + '.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRlY2xtcnp5cGx3ZHFjaHV1ZmNzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg1OTAxNTAsImV4cCI6MjExNDE2NjE1MH0.c8xqjB53jTgWslF_ayyRxweH8IQ2uPtvV6Ii7fFrPT0';

function cleanEnv(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/^['"]|['"]$/g, '');
}

const supabaseUrl = cleanEnv(import.meta.env.VITE_SUPABASE_URL) || DEFAULT_SUPABASE_URL;
const supabaseAnonKey =
  cleanEnv(import.meta.env.VITE_SUPABASE_ANON_KEY) || DEFAULT_SUPABASE_ANON_KEY;

const isPlaceholderUrl = false;
const isPlaceholderKey = false;

export const supabaseEnvStatus = {
  hasUrl: Boolean(supabaseUrl),
  hasAnonKey: Boolean(supabaseAnonKey),
};

export const isSupabaseConfigured =
  Boolean(supabaseUrl && supabaseAnonKey);


let client: SupabaseClient | null = null;
let clientInitError: string | null = null;

if (isSupabaseConfigured) {
  try {
    client = createClient(supabaseUrl, supabaseAnonKey);
  } catch (err) {
    clientInitError =
      err instanceof Error ? err.message : 'VITE_SUPABASE_URL không hợp lệ.';
  }
}

export const supabase: SupabaseClient | null = client;
export const supabaseInitError: string | null = clientInitError;

export async function testSupabaseConnection(): Promise<{
  ok: boolean;
  message: string;
}> {
  if (isPlaceholderUrl || isPlaceholderKey) {
    return {
      ok: false,
      message:
        'Đang dùng giá trị mặc định tạm trong src/lib/supabase.ts. Hãy thay bằng URL dự án Supabase và mã Publishable/Anon Key thật của bạn.',
    };
  }
  if (!supabaseUrl || !supabaseAnonKey) {
    const missing: string[] = [];
    if (!supabaseUrl) missing.push('VITE_SUPABASE_URL');
    if (!supabaseAnonKey) missing.push('VITE_SUPABASE_ANON_KEY');
    return {
      ok: false,
      message: `Thiếu biến môi trường trong Vite build/dev: ${missing.join(', ')}.`,
    };
  }
  if (!supabase) {
    return {
      ok: false,
      message: `Không khởi tạo được Supabase client: ${supabaseInitError || 'URL không hợp lệ'}.`,
    };
  }

  try {
    const [profilesRes, logsRes] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('learning_logs').select('id', { count: 'exact', head: true }),
    ]);

    if (profilesRes.error) {
      return {
        ok: false,
        message: `Đã nhận biến môi trường nhưng lỗi bảng "profiles": ${profilesRes.error.message}`,
      };
    }
    if (logsRes.error) {
      return {
        ok: false,
        message: `Đã nhận biến môi trường nhưng lỗi bảng "learning_logs": ${logsRes.error.message}`,
      };
    }

    return {
      ok: true,
      message: `Kết nối Supabase thành công (${getSupabaseUrlPreview()}). Bảng profiles & learning_logs sẵn sàng.`,
    };
  } catch (err) {
    return {
      ok: false,
      message: `Lỗi mạng khi kết nối Supabase: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

const LOCAL_PROFILES_KEY = 'be_hoc_vui_profiles_v1';
const LOCAL_LOGS_KEY = 'be_hoc_vui_logs_v1';
const ACTIVE_PROFILE_KEY = 'be_hoc_vui_active_profile_id';
const EQUIPPED_MAP_KEY = 'be_hoc_vui_equipped_stickers_v1';
const GRADE_MAP_KEY = 'be_hoc_vui_profile_grades_v1';
const COMPLETED_LESSONS_KEY = 'be_hoc_vui_completed_lessons_v1';

export const SUPABASE_SETUP_SQL = `-- 1. Bảng hồ sơ học sinh (profiles) - hỗ trợ Lớp 1 đến Lớp 5
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  pin text not null check (length(pin) = 4),
  avatar text not null default 'cat',
  grade integer not null default 1 check (grade between 1 and 5),
  stars integer not null default 0,
  unlocked_stickers text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- Nếu bạn đã tạo bảng trước đó, chạy lệnh này để thêm cột khối lớp (grade):
alter table public.profiles add column if not exists grade integer not null default 1;

-- 2. Bảng lịch sử học tập (learning_logs) - đa môn học Tiểu học
create table if not exists public.learning_logs (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null,
  lesson_type text not null,
  grade integer not null default 1,
  score integer not null,
  total_questions integer not null default 5,
  stars_earned integer not null,
  created_at timestamptz not null default now()
);

-- Nếu bạn đã tạo bảng learning_logs trước đó, chạy 2 lệnh sau để hỗ trợ đa môn & khối lớp:
alter table public.learning_logs drop constraint if exists learning_logs_subject_check;
alter table public.learning_logs add column if not exists grade integer not null default 1;

-- 3. Chỉ mục giúp tải lịch sử nhanh hơn
create index if not exists idx_learning_logs_profile_created
  on public.learning_logs(profile_id, created_at desc);

-- 4. Bật RLS & cho phép ứng dụng đọc/ghi (dùng với Anon/Publishable Key)
alter table public.profiles enable row level security;
alter table public.learning_logs enable row level security;

create policy "Cho phep doc ho so" on public.profiles for select using (true);
create policy "Cho phep tao ho so" on public.profiles for insert with check (true);
create policy "Cho phep cap nhat ho so" on public.profiles for update using (true);
create policy "Cho phep xoa ho so" on public.profiles for delete using (true);

create policy "Cho phep doc lich su" on public.learning_logs for select using (true);
create policy "Cho phep luu lich su" on public.learning_logs for insert with check (true);
create policy "Cho phep xoa lich su" on public.learning_logs for delete using (true);`;

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function clampGrade(raw: unknown): GradeLevel {
  const n = Number(raw);
  if (n === 2 || n === 3 || n === 4 || n === 5) return n;
  return 1;
}

function readLocalProfiles(): StudentProfile[] {
  try {
    const raw = localStorage.getItem(LOCAL_PROFILES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const gradeMap = readGradeMap();
    return parsed.map((p) => ({
      ...p,
      grade: clampGrade(p.grade ?? gradeMap[String(p.id)] ?? 1),
    }));
  } catch {
    return [];
  }
}

function writeLocalProfiles(profiles: StudentProfile[]): void {
  try {
    localStorage.setItem(LOCAL_PROFILES_KEY, JSON.stringify(profiles));
  } catch {
    // ignore quota errors
  }
}

function readLocalLogs(): LearningLog[] {
  try {
    const raw = localStorage.getItem(LOCAL_LOGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalLogs(logs: LearningLog[]): void {
  try {
    localStorage.setItem(LOCAL_LOGS_KEY, JSON.stringify(logs));
  } catch {
    // ignore quota errors
  }
}

function readEquippedMap(): Record<string, string | null> {
  try {
    const raw = localStorage.getItem(EQUIPPED_MAP_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeEquippedSticker(profileId: string, stickerId: string | null): void {
  const map = readEquippedMap();
  map[profileId] = stickerId;
  try {
    localStorage.setItem(EQUIPPED_MAP_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

function readGradeMap(): Record<string, GradeLevel> {
  try {
    const raw = localStorage.getItem(GRADE_MAP_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeGradeMap(profileId: string, grade: GradeLevel): void {
  const map = readGradeMap();
  map[profileId] = grade;
  try {
    localStorage.setItem(GRADE_MAP_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

function normalizeProfile(row: Record<string, unknown>): StudentProfile {
  const equippedMap = readEquippedMap();
  const gradeMap = readGradeMap();
  const id = String(row.id ?? '');
  const stickers = Array.isArray(row.unlocked_stickers)
    ? row.unlocked_stickers.map(String)
    : [];
  const grade = clampGrade(row.grade ?? gradeMap[id] ?? 1);
  return {
    id,
    name: String(row.name ?? 'Bé'),
    pin: String(row.pin ?? '0000'),
    avatar: String(row.avatar ?? 'cat'),
    grade,
    stars: Number.isFinite(Number(row.stars)) ? Number(row.stars) : 0,
    unlocked_stickers: stickers,
    equipped_sticker:
      equippedMap[id] ?? (row.equipped_sticker ? String(row.equipped_sticker) : null),
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

export function getSavedActiveProfileId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_PROFILE_KEY);
  } catch {
    return null;
  }
}

export function setSavedActiveProfileId(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(ACTIVE_PROFILE_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_PROFILE_KEY);
    }
  } catch {
    // ignore
  }
}

function readCompletedLessonsMap(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(COMPLETED_LESSONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getCompletedLessonIds(profileId: string | null): string[] {
  if (!profileId) return [];
  const map = readCompletedLessonsMap();
  const list = map[profileId];
  return Array.isArray(list) ? list.map(String) : [];
}

export function markLessonCompleted(profileId: string, lessonId: string): string[] {
  const map = readCompletedLessonsMap();
  const current = Array.isArray(map[profileId]) ? map[profileId].map(String) : [];
  if (current.includes(lessonId)) return current;
  const next = [...current, lessonId];
  map[profileId] = next;
  try {
    localStorage.setItem(COMPLETED_LESSONS_KEY, JSON.stringify(map));
  } catch {
    // ignore quota errors
  }
  return next;
}

export interface DataResult<T> {
  data: T;
  source: 'supabase' | 'local';
  error?: string;
}

export async function listProfiles(): Promise<DataResult<StudentProfile[]>> {
  if (supabase) {
    try {
      // Try reading with grade column first; gracefully fallback if table lacks grade column
      let res = await supabase
        .from('profiles')
        .select('id, name, pin, avatar, grade, stars, unlocked_stickers, created_at')
        .order('created_at', { ascending: true });

      if (res.error) {
        const fallback = await supabase
          .from('profiles')
          .select('id, name, pin, avatar, stars, unlocked_stickers, created_at')
          .order('created_at', { ascending: true });
        if (!fallback.error && fallback.data) {
          const profiles = fallback.data.map((row) =>
            normalizeProfile(row as Record<string, unknown>)
          );
          writeLocalProfiles(profiles);
          return { data: profiles, source: 'supabase' };
        }
        return {
          data: readLocalProfiles(),
          source: 'local',
          error: res.error.message,
        };
      }

      if (res.data) {
        const profiles = res.data.map((row) =>
          normalizeProfile(row as Record<string, unknown>)
        );
        writeLocalProfiles(profiles);
        return { data: profiles, source: 'supabase' };
      }
    } catch (err) {
      return {
        data: readLocalProfiles(),
        source: 'local',
        error: err instanceof Error ? err.message : 'Không kết nối được Supabase',
      };
    }
  }

  return { data: readLocalProfiles(), source: 'local' };
}

export async function createProfile(input: {
  name: string;
  pin: string;
  avatar: string;
  grade: GradeLevel;
}): Promise<DataResult<StudentProfile>> {
  const cleanName = input.name.trim();
  const cleanPin = input.pin.trim();
  const grade = clampGrade(input.grade);

  if (!cleanName) {
    throw new Error('Vui lòng nhập tên bé.');
  }
  if (!/^\d{4}$/.test(cleanPin)) {
    throw new Error('Mã PIN cần đúng 4 chữ số.');
  }

  if (supabase) {
    try {
      const withGrade = await supabase
        .from('profiles')
        .insert({
          name: cleanName,
          pin: cleanPin,
          avatar: input.avatar,
          grade,
          stars: 0,
          unlocked_stickers: [],
        })
        .select('id, name, pin, avatar, grade, stars, unlocked_stickers, created_at')
        .single();

      if (!withGrade.error && withGrade.data) {
        const profile = normalizeProfile(withGrade.data as Record<string, unknown>);
        writeGradeMap(profile.id, grade);
        writeLocalProfiles([...readLocalProfiles(), { ...profile, grade }]);
        return { data: { ...profile, grade }, source: 'supabase' };
      }

      // Retry without grade column for older tables
      const withoutGrade = await supabase
        .from('profiles')
        .insert({
          name: cleanName,
          pin: cleanPin,
          avatar: input.avatar,
          stars: 0,
          unlocked_stickers: [],
        })
        .select('id, name, pin, avatar, stars, unlocked_stickers, created_at')
        .single();

      if (!withoutGrade.error && withoutGrade.data) {
        const profile = normalizeProfile(withoutGrade.data as Record<string, unknown>);
        writeGradeMap(profile.id, grade);
        writeLocalProfiles([...readLocalProfiles(), { ...profile, grade }]);
        return { data: { ...profile, grade }, source: 'supabase' };
      }
    } catch {
      // fall through to local storage so child can still start
    }
  }

  const newProfile: StudentProfile = {
    id: generateId(),
    name: cleanName,
    pin: cleanPin,
    avatar: input.avatar,
    grade,
    stars: 0,
    unlocked_stickers: [],
    equipped_sticker: null,
    created_at: new Date().toISOString(),
  };
  writeGradeMap(newProfile.id, grade);
  writeLocalProfiles([...readLocalProfiles(), newProfile]);
  return { data: newProfile, source: 'local' };
}

export async function updateProfileGrade(
  profileId: string,
  grade: GradeLevel
): Promise<{ source: 'supabase' | 'local'; error?: string }> {
  const safeGrade = clampGrade(grade);
  writeGradeMap(profileId, safeGrade);
  const local = readLocalProfiles().map((p) =>
    p.id === profileId ? { ...p, grade: safeGrade } : p
  );
  writeLocalProfiles(local);

  if (supabase) {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ grade: safeGrade })
        .eq('id', profileId);
      if (!error) return { source: 'supabase' };
      return { source: 'local', error: error.message };
    } catch (err) {
      return {
        source: 'local',
        error: err instanceof Error ? err.message : 'Lỗi cập nhật khối lớp',
      };
    }
  }

  return { source: 'local' };
}

export async function updateProfileStars(
  profileId: string,
  newStars: number
): Promise<{ source: 'supabase' | 'local'; error?: string }> {
  const safeStars = Math.max(0, Math.round(newStars));
  const local = readLocalProfiles().map((p) =>
    p.id === profileId ? { ...p, stars: safeStars } : p
  );
  writeLocalProfiles(local);

  if (supabase) {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ stars: safeStars })
        .eq('id', profileId);

      if (!error) return { source: 'supabase' };
      return { source: 'local', error: error.message };
    } catch (err) {
      return {
        source: 'local',
        error: err instanceof Error ? err.message : 'Lỗi cập nhật sao',
      };
    }
  }

  return { source: 'local' };
}

export async function unlockProfileSticker(
  profileId: string,
  newStars: number,
  unlockedStickers: string[]
): Promise<{ source: 'supabase' | 'local'; error?: string }> {
  const safeStars = Math.max(0, Math.round(newStars));
  const local = readLocalProfiles().map((p) =>
    p.id === profileId
      ? { ...p, stars: safeStars, unlocked_stickers: unlockedStickers }
      : p
  );
  writeLocalProfiles(local);

  if (supabase) {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          stars: safeStars,
          unlocked_stickers: unlockedStickers,
        })
        .eq('id', profileId);

      if (!error) return { source: 'supabase' };
      return { source: 'local', error: error.message };
    } catch (err) {
      return {
        source: 'local',
        error: err instanceof Error ? err.message : 'Lỗi lưu sticker',
      };
    }
  }

  return { source: 'local' };
}

export function setEquippedSticker(profileId: string, stickerId: string | null): void {
  writeEquippedSticker(profileId, stickerId);
  const local = readLocalProfiles().map((p) =>
    p.id === profileId ? { ...p, equipped_sticker: stickerId } : p
  );
  writeLocalProfiles(local);
}

export async function deleteProfile(profileId: string): Promise<{ source: 'supabase' | 'local' }> {
  writeLocalProfiles(readLocalProfiles().filter((p) => p.id !== profileId));
  writeLocalLogs(readLocalLogs().filter((l) => l.profile_id !== profileId));
  if (getSavedActiveProfileId() === profileId) {
    setSavedActiveProfileId(null);
  }

  if (supabase) {
    try {
      const { error } = await supabase.from('profiles').delete().eq('id', profileId);
      if (!error) return { source: 'supabase' };
    } catch {
      // ignore
    }
  }

  return { source: 'local' };
}

export async function saveLearningLog(input: {
  profile_id: string;
  subject: SubjectId;
  lesson_type: string;
  grade: GradeLevel;
  score: number;
  total_questions: number;
  stars_earned: number;
}): Promise<DataResult<LearningLog>> {
  const localLog: LearningLog = {
    id: generateId(),
    ...input,
    created_at: new Date().toISOString(),
  };

  if (supabase) {
    try {
      const withGrade = await supabase
        .from('learning_logs')
        .insert({
          profile_id: input.profile_id,
          subject: input.subject,
          lesson_type: input.lesson_type,
          grade: input.grade,
          score: input.score,
          total_questions: input.total_questions,
          stars_earned: input.stars_earned,
        })
        .select('id, profile_id, subject, lesson_type, grade, score, total_questions, stars_earned, created_at')
        .single();

      if (!withGrade.error && withGrade.data) {
        const log = withGrade.data as LearningLog;
        writeLocalLogs([log, ...readLocalLogs()]);
        return { data: log, source: 'supabase' };
      }

      // Fallback for older table without grade column
      const fallback = await supabase
        .from('learning_logs')
        .insert({
          profile_id: input.profile_id,
          subject: input.subject,
          lesson_type: input.lesson_type,
          score: input.score,
          total_questions: input.total_questions,
          stars_earned: input.stars_earned,
        })
        .select('id, profile_id, subject, lesson_type, score, total_questions, stars_earned, created_at')
        .single();

      if (!fallback.error && fallback.data) {
        const log = { ...(fallback.data as LearningLog), grade: input.grade };
        writeLocalLogs([log, ...readLocalLogs()]);
        return { data: log, source: 'supabase' };
      }
    } catch {
      // fall through
    }
  }

  writeLocalLogs([localLog, ...readLocalLogs()]);
  return { data: localLog, source: 'local' };
}

export async function fetchLearningLogs(profileId?: string): Promise<DataResult<LearningLog[]>> {
  if (supabase) {
    try {
      let query = supabase
        .from('learning_logs')
        .select('id, profile_id, subject, lesson_type, grade, score, total_questions, stars_earned, created_at')
        .order('created_at', { ascending: false })
        .limit(150);

      if (profileId) {
        query = query.eq('profile_id', profileId);
      }

      const res = await query;
      if (!res.error && res.data) {
        return { data: res.data as LearningLog[], source: 'supabase' };
      }

      let fallbackQuery = supabase
        .from('learning_logs')
        .select('id, profile_id, subject, lesson_type, score, total_questions, stars_earned, created_at')
        .order('created_at', { ascending: false })
        .limit(150);
      if (profileId) {
        fallbackQuery = fallbackQuery.eq('profile_id', profileId);
      }
      const fb = await fallbackQuery;
      if (!fb.error && fb.data) {
        return { data: fb.data as LearningLog[], source: 'supabase' };
      }
    } catch {
      // fall through
    }
  }

  const allLocal = readLocalLogs().sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
  const filtered = profileId ? allLocal.filter((l) => l.profile_id === profileId) : allLocal;
  return { data: filtered, source: 'local' };
}

export function getSupabaseUrlPreview(): string {
  if (!supabaseUrl) return '';
  try {
    return new URL(supabaseUrl).host;
  } catch {
    return supabaseUrl;
  }
}
