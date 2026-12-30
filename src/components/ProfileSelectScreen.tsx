import { useState } from 'react';
import { ArrowLeft, Check, Delete, Plus, Star, UserPlus } from 'lucide-react';
import { GRADE_LEVELS, type GradeLevel, type StudentProfile } from '../types';
import { AVATAR_OPTIONS, getAvatar } from '../data/stickers';
import { createProfile } from '../lib/supabase';
import { playCorrectSound, playTapSound, playWrongSound, speakVietnamese } from '../lib/audio';

const MASCOT_IMG = '/src/assets/images/welcome_mascot_1798599995331.jpg';

interface ProfileSelectScreenProps {
  profiles: StudentProfile[];
  loading: boolean;
  activeProfileId: string | null;
  onSelectSuccess: (profile: StudentProfile) => void;
  onProfilesChanged: () => Promise<void>;
}

type ModalMode =
  | { type: 'none' }
  | { type: 'pin'; profile: StudentProfile }
  | { type: 'create' };

function PinPad({
  value,
  onChange,
  onSubmit,
  disabled,
}: {
  value: string;
  onChange: (next: string) => void;
  onSubmit?: (fullPin: string) => void;
  disabled?: boolean;
}) {
  const pressDigit = (d: string) => {
    if (disabled || value.length >= 4) return;
    playTapSound();
    const next = value + d;
    onChange(next);
    if (next.length === 4 && onSubmit) {
      window.setTimeout(() => onSubmit(next), 120);
    }
  };

  const pressBackspace = () => {
    if (disabled || value.length === 0) return;
    playTapSound();
    onChange(value.slice(0, -1));
  };

  const pressClear = () => {
    if (disabled || value.length === 0) return;
    playTapSound();
    onChange('');
  };

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div className="w-full max-w-[296px] mx-auto">
      <div className="flex items-center justify-center gap-4 mb-5" aria-label={`Đã nhập ${value.length} trên 4 số`}>
        {[0, 1, 2, 3].map((idx) => {
          const filled = idx < value.length;
          return (
            <div
              key={idx}
              className={`w-12 h-14 rounded-2xl border-2 flex items-center justify-center text-2xl font-bold transition-all ${
                filled
                  ? 'bg-sky-50 border-sky-500 text-sky-700 scale-105'
                  : 'bg-slate-50 border-slate-200 text-slate-300'
              }`}
            >
              {filled ? '●' : ''}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            disabled={disabled}
            onClick={() => pressDigit(k)}
            className="tactile-card min-h-[56px] sm:min-h-[60px] rounded-2xl bg-white border border-slate-200 shadow-[0_3px_0_#CBD5E1] text-2xl font-bold text-slate-800 tabular-nums hover:bg-sky-50 hover:border-sky-300 cursor-pointer disabled:opacity-50"
          >
            {k}
          </button>
        ))}
        <button
          type="button"
          disabled={disabled}
          onClick={pressClear}
          className="tactile-card min-h-[56px] sm:min-h-[60px] rounded-2xl bg-slate-100 border border-slate-200 shadow-[0_3px_0_#CBD5E1] text-sm font-bold text-slate-600 hover:bg-slate-200 cursor-pointer disabled:opacity-50"
        >
          Xóa hết
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => pressDigit('0')}
          className="tactile-card min-h-[56px] sm:min-h-[60px] rounded-2xl bg-white border border-slate-200 shadow-[0_3px_0_#CBD5E1] text-2xl font-bold text-slate-800 tabular-nums hover:bg-sky-50 hover:border-sky-300 cursor-pointer disabled:opacity-50"
        >
          0
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={pressBackspace}
          aria-label="Xóa một số"
          className="tactile-card min-h-[56px] sm:min-h-[60px] rounded-2xl bg-slate-100 border border-slate-200 shadow-[0_3px_0_#CBD5E1] flex items-center justify-center text-slate-700 hover:bg-slate-200 cursor-pointer disabled:opacity-50"
        >
          <Delete className="w-6 h-6" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function ProfileSelectScreen({
  profiles,
  loading,
  activeProfileId,
  onSelectSuccess,
  onProfilesChanged,
}: ProfileSelectScreenProps) {
  const [modal, setModal] = useState<ModalMode>({ type: 'none' });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [shaking, setShaking] = useState(false);

  // Create form state
  const [nameInput, setNameInput] = useState('');
  const [avatarId, setAvatarId] = useState(AVATAR_OPTIONS[0].id);
  const [gradeInput, setGradeInput] = useState<GradeLevel>(1);
  const [createStep, setCreateStep] = useState<'info' | 'pin'>('info');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [mascotFailed, setMascotFailed] = useState(false);

  const openPinModal = (profile: StudentProfile) => {
    playTapSound();
    setPinInput('');
    setPinError('');
    setModal({ type: 'pin', profile });
    speakVietnamese(`Chào ${profile.name}! Bé hãy nhập mã pin bốn số nhé.`);
  };

  const openCreateModal = () => {
    playTapSound();
    setNameInput('');
    setGradeInput(1);
    setAvatarId(AVATAR_OPTIONS[Math.floor(Math.random() * AVATAR_OPTIONS.length)].id);
    setPinInput('');
    setCreateError('');
    setCreateStep('info');
    setModal({ type: 'create' });
  };

  const handleVerifyPin = (enteredPin: string) => {
    if (modal.type !== 'pin') return;
    if (enteredPin === modal.profile.pin) {
      playCorrectSound();
      speakVietnamese(`Hoan hô! Chào mừng ${modal.profile.name} học sinh lớp ${modal.profile.grade} vào học!`);
      setModal({ type: 'none' });
      onSelectSuccess(modal.profile);
    } else {
      playWrongSound();
      setPinError('Mã PIN chưa đúng rồi, bé thử lại nhé!');
      setShaking(true);
      window.setTimeout(() => {
        setShaking(false);
        setPinInput('');
      }, 420);
    }
  };

  const handleCreateSubmit = async (enteredPin: string) => {
    if (creating) return;
    if (!/^\d{4}$/.test(enteredPin)) {
      setCreateError('Bé hãy nhập đủ 4 chữ số nhé.');
      return;
    }
    setCreating(true);
    setCreateError('');
    try {
      const result = await createProfile({
        name: nameInput,
        pin: enteredPin,
        avatar: avatarId,
        grade: gradeInput,
      });
      playCorrectSound();
      await onProfilesChanged();
      speakVietnamese(`Tuyệt vời! Chào mừng ${result.data.name} lớp ${gradeInput} đến với Bé Học Vui.`);
      setModal({ type: 'none' });
      onSelectSuccess(result.data);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Chưa tạo được hồ sơ. Thử lại nhé!');
      setPinInput('');
    } finally {
      setCreating(false);
    }
  };

  if (modal.type === 'pin') {
    const avatar = getAvatar(modal.profile.avatar);
    return (
      <div className="max-w-lg mx-auto px-4 py-6 sm:py-10">
        <button
          type="button"
          onClick={() => setModal({ type: 'none' })}
          className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-slate-600 font-semibold hover:bg-slate-200/70 cursor-pointer mb-4"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          Chọn bé khác
        </button>

        <div
          className={`bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 text-center ${
            shaking ? 'animate-shake' : 'animate-pop-in'
          }`}
        >
          <div className={`w-20 h-20 rounded-full ${avatar.bgClass} mx-auto flex items-center justify-center text-4xl mb-3`}>
            {avatar.emoji}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Chào {modal.profile.name}!
          </h1>
          <p className="text-slate-600 text-sm sm:text-base mt-1 mb-6">
            Học sinh Lớp {modal.profile.grade} · Nhập mã PIN 4 số để vào học
          </p>

          <PinPad
            value={pinInput}
            onChange={(next) => {
              setPinInput(next);
              if (pinError) setPinError('');
            }}
            onSubmit={handleVerifyPin}
          />

          {pinError && (
            <p className="mt-4 text-sm font-semibold text-rose-600" role="alert">
              {pinError}
            </p>
          )}
        </div>
      </div>
    );
  }

  if (modal.type === 'create') {
    const selectedAvatar = getAvatar(avatarId);
    return (
      <div className="max-w-lg mx-auto px-4 py-6 sm:py-10">
        <button
          type="button"
          onClick={() => {
            if (createStep === 'pin') {
              setCreateStep('info');
              setPinInput('');
              setCreateError('');
            } else {
              setModal({ type: 'none' });
            }
          }}
          className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-slate-600 font-semibold hover:bg-slate-200/70 cursor-pointer mb-4"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          {createStep === 'pin' ? 'Quay lại thông tin bé' : 'Quay lại danh sách'}
        </button>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 animate-pop-in">
          <p className="text-xs font-semibold text-sky-700 mb-1">
            Bước {createStep === 'info' ? '1' : '2'} / 2
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {createStep === 'info' ? 'Tạo hồ sơ học sinh' : `Đặt mã PIN cho ${nameInput.trim()}`}
          </h1>

          {createStep === 'info' ? (
            <form
              className="mt-5 space-y-5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!nameInput.trim()) {
                  setCreateError('Ba mẹ hãy nhập tên của bé nhé.');
                  return;
                }
                setCreateError('');
                setCreateStep('pin');
                speakVietnamese(`Bây giờ hãy chọn bốn số bí mật cho ${nameInput.trim()}.`);
              }}
            >
              <div>
                <label
                  htmlFor="kid-name-input"
                  className="block text-sm font-semibold text-slate-700 mb-2"
                >
                  Tên bé (ví dụ: Bông, Bin, Min...)
                </label>
                <input
                  id="kid-name-input"
                  type="text"
                  maxLength={20}
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (createError) setCreateError('');
                  }}
                  placeholder="Nhập tên bé"
                  autoFocus
                  className="w-full min-h-[52px] px-4 rounded-2xl border-2 border-slate-200 text-lg font-semibold text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-700 mb-2">
                  Chọn khối lớp đang học
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {GRADE_LEVELS.map((g) => {
                    const active = g === gradeInput;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          playTapSound();
                          setGradeInput(g);
                        }}
                        className={`min-h-[48px] rounded-2xl border-2 font-bold text-sm cursor-pointer transition-all ${
                          active
                            ? 'bg-sky-600 border-sky-600 text-white shadow-[0_3px_0_#0369A1]'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300'
                        }`}
                      >
                        Lớp {g}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-700 mb-2">
                  Chọn hình đại diện yêu thích
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {AVATAR_OPTIONS.map((av) => {
                    const active = av.id === avatarId;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => {
                          playTapSound();
                          setAvatarId(av.id);
                        }}
                        className={`min-h-[76px] rounded-2xl border-2 p-2 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                          active
                            ? 'border-sky-500 bg-sky-50 scale-[1.03]'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <span className="text-3xl leading-none">{av.emoji}</span>
                        <span className="text-xs font-semibold text-slate-700">{av.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {createError && (
                <p className="text-sm font-semibold text-rose-600" role="alert">
                  {createError}
                </p>
              )}

              <button
                type="submit"
                className="tactile-card w-full min-h-[54px] rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-lg shadow-[0_4px_0_#0369A1] flex items-center justify-center gap-2 cursor-pointer"
              >
                Tiếp tục đặt mã PIN
                <Check className="w-5 h-5" aria-hidden="true" />
              </button>
            </form>
          ) : (
            <div className="mt-5 text-center">
              <div className={`w-16 h-16 rounded-full ${selectedAvatar.bgClass} mx-auto flex items-center justify-center text-3xl mb-2`}>
                {selectedAvatar.emoji}
              </div>
              <p className="text-slate-600 text-sm mb-5">
                Lớp {gradeInput} · Chọn 4 chữ số dễ nhớ (ví dụ: 1234)
              </p>

              <PinPad
                value={pinInput}
                onChange={(next) => {
                  setPinInput(next);
                  if (createError) setCreateError('');
                }}
                onSubmit={handleCreateSubmit}
                disabled={creating}
              />

              {createError && (
                <p className="mt-4 text-sm font-semibold text-rose-600" role="alert">
                  {createError}
                </p>
              )}

              {creating && (
                <p className="mt-4 text-sm font-semibold text-sky-700">
                  Đang tạo hồ sơ cho bé...
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-5 text-center lg:text-left">
          <div className="w-36 h-36 sm:w-44 sm:h-44 mx-auto lg:mx-0 rounded-3xl overflow-hidden bg-white border border-slate-200 mb-5 flex items-center justify-center">
            {!mascotFailed ? (
              <img
                src={MASCOT_IMG}
                alt="Chú sao vàng đeo cặp đi học"
                referrerPolicy="no-referrer"
                onError={() => setMascotFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-7xl" aria-hidden="true">⭐</span>
            )}
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-slate-900 leading-tight text-balance">
            Hôm nay bé nào vào học nhỉ?
          </h1>
          <p className="text-slate-600 text-base sm:text-lg mt-3 max-w-md mx-auto lg:mx-0 leading-relaxed">
            Toán và Tiếng Việt Tiểu học (Lớp 1 – Lớp 5) cùng đầy đủ các môn học theo chương trình GDPT 2018 (Kết nối tri thức với cuộc sống).
          </p>
        </div>

        <div className="lg:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Danh sách học sinh
            </h2>
            {profiles.length > 0 && (
              <span className="text-sm text-slate-500 tabular-nums">
                {profiles.length} hồ sơ
              </span>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[0, 1].map((i) => (
                <div key={i} className="h-28 rounded-3xl bg-white border border-slate-200 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {profiles.map((p) => {
                const avatar = getAvatar(p.avatar);
                const isLast = p.id === activeProfileId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => openPinModal(p)}
                    className="tactile-card min-h-[104px] p-4 rounded-3xl bg-white border border-slate-200 shadow-[0_4px_0_#CBD5E1] hover:border-sky-400 hover:bg-sky-50/40 flex items-center gap-4 text-left cursor-pointer"
                  >
                    <div className={`w-16 h-16 rounded-2xl ${avatar.bgClass} flex items-center justify-center text-3xl shrink-0`}>
                      {avatar.emoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-xl font-bold text-slate-900 truncate">
                        {p.name}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm text-slate-600 mt-0.5 tabular-nums">
                        <span className="font-semibold text-sky-700">Lớp {p.grade}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500 shrink-0" aria-hidden="true" />
                          {p.stars} sao
                        </span>
                        {isLast && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-slate-500">Vừa học</span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={openCreateModal}
                className={`tactile-card min-h-[104px] p-4 rounded-3xl border-2 border-dashed border-sky-300 bg-sky-50/60 hover:bg-sky-100/70 flex items-center gap-4 text-left cursor-pointer ${
                  profiles.length === 0 ? 'sm:col-span-2 justify-center py-8' : ''
                }`}
              >
                <div className="w-14 h-14 rounded-2xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                  {profiles.length === 0 ? (
                    <UserPlus className="w-7 h-7" aria-hidden="true" />
                  ) : (
                    <Plus className="w-7 h-7" aria-hidden="true" />
                  )}
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-sky-900">
                    Tạo hồ sơ mới
                  </p>
                  <p className="text-sm text-sky-700/90">
                    Chọn tên, khối lớp (1–5) & mã PIN 4 số
                  </p>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
