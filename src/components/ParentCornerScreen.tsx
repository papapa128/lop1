import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Database,
  Gift,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { LESSON_LABELS, type LearningLog, type StudentProfile } from '../types';
import {
  deleteProfile,
  fetchLearningLogs,
  getSupabaseUrlPreview,
  isSupabaseConfigured,
  SUPABASE_SETUP_SQL,
  supabaseEnvStatus,
  testSupabaseConnection,
  updateProfileStars,
} from '../lib/supabase';
import { getAvatar } from '../data/stickers';

interface ParentCornerScreenProps {
  profiles: StudentProfile[];
  initialProfileId: string | null;
  onBack: () => void;
  onDataChanged: () => Promise<void>;
}

function formatVietnameseDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} · ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function ParentCornerScreen({
  profiles,
  initialProfileId,
  onBack,
  onDataChanged,
}: ParentCornerScreenProps) {
  const [selectedProfileId, setSelectedProfileId] = useState<string>(
    initialProfileId || 'all'
  );
  const [subjectFilter, setSubjectFilter] = useState<'all' | 'toan' | 'tieng_viet'>('all');
  const [logs, setLogs] = useState<LearningLog[]>([]);
  const [source, setSource] = useState<'supabase' | 'local'>(isSupabaseConfigured ? 'supabase' : 'local');
  const [loading, setLoading] = useState(true);
  const [showSql, setShowSql] = useState(!isSupabaseConfigured);
  const [copiedSql, setCopiedSql] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [bonusBusy, setBonusBusy] = useState(false);
  const [connCheck, setConnCheck] = useState<{
    checking: boolean;
    ok: boolean | null;
    message: string;
  }>({
    checking: false,
    ok: null,
    message: '',
  });

  const runConnectionCheck = async () => {
    setConnCheck({ checking: true, ok: null, message: 'Đang kiểm tra kết nối Supabase...' });
    const result = await testSupabaseConnection();
    setConnCheck({ checking: false, ok: result.ok, message: result.message });
    if (result.ok) {
      setSource('supabase');
    }
  };

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await fetchLearningLogs(
        selectedProfileId === 'all' ? undefined : selectedProfileId
      );
      setLogs(res.data);
      setSource(res.source);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runConnectionCheck();
  }, []);

  useEffect(() => {
    loadLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProfileId]);

  const filteredLogs = logs.filter((l) =>
    subjectFilter === 'all' ? true : l.subject === subjectFilter
  );

  const totalSessions = filteredLogs.length;
  const avgScore =
    totalSessions > 0
      ? (
          filteredLogs.reduce((acc, l) => acc + l.score / Math.max(1, l.total_questions), 0) /
          totalSessions
        ) * 5
      : 0;
  const totalStarsEarned = filteredLogs.reduce((acc, l) => acc + l.stars_earned, 0);

  const activeProfiles =
    selectedProfileId === 'all'
      ? profiles
      : profiles.filter((p) => p.id === selectedProfileId);
  const totalUnlockedStickers = activeProfiles.reduce(
    (acc, p) => acc + p.unlocked_stickers.length,
    0
  );

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SETUP_SQL);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      // clipboard fallback ignored
    }
  };

  const handleGiveBonusStar = async (profile: StudentProfile) => {
    if (bonusBusy) return;
    setBonusBusy(true);
    try {
      await updateProfileStars(profile.id, profile.stars + 3);
      await onDataChanged();
    } finally {
      setBonusBusy(false);
    }
  };

  const handleDeleteProfile = async (profileId: string) => {
    await deleteProfile(profileId);
    setConfirmDeleteId(null);
    if (selectedProfileId === profileId) {
      setSelectedProfileId('all');
    }
    await onDataChanged();
    await loadLogs();
  };

  const getProfileName = (id: string) => {
    const found = profiles.find((p) => p.id === id);
    return found ? found.name : 'Hồ sơ đã xóa';
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-slate-600 font-semibold hover:bg-slate-200/70 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          Quay lại học
        </button>

        <button
          type="button"
          onClick={loadLogs}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          Làm mới dữ liệu
        </button>
      </div>

      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
          Góc Phụ huynh
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-1">
          Theo dõi ngày giờ học, điểm số và sao tích lũy của bé
          <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
          <span>
            {source === 'supabase'
              ? `Supabase (${getSupabaseUrlPreview()})`
              : 'Đang lưu trên thiết bị này'}
          </span>
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedProfileId('all')}
            className={`min-h-[40px] px-4 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
              selectedProfileId === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Tất cả bé ({profiles.length})
          </button>
          {profiles.map((p) => {
            const av = getAvatar(p.avatar);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedProfileId(p.id)}
                className={`min-h-[40px] px-3.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer border flex items-center gap-1.5 transition-colors ${
                  selectedProfileId === p.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span>{av.emoji}</span>
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 self-start sm:self-auto">
          {(
            [
              { id: 'all', label: 'Tất cả' },
              { id: 'toan', label: 'Toán' },
              { id: 'tieng_viet', label: 'Tiếng Việt' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubjectFilter(tab.id)}
              className={`min-h-[36px] px-3 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                subjectFilter === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Số bài đã hoàn thành</p>
          <p className="font-display text-3xl font-extrabold text-slate-900 mt-1 tabular-nums">
            {totalSessions}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Điểm trung bình</p>
          <p className="font-display text-3xl font-extrabold text-sky-700 mt-1 tabular-nums">
            {totalSessions > 0 ? `${avgScore.toFixed(1)}/5` : '—'}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Sao từ bài học</p>
          <p className="font-display text-3xl font-extrabold text-amber-600 mt-1 tabular-nums">
            {totalStarsEarned}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Sticker đã mở khóa</p>
          <p className="font-display text-3xl font-extrabold text-emerald-700 mt-1 tabular-nums">
            {totalUnlockedStickers}
          </p>
        </div>
      </div>

      {/* Learning History Logs */}
      <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Lịch sử học tập
          </h2>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {filteredLogs.length} lượt học
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Đang tải lịch sử học tập...</div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-semibold text-slate-700">Chưa có bài học nào được ghi nhận</p>
            <p className="text-sm text-slate-500 mt-1">
              Khi bé hoàn thành 1 bài (5 câu), ngày giờ và điểm số sẽ hiện tại đây.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 bg-slate-50/70">
                    <th className="py-3 px-5">Ngày giờ</th>
                    <th className="py-3 px-5">Học sinh</th>
                    <th className="py-3 px-5">Môn · Bài học</th>
                    <th className="py-3 px-5 text-right">Điểm số</th>
                    <th className="py-3 px-5 text-right">Sao nhận</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-5 text-slate-600 tabular-nums whitespace-nowrap">
                        {formatVietnameseDateTime(log.created_at)}
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-slate-900">
                        {getProfileName(log.profile_id)}
                      </td>
                      <td className="py-3.5 px-5 text-slate-700">
                        <span className={log.subject === 'toan' ? 'text-sky-700 font-semibold' : 'text-orange-700 font-semibold'}>
                          {log.subject === 'toan' ? 'Toán' : 'Tiếng Việt'}
                        </span>
                        <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                        <span>{LESSON_LABELS[log.lesson_type] || log.lesson_type}</span>
                      </td>
                      <td className="py-3.5 px-5 text-right font-bold tabular-nums text-slate-900">
                        {log.score}/{log.total_questions}
                      </td>
                      <td className="py-3.5 px-5 text-right font-bold tabular-nums text-amber-700">
                        +{log.stars_earned}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100">
              {filteredLogs.map((log) => (
                <div key={log.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 text-sm truncate">
                      {getProfileName(log.profile_id)} ·{' '}
                      <span className={log.subject === 'toan' ? 'text-sky-700' : 'text-orange-700'}>
                        {log.subject === 'toan' ? 'Toán' : 'Tiếng Việt'}
                      </span>
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5 truncate">
                      {LESSON_LABELS[log.lesson_type] || log.lesson_type}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                      {formatVietnameseDateTime(log.created_at)}
                    </p>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <p className="font-display text-xl font-extrabold text-slate-900 leading-none">
                      {log.score}/{log.total_questions}
                    </p>
                    <p className="text-xs font-bold text-amber-700 mt-1">
                      +{log.stars_earned} sao
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Profile Management */}
      {profiles.length > 0 && (
        <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Quản lý hồ sơ các bé
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {profiles.map((p) => {
              const av = getAvatar(p.avatar);
              const isConfirming = confirmDeleteId === p.id;
              return (
                <div
                  key={p.id}
                  className="p-4 sm:px-5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-11 h-11 rounded-2xl ${av.bgClass} flex items-center justify-center text-2xl shrink-0`}>
                      {av.emoji}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 truncate">{p.name}</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {p.stars} sao · {p.unlocked_stickers.length} sticker · PIN: {p.pin}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={bonusBusy}
                      onClick={() => handleGiveBonusStar(p)}
                      className="min-h-[38px] px-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold flex items-center gap-1.5 hover:bg-amber-100 cursor-pointer"
                    >
                      <Gift className="w-4 h-4" aria-hidden="true" />
                      Thưởng +3 sao
                    </button>

                    {!isConfirming ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(p.id)}
                        aria-label={`Xóa hồ sơ ${p.name}`}
                        className="min-h-[38px] min-w-[38px] rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[38px] px-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                        >
                          Hủy
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProfile(p.id)}
                          className="min-h-[38px] px-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                        >
                          Xác nhận xóa
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Supabase Setup Guide */}
      <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowSql((v) => !v)}
          className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-slate-50/70"
        >
          <div className="flex items-center gap-3">
            <Database className="w-5 h-5 text-slate-600 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Kết nối Supabase (profiles & learning_logs)
              </h2>
              <p className="text-xs text-slate-500">
                {isSupabaseConfigured
                  ? `Đã nhận biến môi trường · URL: ${supabaseEnvStatus.hasUrl ? 'Có' : 'Thiếu'} · Key: ${supabaseEnvStatus.hasAnonKey ? 'Có' : 'Thiếu'}`
                  : `Chưa nhận đủ biến môi trường (URL: ${supabaseEnvStatus.hasUrl ? 'Có' : 'Thiếu'} · Key: ${supabaseEnvStatus.hasAnonKey ? 'Có' : 'Thiếu'}) — dữ liệu tạm lưu trên trình duyệt`}
              </p>
            </div>
          </div>
          {showSql ? (
            <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" aria-hidden="true" />
          )}
        </button>

        {showSql && (
          <div className="px-5 pb-5 border-t border-slate-100 pt-4 space-y-3">
            <div
              className={`p-3.5 rounded-2xl border text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                connCheck.ok === true
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : connCheck.ok === false
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <span>
                {connCheck.message || 'Bấm "Kiểm tra kết nối" để thử đọc bảng Supabase.'}
              </span>
              <button
                type="button"
                disabled={connCheck.checking}
                onClick={() => {
                  runConnectionCheck();
                  loadLogs();
                }}
                className="shrink-0 min-h-[36px] px-3 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-bold hover:bg-slate-50 cursor-pointer disabled:opacity-60"
              >
                {connCheck.checking ? 'Đang kiểm tra...' : 'Kiểm tra kết nối'}
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Chạy đoạn SQL bên dưới trong <strong>Supabase SQL Editor</strong> để tạo hai bảng{' '}
              <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-xs">profiles</code> và{' '}
              <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-xs">learning_logs</code>,
              sau đó thiết lập hai biến môi trường{' '}
              <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-xs">VITE_SUPABASE_URL</code> và{' '}
              <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-xs">VITE_SUPABASE_ANON_KEY</code>.
            </p>
            <div className="relative">
              <pre className="p-4 rounded-2xl bg-slate-900 text-slate-100 text-xs overflow-x-auto leading-relaxed font-mono">
                {SUPABASE_SETUP_SQL}
              </pre>
              <button
                type="button"
                onClick={handleCopySql}
                className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                {copiedSql ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Đã sao chép
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    Sao chép SQL
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
