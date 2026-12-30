import { useEffect, useRef, useState } from 'react';
import { Calculator, Hand, Lock, X } from 'lucide-react';

interface ParentGateModalProps {
  open: boolean;
  onClose: () => void;
  onUnlocked: () => void;
}

const HOLD_DURATION_MS = 3000;

export function ParentGateModal({ open, onClose, onUnlocked }: ParentGateModalProps) {
  const [mode, setMode] = useState<'hold' | 'math'>('hold');
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const [factorA, setFactorA] = useState(7);
  const [factorB, setFactorB] = useState(8);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setHoldProgress(0);
      setIsHolding(false);
      setError('');
      setAnswer('');
      const a = 6 + Math.floor(Math.random() * 4); // 6..9
      const b = 4 + Math.floor(Math.random() * 6); // 4..9
      setFactorA(a);
      setFactorB(b);
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [open]);

  if (!open) return null;

  const stopHold = () => {
    setIsHolding(false);
    startTimeRef.current = null;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHoldProgress(0);
  };

  const startHold = () => {
    stopHold();
    setIsHolding(true);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      if (startTimeRef.current === null) return;
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(pct);
      if (pct >= 1) {
        stopHold();
        onUnlocked();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const handleMathSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(answer.trim());
    if (Number.isFinite(numeric) && numeric === factorA * factorB) {
      onUnlocked();
    } else {
      setError('Kết quả chưa chính xác. Ba mẹ thử tính lại nhé!');
      setAnswer('');
    }
  };

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - holdProgress);
  const secondsLeft = Math.max(0, Math.ceil(((1 - holdProgress) * HOLD_DURATION_MS) / 1000));

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="parent-gate-title"
    >
      <div className="bg-white w-full max-w-md rounded-3xl border border-slate-200 shadow-xl p-6 animate-pop-in relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute top-4 right-4 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 id="parent-gate-title" className="font-display text-2xl font-bold text-slate-900">
            Xác nhận Phụ huynh
          </h2>
        </div>
        <p className="text-sm text-slate-600 mb-5">
          Khu vực dành cho ba mẹ xem lịch sử và điểm học tập của bé.
        </p>

        {/* Segmented mode selector */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 mb-6">
          <button
            type="button"
            onClick={() => {
              stopHold();
              setMode('hold');
            }}
            className={`min-h-[40px] rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
              mode === 'hold' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Hand className="w-4 h-4" aria-hidden="true" />
            Giữ 3 giây
          </button>
          <button
            type="button"
            onClick={() => {
              stopHold();
              setMode('math');
            }}
            className={`min-h-[40px] rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
              mode === 'math' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calculator className="w-4 h-4" aria-hidden="true" />
            Phép nhân
          </button>
        </div>

        {mode === 'hold' ? (
          <div className="flex flex-col items-center py-3">
            <button
              type="button"
              onPointerDown={startHold}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              className="relative w-32 h-32 rounded-full flex items-center justify-center select-none touch-none cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-600"
            >
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="#F8FAFC"
                  stroke="#E2E8F0"
                  strokeWidth="8"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <span className={`relative font-display font-bold text-center leading-tight px-2 transition-transform ${isHolding ? 'scale-95 text-slate-900' : 'text-slate-700'}`}>
                {isHolding ? (
                  <span className="text-3xl tabular-nums">{secondsLeft}s</span>
                ) : (
                  <span className="text-base">Nhấn giữ<br />tại đây</span>
                )}
              </span>
            </button>
            <p className="text-xs text-slate-500 mt-4 text-center">
              {isHolding ? 'Tiếp tục giữ cho đến khi vòng tròn đầy...' : 'Chạm và giữ nút tròn trong 3 giây để mở khóa'}
            </p>
          </div>
        ) : (
          <form onSubmit={handleMathSubmit} className="space-y-4 py-1">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-center">
              <p className="text-xs text-slate-500 mb-1">Giải phép toán để vào Góc Phụ huynh</p>
              <p className="font-display text-4xl font-extrabold text-slate-900 tabular-nums">
                {factorA} × {factorB} = ?
              </p>
            </div>
            <input
              type="number"
              inputMode="numeric"
              value={answer}
              onChange={(e) => {
                setAnswer(e.target.value);
                if (error) setError('');
              }}
              placeholder="Nhập kết quả..."
              autoFocus
              className="w-full min-h-[52px] px-4 rounded-2xl border-2 border-slate-200 text-center text-2xl font-bold tabular-nums focus:border-slate-700 focus:outline-none"
            />
            {error && (
              <p className="text-sm font-semibold text-rose-600 text-center" role="alert">
                {error}
              </p>
            )}
            <button
              type="submit"
              className="w-full min-h-[50px] rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-base cursor-pointer transition-colors"
            >
              Mở Góc Phụ huynh
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
